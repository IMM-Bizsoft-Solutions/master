"""Masters dashboard: tile counts and master-data health indicators."""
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
from typing import Dict, Any


class DashboardService:
    @staticmethod
    def _ledger_balances(db: Session) -> Dict[str, float]:
        """Net posted balance (debit - credit) per ledger, in one pass."""
        rows = (
            db.query(VoucherDetail)
            .join(VoucherHeader, VoucherHeader.id == VoucherDetail.voucher_id)
            .filter(
                VoucherDetail.active == "Y",
                VoucherHeader.active == "Y",
                VoucherHeader.voucher_status == "POSTED",
            )
            .all()
        )
        bal: Dict[str, float] = {}
        for r in rows:
            if not r.ledger_id:
                continue
            key = str(r.ledger_id)
            bal[key] = bal.get(key, 0.0) + float(r.debit_amount or 0) - float(
                r.credit_amount or 0
            )
        return bal

    @staticmethod
    def summary(db: Session) -> Dict[str, Any]:
        ledgers = db.query(Ledger).all()
        active_ledgers = [l for l in ledgers if l.active == "Y"]
        parties = db.query(Party).all()

        def is_cust(p):
            return p.key_group in ("C", "B")

        def is_vend(p):
            return p.key_group in ("V", "B")

        customers = [p for p in parties if is_cust(p) and p.active == "Y"]
        vendors = [p for p in parties if is_vend(p) and p.active == "Y"]
        items = db.query(ProductItem).all()
        active_items = [i for i in items if i.status == "Active"]
        banks = db.query(BankAccount).filter(BankAccount.active == "Y").all()

        balances = DashboardService._ledger_balances(db)

        def net_outstanding(p) -> float:
            opening = float((p.additional_info or {}).get("opening_bal") or 0)
            posted = balances.get(str(p.ledger_id), 0.0) if p.ledger_id else 0.0
            return opening + posted

        # Customers with a positive receivable are treated as overdue/outstanding.
        overdue_customers = sum(1 for p in customers if net_outstanding(p) > 0)
        receivable_total = sum(
            net_outstanding(p) for p in customers if net_outstanding(p) > 0
        )
        # Vendors with a payable (credit-heavy negative balance) are owed money.
        payable_vendors = sum(1 for p in vendors if net_outstanding(p) < 0)
        payable_total = sum(
            -net_outstanding(p) for p in vendors if net_outstanding(p) < 0
        )

        # Bank reconciliation: bank ledgers that carry posted movement but no
        # reconciliation record are pending. (No reconciliation subsystem yet,
        # so any bank with posted transactions is reported as pending.)
        bank_accounts = [b for b in banks if b.account_type != "CASH"]
        recon_pending = sum(
            1 for b in bank_accounts if abs(balances.get(str(b.ledger_id), 0.0)) > 0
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

        recent = (
            db.query(AuditLog)
            .order_by(AuditLog.created_date.desc())
            .limit(8)
            .all()
        )

        return {
            "chart_of_accounts": {
                "total_ledgers": len(active_ledgers),
                "inactive_ledgers": len(ledgers) - len(active_ledgers),
                "missing_grouping": sum(
                    1 for l in active_ledgers if not l.ledger_group_id
                ),
                "groups": db.query(LedgerGroup).filter(LedgerGroup.active == "Y").count(),
            },
            "customers": {
                "total": len(customers),
                "missing_gstin": sum(1 for p in customers if not p.gstin),
                "overdue": overdue_customers,
                "receivable_total": round(receivable_total, 2),
                "with_credit_limit": sum(
                    1
                    for p in customers
                    if float((p.payment_info or {}).get("credit_limit") or 0) > 0
                ),
            },
            "vendors": {
                "total": len(vendors),
                "missing_gstin": sum(1 for p in vendors if not p.gstin),
                "payable": payable_vendors,
                "payable_total": round(payable_total, 2),
            },
            "products": {
                "total": len(active_items),
                "inactive": len(items) - len(active_items),
                "gst_missing": sum(
                    1 for i in active_items if not i.gst_percent or float(i.gst_percent) == 0
                ),
                "low_stock": sum(
                    1
                    for i in active_items
                    if i.track_inventory == "Y"
                    and float(i.opening_stock or 0) <= float(i.min_stock_level or 0)
                ),
            },
            "bank_cash": {
                "bank_accounts": len(bank_accounts),
                "cash_accounts": sum(1 for b in banks if b.account_type == "CASH"),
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
                "draft": db.query(VoucherHeader)
                .filter(VoucherHeader.voucher_status == "DRAFT", VoucherHeader.active == "Y")
                .count(),
                "posted": db.query(VoucherHeader)
                .filter(VoucherHeader.voucher_status == "POSTED", VoucherHeader.active == "Y")
                .count(),
            },
            "recent_activity": [
                {
                    "entity": r.entity,
                    "entityName": r.entity_name,
                    "action": r.action,
                    "actor": r.actor,
                    "createdDate": r.created_date.isoformat() if r.created_date else None,
                }
                for r in recent
            ],
        }
