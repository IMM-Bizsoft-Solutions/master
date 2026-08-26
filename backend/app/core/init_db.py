"""First-run database initialization + seed.

Creates all tables (schema on Postgres), seeds a ready-to-use admin login
with full permissions, a default company, standard chart of accounts,
GST rates, HSN/SAC reference data, units, cost centers and starter LOVs so
the product is usable immediately on first launch.
"""
import uuid
from datetime import date

from sqlalchemy import text, inspect

from app.core.database import Base, engine, SessionLocal, IS_SQLITE
from app.core.security import get_password_hash

# Import every model so its table registers on Base.metadata.
from app.models import (  # noqa: F401
    audit_log,
    auth,
    bank_account,
    company,
    cost_center,
    custom_field,
    gst,
    ledger,
    ledger_group,
    lov,
    party,
    product_item,
    system_setting,
    unit,
    user_master,
    user_role,
    app_feature_rolemap,
    app_features,
    app_module,
    voucher_detail,
    voucher_header,
    voucher_sequence,
    voucher_type,
    document_vault,
)
from app.models.app_module import AppModule
from app.models.app_features import AppFeature
from app.models.app_feature_rolemap import AppFeatureRolemap
from app.models.company import Company
from app.models.cost_center import CostCenter
from app.models.gst import GstRate, HsnCode
from app.models.unit import UnitMaster
from app.models.user_role import UserRole
from app.models.user_master import UserMaster, UserRoleMap
from app.models.auth import UserAttr
from app.models.lov import Lov
from app.models.voucher_sequence import VoucherSequence
from app.models.voucher_type import VoucherType
from app.models.ledger_group import LedgerGroup

DEFAULT_ADMIN_USERNAME = "admin"
DEFAULT_ADMIN_EMAIL = "admin@immbiz.local"
DEFAULT_ADMIN_PASSWORD = "Admin@123"

MODULES = [
    ("MASTERS", "Masters", 1),
    ("TRANSACTIONS", "Transactions", 2),
    ("REPORTS", "Reports", 3),
    ("ADMIN", "Administration", 4),
]

# (feature_code, feature_name, feature_url, module_code)
FEATURES = [
    ("COMPANY", "Company", "/app/companies", "MASTERS"),
    ("LEDGER_GROUP", "Ledger Groups", "/app/ledger-groups", "MASTERS"),
    ("LEDGER", "Ledgers", "/app/ledgers", "MASTERS"),
    ("CUSTOMER", "Customers", "/app/customers", "MASTERS"),
    ("VENDOR", "Vendors", "/app/vendors", "MASTERS"),
    ("ITEMS", "Products / Items", "/app/products", "MASTERS"),
    ("BANK_CASH", "Bank & Cash", "/app/banks", "MASTERS"),
    ("GST_SETUP", "GST Setup", "/app/gst", "MASTERS"),
    ("COST_CENTER", "Cost Centers", "/app/cost-centers", "MASTERS"),
    ("UNITS", "Units", "/app/units", "MASTERS"),
    ("VOUCHER_TYPE", "Voucher Types", "/app/voucher-types", "MASTERS"),
    ("VOUCHER", "Accounting Voucher", "/app/accounting-vouchers", "TRANSACTIONS"),
    ("REPORT", "Reports", "/app/reports", "REPORTS"),
    ("LOV", "List of Values", "/app/lov", "ADMIN"),
    ("CUSTOM_FIELD", "Custom Fields", "/app/custom-fields", "ADMIN"),
    ("USER_ROLE", "User Roles", "/app/roles", "ADMIN"),
    ("USER_MASTER", "Users", "/app/users", "ADMIN"),
    ("SYSTEM_SETTING", "System Settings", "/app/settings", "ADMIN"),
]

VOUCHER_BASE_TYPES = [
    ("SALES", "Sales", "SAL"),
    ("PURCHASE", "Purchase", "PUR"),
    ("RECEIPT", "Receipt", "REC"),
    ("PAYMENT", "Payment", "PAY"),
    ("CONTRA", "Contra", "CON"),
    ("JOURNAL", "Journal", "JNL"),
]

