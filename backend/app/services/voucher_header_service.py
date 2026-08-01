from sqlalchemy.orm import Session
from app.models.voucher_header import VoucherHeader
from app.models.voucher_detail import VoucherDetail
from app.models.voucher_sequence import VoucherSequence
from app.models.system_setting import SystemSetting
from app.schemas.voucher_header import VoucherHeaderCreate, VoucherHeaderUpdate
from app.schemas.response import Status
from typing import List, Optional, Tuple, Any, Dict
from uuid import UUID
from decimal import Decimal
from datetime import date

PERIOD_LOCK_SETTING = "BOOKS_LOCKED_UPTO"

# Default numbering prefixes when a sequence row is auto-created on first use.
VOUCHER_PREFIXES = {
    "JOURNAL": "JV",
    "SALES": "SV",
    "PURCHASE": "PV",
    "RECEIPT": "RV",
    "PAYMENT": "PMT",
    "CONTRA": "CV",
    "DEBIT_NOTE": "DN",
    "CREDIT_NOTE": "CN",
}


class VoucherHeaderService:
    @staticmethod
    def _compute_and_validate_totals(details) -> Tuple[Decimal, Decimal]:
        if not details:
            raise ValueError("At least one line item is required")

        total_debit = Decimal("0")
        total_credit = Decimal("0")
        for line in details:
            debit = Decimal(str(line.debit_amount or 0))
            credit = Decimal(str(line.credit_amount or 0))
            if debit < 0 or credit < 0:
                raise ValueError("Amounts cannot be negative")
            if debit > 0 and credit > 0:
                raise ValueError(
                    f"Line {line.line_no}: a line cannot have both debit and credit"
                )
            if debit == 0 and credit == 0:
                raise ValueError(
                    f"Line {line.line_no}: enter a debit or a credit amount"
                )
            total_debit += debit
            total_credit += credit

        if total_debit != total_credit:
            raise ValueError(
                f"Voucher is not balanced: total debit {total_debit} does not "
                f"equal total credit {total_credit}"
            )
        if total_debit == 0:
            raise ValueError("Voucher total cannot be zero")
        return total_debit, total_credit

    @staticmethod
    def _assert_period_open(db: Session, voucher_date) -> None:
        if not voucher_date:
            return
        setting = (
            db.query(SystemSetting)
            .filter(SystemSetting.key_name == PERIOD_LOCK_SETTING)
            .first()
        )
        if not setting or not setting.key_value:
            return
        try:
            locked_upto = date.fromisoformat(str(setting.key_value)[:10])
        except ValueError:
            return
        if voucher_date <= locked_upto:
            raise ValueError(
                f"Accounting period is locked up to {locked_upto.isoformat()}; "
                "choose a later date or unlock the period in System Settings"
            )

    @staticmethod
    def _generate_voucher_no(db: Session, voucher_type: str) -> str:
        sequence = (
            db.query(VoucherSequence)
            .filter(
                VoucherSequence.voucher_type == voucher_type,
                VoucherSequence.active == "Y",
            )
            .with_for_update()
            .first()
        )
        if not sequence:
            # Auto-provision a sequence the first time a voucher type is used so
            # every voucher type works out of the box (not just JOURNAL).
            prefix = VOUCHER_PREFIXES.get(
                voucher_type, (voucher_type[:2].upper() if voucher_type else "VC")
            )
            sequence = VoucherSequence(
                voucher_type=voucher_type,
                prefix=prefix,
                last_number=0,
                number_width=4,
                active="Y",
            )
            db.add(sequence)
            db.flush()

        sequence.last_number = (sequence.last_number or 0) + 1
        width = sequence.number_width or 4
        voucher_no = f"{sequence.prefix}{str(sequence.last_number).zfill(width)}"
        db.flush()
        return voucher_no

    @staticmethod
    def _to_dict(header: VoucherHeader) -> Dict[str, Any]:
        return {
            "id": str(header.id),
            "voucherNo": header.voucher_no,
            "voucherType": header.voucher_type,
            "voucherDate": header.voucher_date.isoformat()
            if header.voucher_date
            else None,
            "referenceNo": header.reference_no,
            "narration": header.narration,
            "voucherStatus": header.voucher_status,
            "totalDebit": float(header.total_debit) if header.total_debit else None,
            "totalCredit": float(header.total_credit) if header.total_credit else None,
            "active": header.active,
            "createdBy": header.created_by,
            "modifiedBy": header.modified_by,
            "createdDate": header.created_date.isoformat()
            if header.created_date
            else None,
            "modifiedDate": header.modified_date.isoformat()
            if header.modified_date
            else None,
            "details": [
                VoucherHeaderService._detail_to_dict(d) for d in header.details
            ],
        }

    @staticmethod
    def _detail_to_dict(detail: VoucherDetail) -> Dict[str, Any]:
        return {
            "id": str(detail.id),
            "voucherId": str(detail.voucher_id) if detail.voucher_id else None,
            "lineNo": detail.line_no,
            "ledgerId": str(detail.ledger_id) if detail.ledger_id else None,
            "costCenterId": str(detail.cost_center_id) if detail.cost_center_id else None,
            "debitAmount": float(detail.debit_amount) if detail.debit_amount else None,
            "creditAmount": float(detail.credit_amount)
            if detail.credit_amount
            else None,
            "remarks": detail.remarks,
            "active": detail.active,
            "createdBy": detail.created_by,
            "modifiedBy": detail.modified_by,
            "createdDate": detail.created_date.isoformat()
            if detail.created_date
            else None,
            "modifiedDate": detail.modified_date.isoformat()
            if detail.modified_date
            else None,
        }

    @staticmethod
    def get_all(
        db: Session,
        voucher_type: str,
        skip: int = 0,
        limit: int = 100,
        company_id: Optional[UUID] = None,
    ) -> Tuple[List[Dict[str, Any]], str, str]:
        q = db.query(VoucherHeader).filter(
            VoucherHeader.voucher_type == voucher_type,
            VoucherHeader.active == "Y",
        )
        if company_id is not None:
            q = q.filter(VoucherHeader.company_id == company_id)
        headers = (
            q.order_by(VoucherHeader.created_date.desc())
            .offset(skip)
            .limit(limit)
            .all()
        )
        data = [VoucherHeaderService._to_dict(h) for h in headers]
        return (data, Status.SUCCESS, "Vouchers fetched successfully")

    @staticmethod
    def get_ledger_transactions(
        db: Session, ledger_id: UUID
    ) -> Tuple[List[Dict[str, Any]], str, str]:
        results = (
            db.query(VoucherDetail, VoucherHeader)
            .join(VoucherHeader, VoucherHeader.id == VoucherDetail.voucher_id)
            .filter(
                VoucherDetail.ledger_id == ledger_id,
                VoucherDetail.active == "Y",
                VoucherHeader.active == "Y",
                VoucherHeader.voucher_status == "POSTED",
            )
            .order_by(VoucherHeader.voucher_date.desc(), VoucherHeader.voucher_no)
            .all()
        )
        data = []
        for detail, header in results:
            data.append(
                {
                    "voucherNo": header.voucher_no,
                    "voucherDate": header.voucher_date.isoformat()
                    if header.voucher_date
                    else None,
                    "voucherType": header.voucher_type,
                    "debitAmount": float(detail.debit_amount)
                    if detail.debit_amount
                    else 0,
                    "creditAmount": float(detail.credit_amount)
                    if detail.credit_amount
                    else 0,
                    "voucherStatus": header.voucher_status,
                }
            )
        return (data, Status.SUCCESS, "Transactions fetched successfully")

    @staticmethod
    def get_by_id(db: Session, id: UUID) -> Tuple[Optional[Dict[str, Any]], str, str]:
        header = (
            db.query(VoucherHeader)
            .filter(VoucherHeader.id == id, VoucherHeader.active == "Y")
            .first()
        )
        if not header:
            return (None, Status.ERROR, "Voucher not found")
        return (
            VoucherHeaderService._to_dict(header),
            Status.SUCCESS,
            "Voucher details fetched successfully",
        )

    @staticmethod
    def create(
        db: Session,
        data: VoucherHeaderCreate,
        voucher_type: str,
        actor: Optional[str] = None,
        company_id: Optional[UUID] = None,
    ) -> Tuple[Optional[Dict[str, Any]], str, str]:
        try:
            VoucherHeaderService._assert_period_open(db, data.voucher_date)
            total_debit, total_credit = (
                VoucherHeaderService._compute_and_validate_totals(data.details)
            )
            voucher_no = VoucherHeaderService._generate_voucher_no(db, voucher_type)
        except ValueError as e:
            db.rollback()
            return (None, Status.ERROR, str(e))

        db_header = VoucherHeader(
            company_id=company_id,
            voucher_no=voucher_no,
            voucher_type=voucher_type,
            voucher_date=data.voucher_date,
            reference_no=data.reference_no,
            narration=data.narration,
            voucher_status="DRAFT",
            total_debit=total_debit,
            total_credit=total_credit,
            active="Y",
            created_by=actor,
        )
        db.add(db_header)
        db.flush()

        for line in data.details:
            db_detail = VoucherDetail(
                voucher_id=db_header.id,
                line_no=line.line_no,
                ledger_id=line.ledger_id,
                cost_center_id=line.cost_center_id,
                debit_amount=line.debit_amount,
                credit_amount=line.credit_amount,
                remarks=line.remarks,
                active="Y",
                created_by=actor,
            )
            db.add(db_detail)

        db.commit()
        db.refresh(db_header)
        return (
            VoucherHeaderService._to_dict(db_header),
            Status.SUCCESS,
            "Voucher created successfully",
        )

    @staticmethod
    def update(
        db: Session,
        id: UUID,
        data: VoucherHeaderUpdate,
        actor: Optional[str] = None,
    ) -> Tuple[Optional[Dict[str, Any]], str, str]:
        db_header = (
            db.query(VoucherHeader)
            .filter(VoucherHeader.id == id, VoucherHeader.active == "Y")
            .first()
        )
        if not db_header:
            return (None, Status.ERROR, "Voucher not found")
        if db_header.voucher_status != "DRAFT":
            return (None, Status.ERROR, "Only DRAFT vouchers can be edited")

        new_date = data.voucher_date if data.voucher_date is not None else db_header.voucher_date
        try:
            VoucherHeaderService._assert_period_open(db, new_date)
            if data.details is not None:
                total_debit, total_credit = (
                    VoucherHeaderService._compute_and_validate_totals(data.details)
                )
        except ValueError as e:
            db.rollback()
            return (None, Status.ERROR, str(e))

        for field in ["voucher_date", "reference_no", "narration"]:
            value = getattr(data, field, None)
            if value is not None:
                setattr(db_header, field, value)
        db_header.modified_by = actor

        if data.details is not None:
            db_header.total_debit = total_debit
            db_header.total_credit = total_credit
            db.query(VoucherDetail).filter(
                VoucherDetail.voucher_id == db_header.id
            ).delete()
            db.flush()
            for line in data.details:
                db_detail = VoucherDetail(
                    voucher_id=db_header.id,
                    line_no=line.line_no,
                    ledger_id=line.ledger_id,
                    cost_center_id=line.cost_center_id,
                    debit_amount=line.debit_amount,
                    credit_amount=line.credit_amount,
                    remarks=line.remarks,
                    active="Y",
                    created_by=db_header.created_by,
                    modified_by=actor,
                )
                db.add(db_detail)

        db.commit()
        db.refresh(db_header)
        return (
            VoucherHeaderService._to_dict(db_header),
            Status.SUCCESS,
            "Voucher updated successfully",
        )

    @staticmethod
    def post_voucher(
        db: Session, id: UUID, actor: Optional[str] = None
    ) -> Tuple[Optional[Dict[str, Any]], str, str]:
        db_header = (
            db.query(VoucherHeader)
            .filter(VoucherHeader.id == id, VoucherHeader.active == "Y")
            .first()
        )
        if not db_header:
            return (None, Status.ERROR, "Voucher not found")
        if db_header.voucher_status != "DRAFT":
            return (None, Status.ERROR, "Only DRAFT vouchers can be posted")

        details = (
            db.query(VoucherDetail)
            .filter(
                VoucherDetail.voucher_id == db_header.id,
                VoucherDetail.active == "Y",
            )
            .all()
        )
        try:
            VoucherHeaderService._assert_period_open(db, db_header.voucher_date)
            total_debit, total_credit = (
                VoucherHeaderService._compute_and_validate_totals(details)
            )
        except ValueError as e:
            return (None, Status.ERROR, str(e))

        db_header.total_debit = total_debit
        db_header.total_credit = total_credit
        db_header.voucher_status = "POSTED"
        db_header.modified_by = actor
        db.commit()
        db.refresh(db_header)
        return (
            VoucherHeaderService._to_dict(db_header),
            Status.SUCCESS,
            "Voucher posted successfully",
        )

    @staticmethod
    def cancel_voucher(
        db: Session, id: UUID, actor: Optional[str] = None
    ) -> Tuple[Optional[Dict[str, Any]], str, str]:
        db_header = (
            db.query(VoucherHeader)
            .filter(VoucherHeader.id == id, VoucherHeader.active == "Y")
            .first()
        )
        if not db_header:
            return (None, Status.ERROR, "Voucher not found")
        if db_header.voucher_status == "CANCELLED":
            return (None, Status.ERROR, "Voucher is already cancelled")

        try:
            VoucherHeaderService._assert_period_open(db, db_header.voucher_date)
        except ValueError as e:
            return (None, Status.ERROR, str(e))

        db_header.voucher_status = "CANCELLED"
        db_header.modified_by = actor
        db.commit()
        db.refresh(db_header)
        return (
            VoucherHeaderService._to_dict(db_header),
            Status.SUCCESS,
            "Voucher cancelled successfully",
        )
