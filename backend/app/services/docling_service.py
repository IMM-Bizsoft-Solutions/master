"""Docling service tuned for offline CPU <=8GB RAM (1-10 local users).

Single DocumentConverter singleton, FAST table mode, images_scale 1.5,
batch_size 1, PyMuPDF fallback for native PDFs to skip OCR.
"""
import os
import time
import json
import logging
import tempfile
from pathlib import Path
from typing import Dict, Any, Optional, Tuple, List

logger = logging.getLogger(__name__)

# Windows 8GB CPU without MSVC — disable torch inductor that needs cl.exe (otherwise layout stage fails)
try:
    import os as _os
    _os.environ.setdefault("TORCHDYNAMO_DISABLE", "1")
    import torch as _torch
    _torch._dynamo.config.suppress_errors = True  # type: ignore
except Exception:
    pass

# Lazy singleton to avoid importing heavy docling at startup if not used.
_converter = None
_converter_lock = False
DOCLING_VERSION = "2.118.1"

# Supported extensions grouped
ALLOWED_EXT = {".pdf", ".jpg", ".jpeg", ".png", ".csv", ".xlsx", ".xls", ".json", ".xml", ".txt", ".zip"}

VAULT_DIR = Path(os.getenv("DOCUMENT_VAULT_DIR", Path(__file__).resolve().parents[2] / "uploads" / "vault"))
MODELS_DIR = Path(os.getenv("DOCLING_MODELS_DIR", Path(__file__).resolve().parents[2] / "models" / "docling"))

# Categories affect pipeline
CATEGORY_OPTS = {
    "EXTRACT_CREATE": {"do_table": True, "do_ocr": True},
    "OPTIONAL": {"do_table": True, "do_ocr": True},
    "REFERENCE": {"do_table": False, "do_ocr": False},  # faster, no table
}


def _preprocess_image_for_ocr(in_path: Path) -> Path:
    """WhatsApp JPEGs are 800-1100px wide + compressed — need 2x upscale for 8GB CPU without fragmenting columns.
    Previous 1.4x was too small and missed leading 'I' in INV (NV bug)."""
    try:
        from PIL import Image
        img = Image.open(str(in_path))
        if img.mode in ("RGBA", "P"):
            bg = Image.new("RGB", img.size, (255, 255, 255))
            bg.paste(img, mask=img.split()[3] if img.mode == "RGBA" else None)
            img = bg
        elif img.mode != "RGB":
            img = img.convert("RGB")
        w, h = img.size
        # Aggressive but not fragmenting: 2x for WhatsApp (<1000), 1.6x for 1000-1300
        if w < 1300:
            scale = 2.0 if w < 1000 else 1.6
            img = img.resize((int(w*scale), int(h*scale)), Image.LANCZOS)
            tmp = Path(tempfile.gettempdir()) / f"docling_pre_{int(time.time()*1000)}_{in_path.name}.png"
            img.save(str(tmp), "PNG", dpi=(300, 300))
            return tmp
        return in_path
    except Exception as e:
        logger.debug(f"image preprocess skipped: {e}")
        return in_path

def _models_dir_has_models() -> bool:
    try:
        if not MODELS_DIR.exists():
            return False
        # EasyOCR layout/table models are >5MB each; if dir has any file >1MB assume primed
        for p in MODELS_DIR.rglob("*"):
            if p.is_file() and p.stat().st_size > 1_000_000:
                return True
        return False
    except Exception:
        return False

def _build_ocr_options():
    """en-only RapidOCR primary for <30s on 8GB CPU — hi caused Devanagari digits (१००) and 2min. EasyOCR fallback."""
    try:
        from docling.datamodel.pipeline_options import RapidOcrOptions
        return RapidOcrOptions(lang=["en"], backend="onnxruntime")
    except Exception as e:
        logger.debug(f"RapidOcrOptions unavailable: {e}")
    try:
        from docling.datamodel.pipeline_options import EasyOcrOptions
        if _models_dir_has_models():
            return EasyOcrOptions(lang=["en"], download_enabled=True, model_storage_directory=str(MODELS_DIR))
        return EasyOcrOptions(lang=["en"], download_enabled=True)
    except Exception as e:
        logger.warning(f"EasyOcrOptions fallback failed: {e}")
        return None