# (voucher_type, prefix) — a numbering sequence is seeded for each.
VOUCHER_SEQUENCES = [
    ("JOURNAL", "JV"),
    ("SALES", "SV"),
    ("PURCHASE", "PV"),
    ("RECEIPT", "RV"),
    ("PAYMENT", "PMT"),
    ("CONTRA", "CV"),
]

# System ledgers required for automated voucher posting (sales/purchase GST,
# rounding, cash). (ledger_name, sub_group_name, category, balance_type, flags)
SYSTEM_LEDGERS = [
    ("Cash", "Cash-in-hand", "cash", "DR", {"is_cash": "Y"}),
    ("Sales Account", "Sales Accounts", "income", "CR", {}),
    ("Purchase Account", "Purchase Accounts", "expense", "DR", {}),
    ("Output CGST", "Duties & Taxes", "tax", "CR", {}),
    ("Output SGST", "Duties & Taxes", "tax", "CR", {}),
    ("Output IGST", "Duties & Taxes", "tax", "CR", {}),
    ("Input CGST", "Duties & Taxes", "tax", "DR", {}),
    ("Input SGST", "Duties & Taxes", "tax", "DR", {}),
    ("Input IGST", "Duties & Taxes", "tax", "DR", {}),
    ("TDS Payable", "Duties & Taxes", "tax", "CR", {}),
    ("Round Off", "Office Expenses", "expense", "DR", {}),
]

STARTER_LOVS = [
    ("BALANCE_TYPE", "Debit", "DR", 1),
    ("BALANCE_TYPE", "Credit", "CR", 2),
    ("STATUS", "Active", "Y", 1),
    ("STATUS", "Inactive", "N", 2),
    ("GST_TYPE", "Registered", "REG", 1),
    ("GST_TYPE", "Unregistered", "UNREG", 2),
    ("GST_TYPE", "Composition", "COMP", 3),
    ("GST_TYPE", "Exempt", "EXEMPT", 4),
    ("PARTY_TYPE", "Customer", "C", 1),
    ("PARTY_TYPE", "Vendor", "V", 2),
    ("PARTY_TYPE", "Both", "B", 3),
    ("PAYMENT_TERMS", "Due on receipt", "DUE", 1),
    ("PAYMENT_TERMS", "Net 15", "NET15", 2),
    ("PAYMENT_TERMS", "Net 30", "NET30", 3),
    ("PAYMENT_TERMS", "Net 45", "NET45", 4),
] + [
    ("VOUCHER_BASE_TYPE", name, code, order)
    for order, (code, name, _abbreviation) in enumerate(VOUCHER_BASE_TYPES, start=1)
]

GST_RATES = [
    (0, "Nil rated"),
    (0.25, "Rough precious stones"),
    (3, "Gold and jewellery"),
    (5, "Essential goods"),
    (12, "Standard goods"),
    (18, "Standard rate"),
    (28, "Luxury / sin goods"),
]

HSN_SEED = [
    ("8471", "Automatic data processing machines: computers, laptops", 18, "G"),
    ("9401", "Seats and chairs, office furniture", 18, "G"),
    ("4802", "Uncoated paper for writing and printing", 12, "G"),
    ("8544", "Insulated wire and cables, USB cables", 18, "G"),
    ("8539", "Electric lamps, LED bulbs", 12, "G"),
    ("6109", "T-shirts, singlets, knitted or crocheted", 5, "G"),
    ("3004", "Medicaments for therapeutic use", 12, "G"),
    ("998313", "IT consulting and support services", 18, "S"),
    ("998314", "IT design and development services", 18, "S"),
    ("997212", "Rental or leasing of buildings", 18, "S"),
    ("996511", "Road transport of goods", 5, "S"),
    ("998222", "Accounting and bookkeeping services", 18, "S"),
]

