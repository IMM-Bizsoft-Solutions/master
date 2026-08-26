import os
from pathlib import Path

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from starlette.responses import FileResponse
from fastapi.staticfiles import StaticFiles

from app.core.database import IS_SQLITE
from app.routers import (
    product_item,
    lov,
    user_role,
    user_master,
    system_setting,
    auth,
    party,
    ledger_group,
    ledger,
    voucher_sequence,
    voucher_type,
    voucher_header,
    backup,
    company,
    bank_account,
    gst,
    cost_center,
    unit,
    custom_field,
    audit,
    master_search,
    dashboard,
    data_import,
    api_v1,
    reports,
    document_agent,
)

# Attach the audit-trail flush listener (imports all audited models).
import app.core.audit_trail  # noqa: F401

app = FastAPI(
    title="CAAI FA Masters Module API",
    description="Masters module for the CAAI Financial Accounting package: "
    "Company, Ledger, Party, Item, Bank & Cash, GST, Cost Center, Units, "
    "Custom Fields, unified search, import/export, bulk actions and audit.",
    version="2.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.middleware("http")
async def _set_audit_actor(request, call_next):
    # Make the authenticated user's id available to the audit stamping listener.
    from app.core.audit import current_actor
    from app.core.security import decode_access_token

    actor = None
    auth_header = request.headers.get("authorization")
    if auth_header and auth_header.lower().startswith("bearer "):
        payload = decode_access_token(auth_header[7:])
        if payload:
            actor = payload.get("user_id")
    token = current_actor.set(actor)
    try:
        return await call_next(request)
    finally:
        current_actor.reset(token)


@app.on_event("startup")
def _startup_init_db() -> None:
    # On serverless Postgres (Vercel), avoid running 20+ schema inspection queries
    # on every lambda cold start unless explicitly requested.
    if IS_SQLITE or os.getenv("RUN_MIGRATIONS_ON_STARTUP") == "1":
        try:
            from app.core.init_db import init_db

            init_db()
        except Exception as e:
            import logging
            logging.getLogger(__name__).warning("Startup init_db notice: %s", e)


for r in (
    product_item.router,
    lov.router,
    user_role.router,
    user_role.features_router,
    user_role.modules_router,
    user_master.router,
    system_setting.router,
    auth.router,
    party.router,
    ledger_group.router,
    ledger.router,
    voucher_sequence.router,
    voucher_type.router,
    voucher_header.router,
    backup.router,
    company.router,
    bank_account.router,
    gst.router,
    cost_center.router,
    unit.router,
    custom_field.router,
    audit.router,
    master_search.router,
    dashboard.router,
    data_import.router,
    document_agent.router,
    api_v1.router,
    reports.router,
):
    app.include_router(r)


@app.get("/health")
def health_check():
    return {"status": "healthy"}


def _resolve_frontend_dir() -> Path | None:
    env_dir = os.getenv("FRONTEND_DIST")
    candidates = []
    if env_dir:
        candidates.append(Path(env_dir))
    candidates.append(
        Path(__file__).resolve().parents[2] / "frontend-react" / "dist"
    )
    for c in candidates:
        if c and c.is_dir() and (c / "index.html").is_file():
            return c
    return None


_FRONTEND_DIR = _resolve_frontend_dir()

if _FRONTEND_DIR is not None:
    app.mount(
        "/assets",
        StaticFiles(directory=_FRONTEND_DIR / "assets"),
        name="assets",
    )

    _INDEX = _FRONTEND_DIR / "index.html"

    @app.get("/{full_path:path}")
    def spa_fallback(full_path: str):
        candidate = _FRONTEND_DIR / full_path
        if full_path and candidate.is_file():
            return FileResponse(candidate)
        return FileResponse(_INDEX)
else:
    @app.get("/")
    def root():
        return {"message": "CAAI FA Masters Module API", "status": "running"}