def _get_converter():
    global _converter, _converter_lock
    if _converter is not None:
        return _converter
    if _converter_lock:
        time.sleep(0.2)
        return _converter
    _converter_lock = True
    try:
        from docling.document_converter import DocumentConverter
        # Version-agnostic: some docling builds don't expose InputFormat at that path
        try:
            from docling.datamodel.base_models import InputFormat
        except ImportError:
            from docling.datamodel.pipeline_options import InputFormat  # type: ignore
        from docling.datamodel.pipeline_options import PdfPipelineOptions, TableStructureOptions, TableFormerMode

        ocr_opts = _build_ocr_options()
        table_opts = TableStructureOptions(mode=TableFormerMode.FAST)

        pdf_opts = PdfPipelineOptions(
            do_ocr=True,
            do_table_structure=True,
            do_picture_classification=False,
            do_code_enrichment=False,
            do_formula_enrichment=False,
            generate_page_images=False,
            images_scale=1.6,  # 1.6 fast + accurate (2.0 was 2min)
            ocr_options=ocr_opts,
            table_structure_options=table_opts,
            layout_batch_size=1,
            table_batch_size=1,
            ocr_batch_size=1,
            queue_max_size=2,
            force_backend_text=True,
            document_timeout=30,  # enforce <30s
        )
        if _models_dir_has_models():
            try:
                pdf_opts.artifacts_path = str(MODELS_DIR)
            except Exception:
                pass
        from docling.document_converter import PdfFormatOption, ImageFormatOption
        try:
            from docling.datamodel.pipeline_options import ImagePipelineOptions
            img_pipeline = ImagePipelineOptions(
                do_ocr=True,
                ocr_options=ocr_opts,
                do_table_structure=False,  # disable TableFormer for image — our column-wise fallback is faster (<30s) and handles fragmented
                table_structure_options=table_opts,
                images_scale=1.5,  # 1.5 for WhatsApp JPEG (was 2.0 fragmented)
                document_timeout=30,
            )
            if _models_dir_has_models():
                try:
                    img_pipeline.artifacts_path = str(MODELS_DIR)
                except Exception:
                    pass
            img_opt = ImageFormatOption(pipeline_options=img_pipeline)
        except Exception as ie:
            logger.debug(f"ImagePipelineOptions not available, using Pdf pipeline for images: {ie}")
            img_opt = PdfFormatOption(pipeline_options=pdf_opts)

        format_opts = {
            InputFormat.PDF: PdfFormatOption(pipeline_options=pdf_opts),
            InputFormat.IMAGE: img_opt,
        }
        _converter = DocumentConverter(format_options=format_opts)
        logger.info(f"Docling converter initialized FAST cpu low-RAM mode (PDF 2.0x + IMAGE 2.5x) ocr={type(ocr_opts).__name__ if ocr_opts else 'None'}")
    except Exception as e:
        logger.warning(f"Docling init failed: {e}")
        raise
    finally:
        _converter_lock = False
    return _converter

def _try_rapidocr_image(image_path: Path) -> Optional[str]:
    """Direct RapidOCR fallback for images when Docling EasyOCR models missing (offline fresh install).
    Uses rapidocr_onnxruntime directly — much smaller footprint than EasyOCR craft model."""
    try:
        from rapidocr_onnxruntime import RapidOCR
        engine = RapidOCR()
        result, _ = engine(str(image_path))
        if not result:
            return None
        # result is list of [box, text, score]
        texts = [str(x[1]) for x in result if len(x) >= 2]
        if len(" ".join(texts).strip()) < 20:
            return None
        return "\n".join(texts)
    except Exception as e:
        logger.debug(f"RapidOCR direct fallback failed: {e}")
        return None

