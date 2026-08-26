"""
Prime Docling for OFFLINE AI Mode (run once ONLINE).

Works with any `pip install docling` version (no pin). Downloads
layout + TableFormer FAST + OCR (~270-380MB <1GB). After this no internet needed.

Usage:
  (venv) pip install docling pymupdf pillow rapidocr-onnxruntime
  (venv) python backend/scripts/download_docling_models.py
  # optional custom cache:
  DOCLING_MODELS_DIR=D:/models python backend/scripts/download_docling_models.py
  # verify:
  (venv) python -c "from app.services.docling_service import DoclingService; print(DoclingService.check_health())"
"""
import os
import sys
from pathlib import Path

def _clear_offline_flags():
    os.environ.pop("DOCLING_DOWNLOAD_DISABLED", None)
    os.environ.pop("DOCLING_ARTIFACTS_PATH", None)
    os.environ["HF_HUB_OFFLINE"] = "0"
    # Windows without MSVC cl.exe hits inductor compile error — disable torch compile for priming
    os.environ["TORCHDYNAMO_DISABLE"] = "1"
    os.environ["TORCHINDUCTOR_DISABLE"] = "1"
    try:
        import torch
        torch._dynamo.config.suppress_errors = True
        torch._dynamo.config.disable = True  # type: ignore
    except Exception:
        pass
    print("Downloading ~270-380MB (once, <1GB) — keep terminal open...")

def prime():
    _clear_offline_flags()
    try:
        import docling
        print(f"Docling {docling.__version__} found")
    except Exception as e:
        print(f"Docling import failed: {e}")
        print("Run: pip install docling pymupdf pillow rapidocr-onnxruntime")
        sys.exit(1)

    # Probe available pipeline classes (version-agnostic)
    pipeline_info = {}
    try:
        from docling.datamodel import pipeline_options as po
        for name in ["PdfPipelineOptions","TableStructureOptions","TableFormerMode","EasyOcrOptions","RapidOcrOptions","ImagePipelineOptions","OcrOptions"]:
            pipeline_info[name] = hasattr(po, name)
        print("Pipeline caps:", pipeline_info)
    except Exception as e:
        print(f"Could not probe pipeline_options: {e}")

    import tempfile
    # try both import names for pymupdf
    try:
        import fitz
    except ImportError:
        import pymupdf as fitz

    from PIL import Image

    pdf_file = tempfile.NamedTemporaryFile(delete=False, suffix=".pdf")
    pdf_path = pdf_file.name; pdf_file.close()
    doc = fitz.open()
    page = doc.new_page()
    page.insert_text((72, 72), "Hello Docling prime PDF")
    page.insert_text((72, 100), "Item HSN Qty Amount")
    page.insert_text((72, 120), "Test 7306 10 100.00")
    doc.save(pdf_path)
    doc.close()

    img_file = tempfile.NamedTemporaryFile(delete=False, suffix=".png")
    img_path = img_file.name; img_file.close()
    Image.new("RGB", (800, 600), "white").save(img_path)

    custom_dir = os.getenv("DOCLING_MODELS_DIR")
    if custom_dir:
        Path(custom_dir).mkdir(parents=True, exist_ok=True)
        print(f"Custom cache: {custom_dir}")

    ok = 0
    # Try simplest: default DocumentConverter (no options) — works on every docling version
    try:
        print("\n--- Priming default DocumentConverter (PDF + IMAGE auto) ---")
        from docling.document_converter import DocumentConverter
        conv = DocumentConverter()
        for label, path in [("PDF dummy", pdf_path), ("IMAGE dummy", img_path)]:
            try:
                res = conv.convert(path)
                md = res.document.export_to_markdown()
                print(f"  OK {label}: {len(md)} chars")
                ok += 1
            except Exception as e:
                print(f"  FAIL {label}: {e}")
                import traceback; traceback.print_exc(limit=2)
    except Exception as e:
        print(f"Default converter failed: {e}")
        import traceback; traceback.print_exc(limit=3)

    # If default primed at least one, we are done. Otherwise try explicit options if available
    if ok < 2:
        print("\n--- Trying explicit pipeline options (fallback) ---")
        try:
            from docling.document_converter import DocumentConverter, PdfFormatOption
            from docling.datamodel.base_models import InputFormat
            from docling.datamodel.pipeline_options import PdfPipelineOptions, TableStructureOptions, TableFormerMode
            # Try RapidOCR first (smaller)
            for ocr_label in ["RapidOCR", "EasyOCR"]:
                ocr_opts = None
                try:
                    if ocr_label == "RapidOCR":
                        from docling.datamodel.pipeline_options import RapidOcrOptions
                        ocr_opts = RapidOcrOptions(lang=["en"], backend="onnxruntime")
                    else:
                        from docling.datamodel.pipeline_options import EasyOcrOptions
                        ocr_opts = EasyOcrOptions(lang=["en","hi"], download_enabled=True)
                except Exception as e:
                    print(f"  SKIP {ocr_label}: {e}")
                    continue
                try:
                    pdf_opts = PdfPipelineOptions(
                        do_ocr=True, do_table_structure=True, ocr_options=ocr_opts,
                        table_structure_options=TableStructureOptions(mode=TableFormerMode.FAST),
                    )
                    if custom_dir and Path(custom_dir).exists():
                        try: pdf_opts.artifacts_path = custom_dir
                        except: pass
                    conv = DocumentConverter(format_options={InputFormat.PDF: PdfFormatOption(pipeline_options=pdf_opts)})
                    res = conv.convert(pdf_path)
                    print(f"  OK PDF/{ocr_label}: {len(res.document.export_to_markdown())} chars")
                    ok += 1
                except Exception as e:
                    print(f"  FAIL PDF/{ocr_label}: {e}")
        except Exception as e:
            print(f"Explicit fallback failed: {e}")

    Path(pdf_path).unlink(missing_ok=True)
    Path(img_path).unlink(missing_ok=True)

    print("\n" + "="*60)
    if ok >= 1:
        print(f"SUCCESS: {ok} primed. Offline ready <1GB.")
        print("Verify: python -c \"from app.services.docling_service import DoclingService; print(DoclingService.check_health())\"")
        print("Restart backend: uvicorn app.main:app --reload  (or python -m uvicorn ...)")
    else:
        print(f"FAILED: {ok} primed. Check internet / firewall / pip versions.")
        print("Try: pip install --upgrade docling pymupdf rapidocr-onnxruntime pillow")
        print("Then re-run this script with HF_HUB_OFFLINE=0")
    print("Caches: ~/.cache/huggingface , ~/.cache/docling , ~/.EasyOCR (EasyOCR)")
    sys.exit(0 if ok>=1 else 1)

if __name__ == "__main__":
    prime()
