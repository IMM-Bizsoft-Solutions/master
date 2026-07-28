import os

from sqlalchemy import create_engine, event
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import NullPool
from app.core.config import settings

DATABASE_URL = settings.DATABASE_URL
IS_SQLITE = DATABASE_URL.startswith("sqlite")

if IS_SQLITE:
    # Embedded, file-based DB for fully-local (on-premise) installs.
    engine = create_engine(
        DATABASE_URL,
        connect_args={"check_same_thread": False, "timeout": 30},
        execution_options={"schema_translate_map": {"master": None}},
        pool_pre_ping=True,
    )

    @event.listens_for(engine, "connect")
    def _sqlite_pragmas(dbapi_conn, _record):
        cur = dbapi_conn.cursor()
        cur.execute("PRAGMA journal_mode=WAL")
        cur.execute("PRAGMA busy_timeout=30000")
        cur.execute("PRAGMA foreign_keys=ON")
        cur.close()
else:
    engine_kwargs = {"pool_pre_ping": True}
    # On serverless (Vercel), each invocation is short-lived; a persistent pool
    # would leak connections and exhaust Supabase. Use NullPool so every
    # request opens and closes its own connection via the Supabase pooler.
    if os.getenv("VERCEL"):
        engine_kwargs["poolclass"] = NullPool
    engine = create_engine(DATABASE_URL, **engine_kwargs)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()
Base.metadata.schema = "master"


@event.listens_for(SessionLocal, "before_flush")
def _stamp_audit_columns(session, _flush_context, _instances):
    """Auto-fill created_by / modified_by from the current request's user."""
    from app.core.audit import current_actor

    actor = current_actor.get()
    if not actor:
        return
    for obj in session.new:
        if hasattr(obj, "created_by") and getattr(obj, "created_by", None) is None:
            obj.created_by = actor
        if hasattr(obj, "modified_by") and getattr(obj, "modified_by", None) is None:
            obj.modified_by = actor
    for obj in session.dirty:
        if hasattr(obj, "modified_by"):
            obj.modified_by = actor


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