UNITS = [
    ("Pieces", "PCS"),
    ("Numbers", "NOS"),
    ("Kilogram", "KG"),
    ("Gram", "GM"),
    ("Litre", "LTR"),
    ("Metre", "MTR"),
    ("Box", "BOX"),
    ("Ream", "REAM"),
    ("Dozen", "DOZ"),
    ("Hour", "HR"),
]

COST_CENTERS = [
    ("Head Office", "HO", "BRANCH"),
    ("Sales", "SAL", "DEPARTMENT"),
    ("Operations", "OPS", "DEPARTMENT"),
]


def _create_schema_if_needed() -> None:
    if IS_SQLITE:
        return
    with engine.begin() as conn:
        conn.execute(text("CREATE SCHEMA IF NOT EXISTS master"))


def create_all_tables() -> None:
    _create_schema_if_needed()
    Base.metadata.create_all(bind=engine)


def ensure_company_maintain_mode_schema() -> None:
    """Add and backfill the required company maintenance mode."""
    schema = None if IS_SQLITE else "master"
    inspector = inspect(engine)
    try:
        columns = {
            column["name"]
            for column in inspector.get_columns("company", schema=schema)
        }
    except Exception:
        return

    table = "company" if IS_SQLITE else 'master."company"'
    with engine.begin() as connection:
        if "maintain_mode" not in columns:
            connection.execute(
                text(
                    f"ALTER TABLE {table} ADD COLUMN maintain_mode VARCHAR(30) "
                    "NOT NULL DEFAULT 'ACCOUNT_ONLY'"
                )
            )
        connection.execute(
            text(
                f"UPDATE {table} SET maintain_mode = 'ACCOUNT_ONLY' "
                "WHERE maintain_mode IS NULL OR maintain_mode = ''"
            )
        )
        if not IS_SQLITE:
            connection.execute(
                text(
                    f"ALTER TABLE {table} ALTER COLUMN maintain_mode "
                    "SET DEFAULT 'ACCOUNT_ONLY'"
                )
            )
            connection.execute(
                text(
                    f"ALTER TABLE {table} ALTER COLUMN maintain_mode SET NOT NULL"
                )
            )


def ensure_voucher_header_source_fields() -> None:
    """Add source_document_type and source_document_id columns if they do not exist."""
    table = "voucher_header" if IS_SQLITE else "master.voucher_header"
    with engine.begin() as connection:
        if IS_SQLITE:
            try:
                connection.execute(text(f"ALTER TABLE {table} ADD COLUMN source_document_type VARCHAR(50)"))
            except Exception:
                pass
            try:
                connection.execute(text(f"ALTER TABLE {table} ADD COLUMN source_document_id TEXT"))
            except Exception:
                pass
        else:
            connection.execute(
                text(f"ALTER TABLE {table} ADD COLUMN IF NOT EXISTS source_document_type VARCHAR(50)")
            )
            connection.execute(
                text(f"ALTER TABLE {table} ADD COLUMN IF NOT EXISTS source_document_id UUID")
            )


def _already_seeded(db) -> bool:
    return db.query(UserMaster).first() is not None


