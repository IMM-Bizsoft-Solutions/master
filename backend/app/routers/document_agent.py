import json
import zipfile
import tempfile
import logging
from pathlib import Path
from typing import List, Optional
from uuid import UUID

from fastapi import APIRouter, Depends, File, UploadFile, Form, Header
from fastapi.responses import JSONResponse
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.deps import get_current_user
from app.core.company_context import resolve_company_id
from app.schemas.response import AppResponse, Status
from app.models.document_vault import DocumentVault, DocumentExtraction
from app.services.docling_service import DoclingService
from app.services.document_extraction_service import DocumentExtractionService

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/documents", tags=["AI Document Agent"])

def _ensure_vault_tables():
    """Ensure document_vault tables exist on Postgres (master schema) without full init_db.
    Called lazily on first extract when RUN_MIGRATIONS_ON_STARTUP not set."""
    try:
        from app.core.database import engine, Base, IS_SQLITE
        from sqlalchemy import inspect
        schema = None if IS_SQLITE else "master"
        insp = inspect(engine)
        has_vault = insp.has_table("document_vault", schema=schema)
        has_extr = insp.has_table("document_extraction", schema=schema)
        if not has_vault or not has_extr:
            # create only these two tables (checkfirst)
            from app.models.document_vault import DocumentVault, DocumentExtraction  # noqa
            # need master schema tables registered
            Base.metadata.create_all(bind=engine, tables=[DocumentVault.__table__, DocumentExtraction.__table__], checkfirst=True)
            logger.info("Created missing document_vault tables")
    except Exception as e:
        logger.warning(f"_ensure_vault_tables skipped: {e}")

ALLOWED = {".pdf",".jpg",".jpeg",".png",".csv",".xlsx",".xls",".json",".xml",".txt",".zip"}

def _ok(data, msg):
    return JSONResponse(content=AppResponse(status=Status.SUCCESS, message=msg, result=data).model_dump())
def _err(msg, code=400):
    return JSONResponse(status_code=code, content=AppResponse(status=Status.ERROR, message=msg, result=None).model_dump())

def _resolve_company(db: Session, x_company_id: Optional[str]):
    try:
        cid = resolve_company_id(db, x_company_id)
        if cid:
            return cid
    except Exception as e:
        logger.debug(f"resolve_company failed: {e}")
    from app.models.company import Company
    comp = db.query(Company).filter(Company.active=="Y").first()
    return comp.id if comp else None

@router.get("/health")
def health():
    h = DoclingService.check_health()
    return _ok(h, "Docling health")