def _try_tesseract_image(image_path: Path) -> Optional[str]:
    """Last-resort Tesseract via tesserocr/pytesseract if installed."""
    try:
        # Try tesserocr first (faster)
        try:
            import tesserocr
            from PIL import Image
            img = Image.open(str(image_path))
            return tesserocr.image_to_text(img, lang="eng")
        except Exception:
            pass
        import pytesseract
        from PIL import Image
        img = Image.open(str(image_path))
        return pytesseract.image_to_string(img, lang="eng")
    except Exception as e:
        logger.debug(f"Tesseract fallback failed: {e}")
        return None


def _try_pymupdf_text(pdf_path: Path) -> Optional[str]:
    """Fast path for native PDFs: extract text via PyMuPDF without OCR. Returns None if scanned."""
    try:
        import fitz  # PyMuPDF
        doc = fitz.open(str(pdf_path))
        texts = []
        has_text = False
        for page in doc:
            t = page.get_text("text") or ""
            texts.append(t)
            if len(t.strip()) > 30:
                has_text = True
        doc.close()
        if not has_text:
            return None
        return "\n".join(texts)
    except Exception:
        return None


def _json_like_to_markdown(path: Path) -> Tuple[str, List[Dict]]:
    """Handle JSON / CSV / XLSX via lightweight parsers if docling not needed, but still count as docling path."""
    ext = path.suffix.lower()
    try:
        if ext == ".json":
            data = json.loads(path.read_text(encoding="utf-8", errors="ignore"))
            md = f"```json\n{json.dumps(data, indent=2)[:20000]}\n```"
            return md, []
        if ext == ".csv":
            import csv
            rows = list(csv.reader(path.read_text(encoding="utf-8", errors="ignore").splitlines()))
            if not rows:
                return "", []
            md = "| " + " | ".join(rows[0]) + " |\n| " + " | ".join(["---"] * len(rows[0])) + " |\n"
            for r in rows[1:20]:
                md += "| " + " | ".join(r) + " |\n"
            return md, [{"headers": rows[0], "rows": rows[1:20]}]
        if ext in (".xlsx", ".xls"):
            import openpyxl
            wb = openpyxl.load_workbook(str(path), read_only=True, data_only=True)
            ws = wb.active
            rows = list(ws.iter_rows(values_only=True))
            wb.close()
            if not rows:
                return "", []
            headers = [str(c or "") for c in rows[0]]
            md = "| " + " | ".join(headers) + " |\n| " + " | ".join(["---"] * len(headers)) + " |\n"
            for r in rows[1:20]:
                md += "| " + " | ".join([str(c or "") for c in r]) + " |\n"
            return md, [{"headers": headers, "rows": [list(map(lambda x: str(x or ""), r)) for r in rows[1:20]]}]
        if ext == ".txt":
            return path.read_text(encoding="utf-8", errors="ignore")[:20000], []
        if ext == ".xml":
            return path.read_text(encoding="utf-8", errors="ignore")[:20000], []
    except Exception as e:
        logger.warning(f"light parse failed for {path}: {e}")
    return "", []