def _seed_ledger_groups(db) -> None:
    """Seed a standard chart-of-accounts structure (Primary/Main/Sub)."""
    primary = [
        ("Assets", "DR"),
        ("Liabilities", "CR"),
        ("Income", "CR"),
        ("Expenses", "DR"),
    ]
    main = [
        ("Current Assets", "DR", "Assets"),
        ("Fixed Assets", "DR", "Assets"),
        ("Investments", "DR", "Assets"),
        ("Current Liabilities", "CR", "Liabilities"),
        ("Loans (Liability)", "CR", "Liabilities"),
        ("Capital Account", "CR", "Liabilities"),
        ("Sales Accounts", "CR", "Income"),
        ("Direct Income", "CR", "Income"),
        ("Indirect Income", "CR", "Income"),
        ("Purchase Accounts", "DR", "Expenses"),
        ("Direct Expenses", "DR", "Expenses"),
        ("Indirect Expenses", "DR", "Expenses"),
    ]
    sub = [
        ("Bank Accounts", "DR", "Current Assets"),
        ("Cash-in-hand", "DR", "Current Assets"),
        ("Sundry Debtors", "DR", "Current Assets"),
        ("Stock-in-hand", "DR", "Current Assets"),
        ("Loans & Advances (Asset)", "DR", "Current Assets"),
        ("Sundry Creditors", "CR", "Current Liabilities"),
        ("Duties & Taxes", "CR", "Current Liabilities"),
        ("Provisions", "CR", "Current Liabilities"),
        ("Sales Accounts", "CR", "Sales Accounts"),
        ("Purchase Accounts", "DR", "Purchase Accounts"),
        ("Office Expenses", "DR", "Indirect Expenses"),
    ]
    by_name = {}
    for name, bt in primary:
        g = LedgerGroup(name=name, key_group="P", balance_type=bt, active="Y",
                        is_system="Y", hierarchy_path=name)
        db.add(g)
        db.flush()
        by_name[name] = g
    for name, bt, parent in main:
        g = LedgerGroup(
            name=name, key_group="M", balance_type=bt, active="Y", is_system="Y",
            parent_id=by_name[parent].id,
            hierarchy_path=f"{parent} > {name}",
        )
        db.add(g)
        db.flush()
        by_name[name] = g
    for name, bt, parent in sub:
        g = LedgerGroup(
            name=name, key_group="S", balance_type=bt, active="Y", is_system="Y",
            parent_id=by_name[parent].id,
            hierarchy_path=f"{by_name[parent].hierarchy_path} > {name}",
        )
        db.add(g)
        db.flush()
        by_name[name] = g


def _seed_system_ledgers(db, company_id=None) -> None:
    """Create the system ledgers used by automated voucher posting.

    When company_id is set, ledgers are created only for that company (idempotent).
    """
    from app.models.ledger import Ledger

    groups = {g.name: g for g in db.query(LedgerGroup).all()}
    for name, group_name, category, balance_type, flags in SYSTEM_LEDGERS:
        q = db.query(Ledger).filter(Ledger.name == name)
        if company_id is not None:
            q = q.filter(Ledger.company_id == company_id)
        else:
            q = q.filter(Ledger.company_id.is_(None))
        if q.first():
            continue
        grp = groups.get(group_name)
        db.add(
            Ledger(
                company_id=company_id,
                name=name,
                ledger_group_id=grp.id if grp else None,
                category=category,
                balance_type=balance_type,
                opening_balance=0,
                active="Y",
                is_system="Y",
                is_bank=flags.get("is_bank", "N"),
                is_cash=flags.get("is_cash", "N"),
            )
        )


def seed_default_ledgers_for_company(db, company_id) -> None:
    """Public helper: ensure default/system ledgers exist for a company."""
    _seed_system_ledgers(db, company_id=company_id)


def seed_default_voucher_types_for_company(db, company_id) -> None:
    """Public helper: ensure the six base system Voucher Types exist."""
    existing_codes = {
        row.base_voucher_type
        for row in db.query(VoucherType)
        .filter(
            VoucherType.company_id == company_id,
            VoucherType.is_system == "Y",
        )
        .all()
    }
    for code, name, abbreviation in VOUCHER_BASE_TYPES:
        if code not in existing_codes:
            db.add(
                VoucherType(
                    company_id=company_id,
                    name=name,
                    base_voucher_type=code,
                    abbreviation=abbreviation,
                    active="Y",
                    is_system="Y",
                    created_by="system",
                )
            )