@router.post("/extract")
async def extract_single(
    file: UploadFile = File(...),
    voucher_kind: Optional[str] = Form(None),
    x_company_id: Optional[str] = Header(None, alias="X-Company-Id"),
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    _ensure_vault_tables()
    company_id = _resolve_company(db, x_company_id)
    if company_id is None:
        return _err("Select a company before using AI Mode", 400)

    filename = file.filename or "upload.pdf"
    ext = Path(filename).suffix.lower()
    if ext not in ALLOWED and ext != "":
        return _err(f"Unsupported file type {ext}. Allowed: {', '.join(sorted(ALLOWED))}", 400)

    content = await file.read()
    if not content:
        return _err("Empty file", 400)
    if len(content) > 25 * 1024 * 1024:
        return _err("File too large (>25MB)", 400)

    if ext == ".zip":
        # delegate to batch logic with single zip
        return await extract_batch(files=[file], voucher_kind=voucher_kind, x_company_id=x_company_id, db=db, current_user=current_user)

    try:
        tmp_path = DoclingService.save_upload_to_vault(content, filename, str(company_id))
    except Exception as e:
        logger.exception(e)
        tmp_path = Path(tempfile.gettempdir()) / filename
        tmp_path.write_bytes(content)

    try:
        conv = DoclingService.convert_file(tmp_path, category="EXTRACT_CREATE")
    except Exception as e:
        logger.exception(e)
        try:
            v = DocumentVault(company_id=company_id, file_name=filename, mime_type=file.content_type or "", file_size=len(content), storage_path=str(tmp_path), doc_type="UNKNOWN", doc_category="EXTRACT_CREATE", status="FAILED", confidence=0.0, uploaded_by=str(current_user.get("user_name") if isinstance(current_user, dict) else getattr(current_user, "user_name", "unknown")), error_message=str(e)[:1000])
            db.add(v); db.commit()
        except Exception:
            db.rollback()
        return _err(f"Extraction failed: {e}", 500)

    extracted = DocumentExtractionService.extract(conv["markdown"], conv["tables"], filename, voucher_kind_hint=voucher_kind)

    try:
        vault = DocumentVault(
            company_id=company_id,
            file_name=filename,
            mime_type=file.content_type or ext,
            file_size=len(content),
            storage_path=str(tmp_path),
            doc_type=extracted["doc_type"],
            doc_category=extracted["doc_category"],
            status="EXTRACTED",
            confidence=float(extracted["confidence"]),
            uploaded_by=str(current_user.get("user_name") if isinstance(current_user, dict) else getattr(current_user, "user_name", "unknown")),
        )
        db.add(vault); db.flush()
        extr = DocumentExtraction(
            document_id=vault.id,
            company_id=company_id,
            raw_markdown=conv["markdown"][:50000],
            raw_json=conv["raw_json"][:800000],
            tables_json=json.dumps(conv["tables"], ensure_ascii=False)[:800000],
            extracted_fields=json.dumps(extracted["fields"], ensure_ascii=False)[:800000],
            validation_errors=json.dumps(extracted["validation_errors"], ensure_ascii=False),
            page_count=int(conv.get("page_count", 1)),
            processing_time_ms=int(conv.get("processing_time_ms", 0)),
            docling_version=conv.get("version", ""),
        )
        db.add(extr); db.commit(); db.refresh(vault)
        vault_id = str(vault.id)
    except Exception as e:
        db.rollback()
        logger.exception(e)
        vault_id = None

    result = {
        "vault_id": vault_id,
        "file_name": filename,
        "doc_type": extracted["doc_type"],
        "doc_category": extracted["doc_category"],
        "confidence": extracted["confidence"],
        "fields": extracted["fields"],
        "validation_errors": extracted["validation_errors"],
        "tables": conv["tables"],
        "markdown": conv["markdown"][:8000],
        "processing_time_ms": conv.get("processing_time_ms", 0),
        "page_count": conv.get("page_count", 1),
        "fallback_used": conv.get("fallback_used"),
    }
    return _ok(result, f"Extracted {extracted['doc_type']} (confidence {extracted['confidence']})")

@router.post("/batch-extract")
async def extract_batch(
    files: List[UploadFile] = File(...),
    voucher_kind: Optional[str] = Form(None),
    x_company_id: Optional[str] = Header(None, alias="X-Company-Id"),
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    _ensure_vault_tables()
    company_id = _resolve_company(db, x_company_id)
    if company_id is None:
        return _err("Select a company before using AI Mode", 400)

    expanded = []
    for f in files:
        ext = Path(f.filename or "").suffix.lower()
        content = await f.read()
        if ext == ".zip":
            try:
                with tempfile.NamedTemporaryFile(delete=False, suffix=".zip") as tmpz:
                    tmpz.write(content)
                    tmpz.flush()
                    zpath = Path(tmpz.name)
                with zipfile.ZipFile(str(zpath), "r") as z:
                    for info in z.infolist():
                        if info.is_dir():
                            continue
                        inner_ext = Path(info.filename).suffix.lower()
                        if inner_ext not in ALLOWED or inner_ext == ".zip":
                            continue
                        data = z.read(info.filename)
                        expanded.append((info.filename, data, inner_ext))
                zpath.unlink(missing_ok=True)
            except Exception as e:
                logger.warning(f"zip expand failed {f.filename}: {e}")
                expanded.append((f.filename or "file", content, ext))
        else:
            expanded.append((f.filename or "file", content, ext))

    results = []
    for fname, data, ext in expanded[:20]:
        suffix = ext or ".pdf"
        with tempfile.NamedTemporaryFile(delete=False, suffix=suffix) as tmp:
            tmp.write(data)
            tmp.flush()
            tpath = Path(tmp.name)
        try:
            vault_path = DoclingService.save_upload_to_vault(data, fname, str(company_id))
            conv = DoclingService.convert_file(tpath, category="EXTRACT_CREATE")
            extracted = DocumentExtractionService.extract(conv["markdown"], conv["tables"], fname, voucher_kind_hint=voucher_kind)
            vault = DocumentVault(company_id=company_id, file_name=fname, mime_type=ext, file_size=len(data), storage_path=str(vault_path), doc_type=extracted["doc_type"], doc_category=extracted["doc_category"], status="EXTRACTED", confidence=float(extracted["confidence"]), uploaded_by=str(current_user.get("user_name") if isinstance(current_user, dict) else getattr(current_user, "user_name", "unknown")))
            db.add(vault); db.flush()
            extr = DocumentExtraction(document_id=vault.id, company_id=company_id, raw_markdown=conv["markdown"][:50000], raw_json=conv["raw_json"][:800000], tables_json=json.dumps(conv["tables"], ensure_ascii=False)[:800000], extracted_fields=json.dumps(extracted["fields"], ensure_ascii=False)[:800000], validation_errors=json.dumps(extracted["validation_errors"], ensure_ascii=False), page_count=int(conv.get("page_count",1)), processing_time_ms=int(conv.get("processing_time_ms",0)), docling_version=conv.get("version",""))
            db.add(extr)
            results.append({"file_name": fname, "vault_id": str(vault.id), "doc_type": extracted["doc_type"], "confidence": extracted["confidence"], "fields": extracted["fields"], "validation_errors": extracted["validation_errors"], "tables": conv["tables"], "markdown": conv["markdown"][:4000]})
        except Exception as e:
            logger.exception(e)
            results.append({"file_name": fname, "error": str(e)[:500]})
        finally:
            try:
                tpath.unlink(missing_ok=True)
            except:
                pass
    try:
        db.commit()
    except Exception:
        db.rollback()
    return _ok({"count": len(results), "results": results}, f"Batch processed {len(results)} files")

@router.get("/vault")
def list_vault(
    skip: int = 0, limit: int = 50,
    doc_type: Optional[str] = None,
    x_company_id: Optional[str] = Header(None, alias="X-Company-Id"),
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    _ensure_vault_tables()
    cid = _resolve_company(db, x_company_id)
    q = db.query(DocumentVault).filter(DocumentVault.active=="Y")
    if cid:
        q = q.filter(DocumentVault.company_id==cid)
    if doc_type:
        q = q.filter(DocumentVault.doc_type==doc_type.upper())
    rows = q.order_by(DocumentVault.created_date.desc()).offset(skip).limit(min(limit,100)).all()
    data = [{"id": str(r.id), "file_name": r.file_name, "doc_type": r.doc_type, "doc_category": r.doc_category, "status": r.status, "confidence": r.confidence, "created_date": r.created_date.isoformat() if r.created_date else None} for r in rows]
    return _ok(data, f"{len(data)} vault entries")

@router.get("/vault/{vault_id}")
def get_vault(
    vault_id: UUID,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    vault = db.query(DocumentVault).filter(DocumentVault.id==vault_id, DocumentVault.active=="Y").first()
    if not vault:
        return _err("Vault entry not found", 404)
    extr = db.query(DocumentExtraction).filter(DocumentExtraction.document_id==vault_id).order_by(DocumentExtraction.created_date.desc()).first()
    return _ok({
        "vault": {"id": str(vault.id), "file_name": vault.file_name, "doc_type": vault.doc_type, "doc_category": vault.doc_category, "status": vault.status, "confidence": vault.confidence, "storage_path": vault.storage_path, "created_date": vault.created_date.isoformat() if vault.created_date else None, "error_message": vault.error_message},
        "extraction": {
            "raw_markdown": extr.raw_markdown if extr else None,
            "tables": json.loads(extr.tables_json) if extr and extr.tables_json else [],
            "fields": json.loads(extr.extracted_fields) if extr and extr.extracted_fields else {},
            "validation_errors": json.loads(extr.validation_errors) if extr and extr.validation_errors else {},
            "page_count": extr.page_count if extr else 0,
        } if extr else None
    }, "Vault details")

@router.delete("/vault/{vault_id}")
def delete_vault(
    vault_id: UUID,
    x_company_id: Optional[str] = Header(None, alias="X-Company-Id"),
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    _ensure_vault_tables()
    vault = db.query(DocumentVault).filter(DocumentVault.id==vault_id, DocumentVault.active=="Y").first()
    if not vault:
        return _err("Vault entry not found", 404)
    # Company check
    cid = _resolve_company(db, x_company_id)
    if cid and vault.company_id != cid:
        return _err("Not found for this company", 404)
    vault.active = "N"
    db.query(DocumentExtraction).filter(DocumentExtraction.document_id==vault_id).update({"active":"N"})
    db.commit()
    return _ok({"id": str(vault_id)}, "Vault entry deleted")
