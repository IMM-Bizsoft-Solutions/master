"""Vercel serverless entry point for the FastAPI backend.

Vercel's Python runtime serves the ASGI object named `app`. All `/api/*`
requests are routed here by vercel.json. The backend package lives in
../backend, so we add it to sys.path before importing the app.
"""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "backend"))

from app.main import app  # noqa: E402,F401