def ensure_company_scoping() -> None:
    """Add company_id columns if missing, backfill to the default company, and
    seed default ledgers for every active company."""
    from sqlalchemy import inspect as sa_inspect, text
    from app.models.ledger import Ledger
    from app.models.party import Party
    from app.models.voucher_header import VoucherHeader
    from app.models.product_item import ProductItem
    from app.models.company import Company

    schema = None if IS_SQLITE else "master"
    tables = ("ledger", "party", "voucher_header", "product_item")
    insp = sa_inspect(engine)
    with engine.begin() as conn:
        for table in tables:
            try:
                cols = {c["name"] for c in insp.get_columns(table, schema=schema)}
            except Exception:
                continue
            if "company_id" in cols:
                continue
            fq = table if IS_SQLITE else f'{schema}."{table}"'
            # UUID-compatible: Postgres UUID, SQLite TEXT via SQLAlchemy type affinity
            col_type = "TEXT" if IS_SQLITE else "UUID"
            conn.execute(text(f"ALTER TABLE {fq} ADD COLUMN company_id {col_type}"))

    db = SessionLocal()
    try:
        if not _already_seeded(db):
            return
        default = (
            db.query(Company)
            .filter(Company.is_default == "Y", Company.active == "Y")
            .first()
        ) or db.query(Company).filter(Company.active == "Y").first()
        if default:
            for Model in (Ledger, Party, VoucherHeader, ProductItem):
                db.query(Model).filter(Model.company_id.is_(None)).update(
                    {Model.company_id: default.id}, synchronize_session=False
                )
            db.commit()

        for company in db.query(Company).filter(Company.active == "Y").all():
            _seed_system_ledgers(db, company_id=company.id)
        db.commit()
    except Exception:
        db.rollback()
        raise
    finally:
        db.close()


def ensure_voucher_type_schema() -> None:
    """Add Voucher Type references to existing voucher_header tables."""
    schema = None if IS_SQLITE else "master"
    inspector = inspect(engine)
    try:
        columns = {
            column["name"]
            for column in inspector.get_columns("voucher_header", schema=schema)
        }
    except Exception:
        return

    fq_table = "voucher_header" if IS_SQLITE else 'master."voucher_header"'
    uuid_type = "TEXT" if IS_SQLITE else "UUID"
    additions = {
        "voucher_type_id": uuid_type,
        "voucher_type_name": "VARCHAR(100)",
    }
    with engine.begin() as connection:
        for column_name, column_type in additions.items():
            if column_name not in columns:
                connection.execute(
                    text(
                        f"ALTER TABLE {fq_table} ADD COLUMN "
                        f"{column_name} {column_type}"
                    )
                )
        connection.execute(
            text(
                "CREATE INDEX IF NOT EXISTS ix_voucher_header_voucher_type_id "
                f"ON {fq_table} (voucher_type_id)"
            )
        )
        voucher_type_table = (
            "voucher_type" if IS_SQLITE else 'master."voucher_type"'
        )
        connection.execute(
            text(
                "CREATE UNIQUE INDEX IF NOT EXISTS "
                "uq_voucher_type_company_name_ci "
                f"ON {voucher_type_table} (company_id, lower(name))"
            )
        )