class DoclingService:
    @staticmethod
    def check_health() -> Dict[str, Any]:
        try:
            c = _get_converter()
            return {"ready": True, "version": DOCLING_VERSION, "models_dir": str(MODELS_DIR)}
        except Exception as e:
            return {"ready": False, "error": str(e), "version": DOCLING_VERSION}

    @staticmethod
    def convert_file(local_path: Path, category: str = "EXTRACT_CREATE") -> Dict[str, Any]:
        """
        Returns dict: {markdown, tables, raw_json, page_count, processing_time_ms, fallback_used}
        Offline-safe, low-RAM tuned. Preprocesses JPEG/PNG for better OCR.
        """
        start = time.time()
        ext = local_path.suffix.lower()
        fallback_used = None
        preprocessed_tmp: Optional[Path] = None
        src_path = local_path

        # Preprocess images before OCR (upscale + contrast) for WhatsApp low-quality
        if ext in (".jpg", ".jpeg", ".png"):
            try:
                pp = _preprocess_image_for_ocr(local_path)
                if pp != local_path:
                    src_path = pp
                    preprocessed_tmp = pp
                    fallback_used = None  # will set after if needed
            except Exception:
                src_path = local_path

        # JSON/CSV/XLSX light path (still offline, fast)
        if ext in (".json", ".csv", ".xlsx", ".xls", ".txt", ".xml"):
            md, tables = _json_like_to_markdown(local_path)
            if md:
                return {
                    "markdown": md,
                    "tables": tables,
                    "raw_json": json.dumps({"light_parse": True, "ext": ext}),
                    "page_count": 1,
                    "processing_time_ms": int((time.time() - start) * 1000),
                    "fallback_used": "light_parse",
                    "version": DOCLING_VERSION,
                }

        # For PDFs: try PyMuPDF fast text first; if sufficient, skip heavy OCR for speed (still docling canonical)
        # But for invoices with tables, we still need docling table structure. So we only short-circuit if table not needed.
        if ext == ".pdf" and category == "REFERENCE":
            txt = _try_pymupdf_text(local_path)
            if txt:
                return {
                    "markdown": txt[:30000],
                    "tables": [],
                    "raw_json": json.dumps({"pymupdf_fallback": True}),
                    "page_count": txt.count("\n") // 40 + 1,
                    "processing_time_ms": int((time.time() - start) * 1000),
                    "fallback_used": "pymupdf_reference",
                    "version": DOCLING_VERSION,
                }

        # Main Docling path
        try:
            converter = _get_converter()
            result = converter.convert(str(src_path))
            doc = result.document

            # Export
            try:
                md = doc.export_to_markdown()
            except Exception:
                md = doc.export_to_text() if hasattr(doc, "export_to_text") else ""
            try:
                raw = json.dumps(doc.export_to_dict(), ensure_ascii=False, default=str)[:800000]  # cap
            except Exception:
                raw = json.dumps({"export_failed": True})

            tables = []
            try:
                for t in getattr(doc, "tables", []) or []:
                    try:
                        # New docling requires doc arg (fixes deprecation)
                        try:
                            df = t.export_to_dataframe(doc)  # type: ignore[arg-type]
                        except TypeError:
                            df = t.export_to_dataframe()  # type: ignore
                        if df is not None:
                            tables.append({"headers": list(df.columns.astype(str)), "rows": df.head(30).values.tolist()})
                        else:
                            tables.append({"markdown": str(t)[:4000]})
                    except Exception:
                        continue
                if not tables and "|" in md:
                    tables = DoclingService._extract_markdown_tables(md)
            except Exception:
                pass

            page_count = getattr(doc, "num_pages", lambda: 1)() if hasattr(doc, "num_pages") else len(getattr(doc, "pages", {1:1}))
            if isinstance(page_count, dict):
                page_count = len(page_count)

            # Log first 600 chars for debugging garbled OCR like OICE
            if len(md) < 100:
                logger.warning(f"Docling markdown suspiciously short ({len(md)} chars) for {local_path.name}")
            return {
                "markdown": md[:50000],
                "tables": tables[:5],
                "raw_json": raw,
                "page_count": int(page_count) if isinstance(page_count, int) else 1,
                "processing_time_ms": int((time.time() - start) * 1000),
                "fallback_used": "preprocessed" if preprocessed_tmp else None,
                "version": DOCLING_VERSION,
            }
        except Exception as e:
            msg = str(e)
            is_model_missing = "craft_mlt_25k.pth" in msg or "Missing" in msg or "downloads disabled" in msg
            logger.exception(f"Docling convert failed for {local_path}: {e} (model_missing={is_model_missing})")
            fallback_used = f"docling_error:{e}"
            # For PDFs where text exists, PyMuPDF saves the day even offline
            if ext == ".pdf":
                txt = _try_pymupdf_text(src_path if src_path.exists() else local_path)
                if txt:
                    return {
                        "markdown": txt[:30000],
                        "tables": DoclingService._extract_markdown_tables(txt),
                        "raw_json": json.dumps({"pymupdf_after_error": True, "error": str(e)}),
                        "page_count": 1,
                        "processing_time_ms": int((time.time() - start) * 1000),
                        "fallback_used": fallback_used + "|pymupdf",
                        "version": DOCLING_VERSION,
                    }
            # For images where EasyOCR models missing, try lightweight OCRs directly (offline, low storage)
            if ext in (".jpg", ".jpeg", ".png"):
                # src_path is already preprocessed PNG
                for fallback_fn, label in [(_try_rapidocr_image, "rapidocr"), (_try_tesseract_image, "tesseract")]:
                    try:
                        txt2 = fallback_fn(src_path if src_path.exists() else local_path)
                        if txt2 and len(txt2.strip()) > 30:
                            return {
                                "markdown": txt2[:30000],
                                "tables": DoclingService._extract_markdown_tables(txt2),
                                "raw_json": json.dumps({f"{label}_direct_fallback": True, "error": str(e)}),
                                "page_count": 1,
                                "processing_time_ms": int((time.time() - start) * 1000),
                                "fallback_used": fallback_used + f"|{label}_direct",
                                "version": DOCLING_VERSION,
                            }
                    except Exception as fe:
                        logger.debug(f"{label} fallback exception: {fe}")
                if is_model_missing:
                    # Clear message for admin to prime models once online — after that offline works
                    raise RuntimeError(
                        f"OCR models not yet cached (missing craft_mlt_25k.pth). "
                        f"Run once ONLINE: python scripts/download_docling_models.py "
                        f"or set DOCLING_MODELS_DIR and allow one internet run to cache. "
                        f"Original: {e}"
                    )
            raise RuntimeError(f"Document conversion failed: {e}")
        finally:
            # Cleanup preprocessed temp PNG
            if preprocessed_tmp and preprocessed_tmp.exists():
                try:
                    preprocessed_tmp.unlink(missing_ok=True)
                except:
                    pass

    @staticmethod
    def _extract_markdown_tables(md: str) -> List[Dict]:
        tables = []
        lines = md.splitlines()
        cur = []
        for ln in lines:
            if ln.strip().startswith("|") and "|" in ln:
                cur.append(ln)
            else:
                if len(cur) >= 2:
                    # parse header
                    headers = [h.strip() for h in cur[0].strip().strip("|").split("|")]
                    rows = []
                    for r in cur[2:]:  # skip separator
                        if r.strip().startswith("|"):
                            rows.append([c.strip() for c in r.strip().strip("|").split("|")])
                    if headers and rows:
                        tables.append({"headers": headers, "rows": rows[:30]})
                cur = []
        if len(cur) >= 2:
            headers = [h.strip() for h in cur[0].strip().strip("|").split("|")]
            rows = []
            for r in cur[2:]:
                if r.strip().startswith("|"):
                    rows.append([c.strip() for c in r.strip().strip("|").split("|")])
            if headers and rows:
                tables.append({"headers": headers, "rows": rows[:30]})
        return tables[:3]

    @staticmethod
    def save_upload_to_vault(upload_bytes: bytes, file_name: str, company_id: str) -> Path:
        VAULT_DIR.mkdir(parents=True, exist_ok=True)
        company_dir = VAULT_DIR / str(company_id)
        company_dir.mkdir(parents=True, exist_ok=True)
        # sanitize
        safe = "".join(c for c in file_name if c.isalnum() or c in "._- ")[:120]
        tmp = company_dir / f"{int(time.time()*1000)}_{safe}"
        tmp.write_bytes(upload_bytes)
        return tmp
