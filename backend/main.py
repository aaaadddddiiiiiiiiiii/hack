"""VoiceBeat - FastAPI app, CORS, in-memory store, frozen API contract.

Run:  python -m uvicorn main:app --reload --port 8000
Zero environment variables required.
"""

from __future__ import annotations

import json
from datetime import timedelta
from pathlib import Path
from typing import Any, Dict, List

from fastapi import FastAPI, HTTPException, Request
from fastapi.concurrency import run_in_threadpool
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pydantic import BaseModel, Field, field_validator
from starlette.exceptions import HTTPException as StarletteHTTPException

from extractor import (
    TranscriptionError,
    extract,
    is_iso_date,
    llm_mode,
    stt_mode,
    today_ist,
    transcribe,
)

app = FastAPI(title="VoiceBeat API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

SAMPLES_DIR = Path(__file__).parent / "sample_visits"


# ==========================================================================
# Frozen contract model - key ORDER here is the key order in every response
# ==========================================================================
class Visit(BaseModel):
    id: str
    transcript: str = ""
    shop_name: str = ""
    products_discussed: List[str] = Field(default_factory=list)
    order_summary: str = ""
    promises: List[str] = Field(default_factory=list)
    next_steps: List[str] = Field(default_factory=list)
    follow_up_date: str = ""
    is_due_today: bool = False
    whatsapp_draft: str = ""

    @field_validator("transcript", "shop_name", "order_summary", "whatsapp_draft", mode="before")
    @classmethod
    def _no_null_str(cls, v: Any) -> str:
        return "" if v is None else str(v)

    @field_validator("products_discussed", "promises", "next_steps", mode="before")
    @classmethod
    def _no_null_list(cls, v: Any) -> List[str]:
        if v is None:
            return []
        return [str(x) for x in v]

    @field_validator("follow_up_date", mode="before")
    @classmethod
    def _valid_date(cls, v: Any) -> str:
        if is_iso_date(v):
            return v
        return (today_ist() + timedelta(days=2)).isoformat()


class Sample(BaseModel):
    id: str
    label: str
    transcript: str


# ==========================================================================
# In-memory store
# ==========================================================================
VISITS: List[Visit] = []
SAMPLES: List[Sample] = []


def stamp(visit: Visit) -> Visit:
    """Compute is_due_today at RESPONSE time: follow_up_date <= today (IST)."""
    visit.is_due_today = visit.follow_up_date <= today_ist().isoformat()
    return visit


def next_id() -> str:
    return f"visit_{len(VISITS) + 1:02d}"


@app.on_event("startup")
def load_samples() -> None:
    VISITS.clear()
    SAMPLES.clear()

    for path in sorted(SAMPLES_DIR.glob("*.json")):
        data: Dict[str, Any] = json.loads(path.read_text(encoding="utf-8"))
        VISITS.append(Visit(**data))

    for i, visit in enumerate(VISITS[:2], start=1):
        kind = "follow-up due" if visit.follow_up_date <= today_ist().isoformat() else "good visit"
        SAMPLES.append(
            Sample(
                id=f"sample_{i:02d}",
                label=f"{visit.shop_name} - {kind}",
                transcript=visit.transcript,
            )
        )


# ==========================================================================
# Global error shape - every 4xx/5xx
# ==========================================================================
def error_response(status: int, code: str, message: str) -> JSONResponse:
    return JSONResponse(
        status_code=status,
        content={"error": {"code": code, "message": message}},
    )


# Starlette's class, not FastAPI's subclass: the framework raises it directly for
# unknown paths, wrong methods and malformed multipart bodies.
@app.exception_handler(StarletteHTTPException)
async def http_error(_: Request, exc: StarletteHTTPException) -> JSONResponse:
    codes = {400: "BAD_REQUEST", 404: "NOT_FOUND", 405: "METHOD_NOT_ALLOWED", 415: "UNSUPPORTED_MEDIA_TYPE"}
    return error_response(exc.status_code, codes.get(exc.status_code, "ERROR"), str(exc.detail))


@app.exception_handler(TranscriptionError)
async def transcription_error(_: Request, exc: TranscriptionError) -> JSONResponse:
    return error_response(500, "INTERNAL_ERROR", str(exc))


@app.exception_handler(RequestValidationError)
async def validation_error(_: Request, exc: RequestValidationError) -> JSONResponse:
    return error_response(422, "VALIDATION_ERROR", str(exc.errors()[:1]))


@app.exception_handler(Exception)
async def unhandled_error(_: Request, exc: Exception) -> JSONResponse:
    return error_response(500, "INTERNAL_ERROR", f"{type(exc).__name__}: {exc}")


# ==========================================================================
# Endpoints
# ==========================================================================
@app.post("/api/visits/process", response_model=Visit)
async def process_visit(request: Request) -> Visit:
    """Accepts multipart field `file`, or JSON {"transcript": "..."}."""
    content_type = (request.headers.get("content-type") or "").lower()
    transcript = ""

    if "multipart/form-data" in content_type:
        form = await request.form()
        upload = form.get("file")
        if upload is not None and hasattr(upload, "read"):
            audio = await upload.read()
            if not audio:
                raise HTTPException(status_code=400, detail="The audio file is empty.")
            # Provider calls block, so keep them off the event loop.
            transcript = await run_in_threadpool(transcribe, audio, upload.filename or "note.webm")
            if not transcript:
                raise HTTPException(status_code=400, detail="No speech detected in the audio.")
        elif isinstance(form.get("transcript"), str):
            transcript = str(form.get("transcript")).strip()
    else:
        try:
            body = await request.json()
        except Exception:
            body = None
        if isinstance(body, dict) and isinstance(body.get("transcript"), str):
            transcript = body["transcript"].strip()

    if not transcript:
        raise HTTPException(status_code=400, detail="Provide an audio file or a transcript.")

    fields = await run_in_threadpool(extract, transcript)
    visit = Visit(id=next_id(), transcript=transcript, **fields)
    stamp(visit)
    VISITS.append(visit)
    return visit


# NOTE: declared before any /api/visits/{visit_id} route so the literal path wins.
@app.get("/api/visits/due-today", response_model=List[Visit])
def visits_due_today() -> List[Visit]:
    return [v for v in (stamp(x) for x in reversed(VISITS)) if v.is_due_today]


@app.get("/api/visits", response_model=List[Visit])
def list_visits() -> List[Visit]:
    return [stamp(v) for v in reversed(VISITS)]


@app.get("/api/samples", response_model=List[Sample])
def list_samples() -> List[Sample]:
    return SAMPLES


@app.get("/api/health")
def health() -> Dict[str, str]:
    return {"status": "ok", "stt": stt_mode(), "llm": llm_mode()}