def ensure_reference_data() -> None:
    """Idempotent upgrades applied on every startup so existing databases gain
    newly added features, voucher sequences and system ledgers without a reseed.
    Safe to run repeatedly; only missing rows are inserted."""
    db = SessionLocal()
    try:
        if not _already_seeded(db):
            return  # a fresh DB is handled by seed_defaults()

        # --- Modules ---
        modules: dict[str, AppModule] = {
            str(module.module_code): module for module in db.query(AppModule).all()
        }
        for code, name, order in MODULES:
            if code not in modules:
                m = AppModule(module_name=name, module_code=code,
                              module_dis_order=order, active="Y")
                db.add(m)
                db.flush()
                modules[code] = m

        # --- LOV reference values ---
        existing_lovs = {
            (row.key_grp, row.key_value) for row in db.query(Lov).all()
        }
        for group, label, value, order in STARTER_LOVS:
            if (group, value) not in existing_lovs:
                db.add(
                    Lov(
                        key_grp=group,
                        key_txt=label,
                        key_value=value,
                        active="Y",
                        display_order=order,
                        key_type="G",
                    )
                )

        # --- Features (+ grant every role that already has full access) ---
        existing_features: dict[str, AppFeature] = {
            str(feature.feature_code): feature
            for feature in db.query(AppFeature).all()
        }
        admin_roles = db.query(UserRole).filter(UserRole.role_code == "ADMIN").all()
        new_features = []
        for fcode, fname, furl, mcode in FEATURES:
            if fcode not in existing_features and mcode in modules:
                f = AppFeature(
                    feature_name=fname,
                    feature_url=furl,
                    feature_code=fcode,
                    app_module_id=modules[mcode].id,
                    active="Y",
                )
                db.add(f)
                db.flush()
                existing_features[fcode] = f
                new_features.append(f)
            elif fcode in existing_features and mcode in modules:
                feature = existing_features[fcode]
                setattr(feature, "feature_name", fname)
                setattr(feature, "feature_url", furl)
                setattr(feature, "app_module_id", modules[mcode].id)
        for f in new_features:
            for role in admin_roles:
                already = (
                    db.query(AppFeatureRolemap)
                    .filter(
                        AppFeatureRolemap.app_feature_id == f.id,
                        AppFeatureRolemap.user_role_id == role.id,
                    )
                    .first()
                )
                if not already:
                    db.add(
                        AppFeatureRolemap(
                            app_feature_id=f.id,
                            user_role_id=role.id,
                            allow_write="Y",
                            allow_delete="Y",
                            active="Y",
                        )
                    )

        # Voucher Types are common reference data: every active role can view
        # them, while write/delete remain explicitly role-controlled.
        voucher_type_feature = existing_features.get("VOUCHER_TYPE")
        if voucher_type_feature is not None:
            for role in db.query(UserRole).filter(UserRole.active == "Y").all():
                mapping = (
                    db.query(AppFeatureRolemap)
                    .filter(
                        AppFeatureRolemap.app_feature_id == voucher_type_feature.id,
                        AppFeatureRolemap.user_role_id == role.id,
                    )
                    .first()
                )
                if mapping is None:
                    db.add(
                        AppFeatureRolemap(
                            app_feature_id=voucher_type_feature.id,
                            user_role_id=role.id,
                            allow_write="N",
                            allow_delete="N",
                            active="Y",
                        )
                    )
                else:
                    setattr(mapping, "active", "Y")

        # --- Voucher sequences ---
        existing_seq = {s.voucher_type for s in db.query(VoucherSequence).all()}
        for vtype, prefix in VOUCHER_SEQUENCES:
            if vtype not in existing_seq:
                db.add(
                    VoucherSequence(
                        voucher_type=vtype, prefix=prefix, last_number=0,
                        number_width=4, active="Y",
                    )
                )

        # --- Ledger groups + system ledgers ---
        if db.query(LedgerGroup).first() is None:
            _seed_ledger_groups(db)
            db.flush()
        # Per-company default ledgers are ensured in ensure_company_scoping().

        db.commit()
    except Exception:
        db.rollback()
        raise
    finally:
        db.close()


def ensure_voucher_type_defaults() -> None:
    """Seed system Voucher Types and link legacy vouchers to stable records."""
    from app.models.voucher_header import VoucherHeader

    db = SessionLocal()
    try:
        companies = db.query(Company).filter(Company.active == "Y").all()
        for company in companies:
            seed_default_voucher_types_for_company(db, company.id)
        db.flush()

        defaults = {
            (str(row.company_id), row.base_voucher_type): row
            for row in db.query(VoucherType)
            .filter(VoucherType.is_system == "Y")
            .all()
        }
        legacy_headers = (
            db.query(VoucherHeader)
            .filter(VoucherHeader.voucher_type_id.is_(None))
            .all()
        )
        for header in legacy_headers:
            default_type = defaults.get(
                (str(header.company_id), header.voucher_type)
            )
            if default_type is not None:
                setattr(header, "voucher_type_id", default_type.id)
                setattr(header, "voucher_type_name", default_type.name)
        db.commit()
    except Exception:
        db.rollback()
        raise
    finally:
        db.close()


