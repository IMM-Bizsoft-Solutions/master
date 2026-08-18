"""Masters dashboard: tile counts and master-data health indicators."""
import json
import logging
from typing import Dict, Any, Optional
from uuid import UUID
from sqlalchemy.orm import Session
from app.models.ledger import Ledger
from app.models.ledger_group import LedgerGroup
from app.models.party import Party
from app.models.product_item import ProductItem
from app.models.bank_account import BankAccount
from app.models.gst import GstRate, HsnCode
from app.models.cost_center import CostCenter
from app.models.unit import UnitMaster
from app.models.voucher_header import VoucherHeader
from app.models.voucher_detail import VoucherDetail
from app.models.audit_log import AuditLog

logger = logging.getLogger(__name__)


def _to_float(v: Any, default: float = 0.0) -> float:
    if v is None:
        return default
    try:
        if isinstance(v, str) and not v.strip():
            return default
        return float(v)
    except (ValueError, TypeError):
        return default


def _to_dict(v: Any) -> Dict[str, Any]:
    if isinstance(v, dict):
        return v
    if isinstance(v, str):
        try:
            parsed = json.loads(v)
            if isinstance(parsed, dict):
                return parsed
        except Exception:
            pass
    return {}


class DashboardService:
    @staticmethod
    def _ledger_balances(db: Session, company_id: Optional[UUID] = None) -> Dict[str, float]:
        """Net posted balance (debit - credit) per ledger, in one pass."""
        try:
            q = (
                db.query(VoucherDetail)
                .join(VoucherHeader, VoucherHeader.id == VoucherDetail.voucher_id)
                .filter(
                    VoucherDetail.active == "Y",
                    VoucherHeader.active == "Y",
                    VoucherHeader.voucher_status == "POSTED",
                )
            )
            if company_id:
                from sqlalchemy import or_
                q = q.filter(or_(VoucherHeader.company_id == company_id, VoucherHeader.company_id.is_(None)))
            rows = q.all()
            bal: Dict[str, float] = {}
            for r in rows:
                if not r.ledger_id:
                    continue
                key = str(r.ledger_id)
                bal[key] = bal.get(key, 0.0) + _to_float(r.debit_amount) - _to_float(r.credit_amount)
            return bal
        except Exception as e:
            logger.warning("Error computing ledger balances: %s", e)
            return {}

    @staticmethod
    def summary(db: Session, company_id: Optional[UUID] = None) -> Dict[str, Any]:
        try:
            from sqlalchemy import or_

            ledgers_q = db.query(Ledger)
            if company_id:
                ledgers_q = ledgers_q.filter(or_(Ledger.company_id == company_id, Ledger.company_id.is_(None)))
            ledgers = ledgers_q.all()
            active_ledgers = [l for l in ledgers if getattr(l, "active", "Y") == "Y"]

            parties_q = db.query(Party)
            if company_id:
                parties_q = parties_q.filter(or_(Party.company_id == company_id, Party.company_id.is_(None)))
            parties = parties_q.all()

            def is_cust(p):
                return getattr(p, "key_group", "") in ("C", "B")

            def is_vend(p):
                return getattr(p, "key_group", "") in ("V", "B")

            customers = [p for p in parties if is_cust(p) and getattr(p, "active", "Y") == "Y"]
            vendors = [p for p in parties if is_vend(p) and getattr(p, "active", "Y") == "Y"]

            items_q = db.query(ProductItem)
            if company_id:
                items_q = items_q.filter(or_(ProductItem.company_id == company_id, ProductItem.company_id.is_(None)))
            items = items_q.all()
            active_items = [i for i in items if getattr(i, "status", "Active") == "Active"]

            banks_q = db.query(BankAccount).filter(BankAccount.active == "Y")
            if company_id:
                banks_q = banks_q.outerjoin(Ledger, Ledger.id == BankAccount.ledger_id).filter(
                    or_(Ledger.company_id == company_id, Ledger.company_id.is_(None), BankAccount.ledger_id.is_(None))
                )
            banks = banks_q.all()

            balances = DashboardService._ledger_balances(db, company_id)

            def net_outstanding(p) -> float:
                add_info = _to_dict(getattr(p, "additional_info", None))
                opening = _to_float(add_info.get("opening_bal"), 0.0)
                posted = balances.get(str(p.ledger_id), 0.0) if getattr(p, "ledger_id", None) else 0.0
                return opening + posted

            overdue_customers = sum(1 for p in customers if net_outstanding(p) > 0)
            receivable_total = sum(
                net_outstanding(p) for p in customers if net_outstanding(p) > 0
            )
            payable_vendors = sum(1 for p in vendors if net_outstanding(p) < 0)
            payable_total = sum(
                -net_outstanding(p) for p in vendors if net_outstanding(p) < 0
            )

            bank_accounts = [b for b in banks if getattr(b, "account_type", "") != "CASH"]
            recon_pending = sum(
                1 for b in bank_accounts if abs(balances.get(str(getattr(b, "ledger_id", "")), 0.0)) > 0
            )
            recon_status = (
                "All reconciled"
                if recon_pending == 0
                else f"{recon_pending} pending"
            )

            gst_rate_count = db.query(GstRate).filter(GstRate.active == "Y").count()
            hsn_count = db.query(HsnCode).filter(HsnCode.active == "Y").count()
            gst_configured = gst_rate_count > 0 and hsn_count > 0

            cc_q = db.query(CostCenter).filter(CostCenter.active == "Y")
            departments = cc_q.filter(CostCenter.kind == "DEPARTMENT").count()
            projects = cc_q.filter(CostCenter.kind == "PROJECT").count()
            branches = cc_q.filter(CostCenter.kind == "BRANCH").count()

            recent = []
            try:
                recent = (
                    db.query(AuditLog)
                    .order_by(AuditLog.created_date.desc())
                    .limit(8)
                    .all()
                )
            except Exception:
                recent = []

            vouchers_q = db.query(VoucherHeader).filter(VoucherHeader.active == "Y")
            if company_id:
                from sqlalchemy import or_
                vouchers_q = vouchers_q.filter(or_(VoucherHeader.company_id == company_id, VoucherHeader.company_id.is_(None)))

            return {
                "chart_of_accounts": {
                    "total_ledgers": len(active_ledgers),
                    "inactive_ledgers": len(ledgers) - len(active_ledgers),
                    "missing_grouping": sum(
                        1 for l in active_ledgers if not getattr(l, "ledger_group_id", None)
                    ),
                    "groups": db.query(LedgerGroup).filter(LedgerGroup.active == "Y").count(),
                },
                "customers": {
                    "total": len(customers),
                    "missing_gstin": sum(1 for p in customers if not getattr(p, "gstin", None)),
                    "overdue": overdue_customers,
                    "receivable_total": round(receivable_total, 2),
                    "with_credit_limit": sum(
                        1
                        for p in customers
                        if _to_float(_to_dict(getattr(p, "payment_info", None)).get("credit_limit")) > 0
                    ),
                },
                "vendors": {
                    "total": len(vendors),
                    "missing_gstin": sum(1 for p in vendors if not getattr(p, "gstin", None)),
                    "payable": payable_vendors,
                    "payable_total": round(payable_total, 2),
                },
                "products": {
                    "total": len(active_items),
                    "inactive": len(items) - len(active_items),
                    "gst_missing": sum(
                        1 for i in active_items if _to_float(getattr(i, "gst_percent", None)) == 0
                    ),
                    "low_stock": sum(
                        1
                        for i in active_items
                        if getattr(i, "track_inventory", "N") == "Y"
                        and _to_float(getattr(i, "opening_stock", 0)) <= _to_float(getattr(i, "min_stock_level", 0))
                    ),
                },
                "bank_cash": {
                    "bank_accounts": len(bank_accounts),
                    "cash_accounts": sum(1 for b in banks if getattr(b, "account_type", "") == "CASH"),
                    "reconciliation_pending": recon_pending,
                    "reconciliation_status": recon_status,
                },
                "gst_setup": {
                    "rates": gst_rate_count,
                    "hsn_codes": hsn_count,
                    "configured": gst_configured,
                    "status": "Configured" if gst_configured else "Incomplete",
                },
                "cost_centers": {
                    "total": departments + projects + branches,
                    "departments": departments,
                    "projects": projects,
                    "branches": branches,
                },
                "units": {
                    "total": db.query(UnitMaster).filter(UnitMaster.active == "Y").count(),
                },
                "vouchers": {
                    "draft": vouchers_q.filter(VoucherHeader.voucher_status == "DRAFT").count(),
                    "posted": vouchers_q.filter(VoucherHeader.voucher_status == "POSTED").count(),
                },
                "recent_activity": [
                    {
                        "entity": r.entity or "",
                        "entityName": r.entity_name or "",
                        "action": r.action or "",
                        "actor": r.actor,
                        "createdDate": r.created_date.isoformat() if r.created_date else None,
                    }
                    for r in recent
                ],
            }
        except Exception as e:
            logger.exception("Failed to build dashboard summary: %s", e)
            return {
                "chart_of_accounts": {"total_ledgers": 0, "inactive_ledgers": 0, "missing_grouping": 0, "groups": 0},
                "customers": {"total": 0, "missing_gstin": 0, "overdue": 0, "receivable_total": 0, "with_credit_limit": 0},
                "vendors": {"total": 0, "missing_gstin": 0, "payable": 0, "payable_total": 0},
                "products": {"total": 0, "inactive": 0, "gst_missing": 0, "low_stock": 0},
                "bank_cash": {"bank_accounts": 0, "cash_accounts": 0, "reconciliation_pending": 0, "reconciliation_status": "All reconciled"},
                "gst_setup": {"rates": 0, "hsn_codes": 0, "configured": False, "status": "Incomplete"},
                "cost_centers": {"total": 0, "departments": 0, "projects": 0, "branches": 0},
                "units": {"total": 0},
                "vouchers": {"draft": 0, "posted": 0},
                "recent_activity": [],
            }