def seed_defaults() -> None:
    db = SessionLocal()
    try:
        if _already_seeded(db):
            return

        modules = {}
        for code, name, order in MODULES:
            m = AppModule(module_name=name, module_code=code, module_dis_order=order, active="Y")
            db.add(m)
            db.flush()
            modules[code] = m

        features = []
        for fcode, fname, furl, mcode in FEATURES:
            f = AppFeature(
                feature_name=fname,
                feature_url=furl,
                feature_code=fcode,
                app_module_id=modules[mcode].id,
                active="Y",
            )
            db.add(f)
            db.flush()
            features.append(f)

        admin_role = UserRole(role_code="ADMIN", role_name="Administrator", active="Y")
        db.add(admin_role)
        db.flush()

        for f in features:
            db.add(
                AppFeatureRolemap(
                    app_feature_id=f.id,
                    user_role_id=admin_role.id,
                    allow_write="Y",
                    allow_delete="Y",
                    active="Y",
                )
            )

        admin_user = UserMaster(
            user_name=DEFAULT_ADMIN_USERNAME,
            user_email=DEFAULT_ADMIN_EMAIL,
            first_name="Admin",
            last_name="User",
            active="Y",
            user_type="S",
        )
        db.add(admin_user)
        db.flush()

        db.add(
            UserRoleMap(
                user_role_id=admin_role.id,
                user_id=admin_user.id,
                active="Y",
            )
        )

        db.add(
            UserAttr(
                id=uuid.uuid4(),
                user_id=admin_user.id,
                attr_name="PWD",
                attr_value=get_password_hash(DEFAULT_ADMIN_PASSWORD),
                active="Y",
            )
        )
        for grp, txt, val, order in STARTER_LOVS:
            db.add(
                Lov(
                    key_grp=grp,
                    key_txt=txt,
                    key_value=val,
                    active="Y",
                    display_order=order,
                    key_type="G",
                )
            )

        for vtype, prefix in VOUCHER_SEQUENCES:
            db.add(
                VoucherSequence(
                    voucher_type=vtype,
                    prefix=prefix,
                    last_number=0,
                    number_width=4,
                    active="Y",
                )
            )

        # Default company with an April-March financial year.
        today = date.today()
        fy_start = date(today.year if today.month >= 4 else today.year - 1, 4, 1)
        fy_end = date(fy_start.year + 1, 3, 31)
        db.add(
            Company(
                company_name="My Company",
                state_code="33",
                state="Tamil Nadu",
                financial_year_start=fy_start,
                financial_year_end=fy_end,
                currency="INR",
                maintain_mode="ACCOUNT_ONLY",
                is_default="Y",
                active="Y",
            )
        )

        for rate, desc in GST_RATES:
            db.add(GstRate(rate=rate, tax_type="BOTH", description=desc, active="Y"))

        for code, desc, rate, kind in HSN_SEED:
            db.add(HsnCode(code=code, description=desc, gst_rate=rate, kind=kind, active="Y"))

        for uname, usym in UNITS:
            db.add(UnitMaster(unit_name=uname, unit_symbol=usym, active="Y"))

        for cname, ccode, ckind in COST_CENTERS:
            db.add(CostCenter(name=cname, code=ccode, kind=ckind, active="Y"))

        _seed_ledger_groups(db)
        db.flush()
        # Attach system ledgers to the default company created above.
        default_co = db.query(Company).filter(Company.is_default == "Y").first()
        _seed_system_ledgers(db, company_id=default_co.id if default_co else None)

        db.commit()
        print(
            f"[init_db] Seeded admin login -> username: {DEFAULT_ADMIN_USERNAME} "
            f"password: {DEFAULT_ADMIN_PASSWORD}"
        )
    except Exception:
        db.rollback()
        raise
    finally:
        db.close()


def init_db() -> None:
    create_all_tables()
    ensure_company_maintain_mode_schema()
    ensure_voucher_header_source_fields()
    ensure_voucher_type_schema()
    seed_defaults()
    ensure_reference_data()
    ensure_company_scoping()
    ensure_voucher_type_defaults()


if __name__ == "__main__":
    init_db()
    insp = inspect(engine)
    print("[init_db] tables:", sorted(insp.get_table_names()))
