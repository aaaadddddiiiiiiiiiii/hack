"""VoiceBeat backend — FastAPI app, CORS, and the three contract endpoints.

The Visit model below IS the contract. See ../CONTRACT.md.
Never rename a field.
"""

from __future__ import annotations

import json
from datetime import date
from pathlib import Path
from typing import List, Optional

from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from extractor import extract_report, transcribe_audio

app = FastAPI(title="VoiceBeat API", version="1.0.0")

# Wide open on purpose — hackathon, localhost only.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

SAMPLES_DIR = Path(__file__).parent / "sample_visits"


# --------------------------------------------------------------------------
# Contract model — matches CONTRACT.md exactly
# --------------------------------------------------------------------------
class Visit(BaseModel):
    id: str
    transcript: str
    shop_name: str = "Unknown Shop"
    products_discussed: List[str] = Field(default_factory=list)
    order_summary: str = ""
    promises: List[str] = Field(default_factory=list)
    next_steps: List[str] = Field(default_factory=list)
    follow_up_date: Optional[str] = None
    is_due_today: bool = False
    whatsapp_draft: str = ""


class TranscriptIn(BaseModel):
    transcript: str


# --------------------------------------------------------------------------
# Store — in-memory list, seeded from sample_visits/ at startup.
# Swap for SQLite later if there is time. There will not be time.
# --------------------------------------------------------------------------
VISITS: List[Visit] = []


def _stamp_due_today(visit: Visit) -> Visit:
    """Recompute is_due_today on every read so the dashboard is never stale."""
    visit.is_due_today = visit.follow_up_date == date.today().isoformat()
    return visit


def _next_id() -> str:
    return f"visit_{len(VISITS) + 1:02d}"


@app.on_event("startup")
def load_samples() -> None:
    """Seed the two Hinglish demo visits so the dashboard is never empty on stage."""
    VISITS.clear()
    today = date.today().isoformat()
    for path in sorted(SAMPLES_DIR.glob("*.json")):
        data = json.loads(path.read_text(encoding="utf-8"))
        visit = Visit(**data)
        # Demo safety: a sample whose follow-up date has gone stale rolls to today,
        # so "Promises Due Today" is never empty on stage.
        if visit.follow_up_date and visit.follow_up_date < today and data.get("is_due_today"):
            visit.follow_up_date = today
        VISITS.append(_stamp_due_today(visit))


# --------------------------------------------------------------------------
# Contract endpoints
# --------------------------------------------------------------------------
@app.post("/api/visits/process", response_model=Visit)
async def process_visit(
    file: UploadFile | None = File(default=None),
    payload: TranscriptIn | None = None,
) -> Visit:
    """Accepts either a multipart audio `file` or JSON `{"transcript": "..."}`."""
    if file is not None:
        transcript = await transcribe_audio(await file.read(), file.filename or "audio.webm")
    elif payload is not None and payload.transcript.strip():
        transcript = payload.transcript.strip()
    else:
        raise HTTPException(status_code=400, detail="Send an audio `file` or a `transcript`.")

    report = extract_report(transcript)
    visit = Visit(id=_next_id(), transcript=transcript, **report)
    _stamp_due_today(visit)
    VISITS.append(visit)
    return visit


@app.get("/api/visits", response_model=List[Visit])
def list_visits() -> List[Visit]:
    return [_stamp_due_today(v) for v in VISITS]


@app.get("/api/visits/due-today", response_model=List[Visit])
def visits_due_today() -> List[Visit]:
    return [v for v in (_stamp_due_today(x) for x in VISITS) if v.is_due_today]


# --------------------------------------------------------------------------
# Extras — not part of the contract, safe for the frontend to ignore
# --------------------------------------------------------------------------
@app.get("/api/health")
def health() -> dict:
    return {"status": "ok", "visits": len(VISITS), "today": date.today().isoformat()}


@app.get("/api/samples", response_model=List[Visit])
def samples() -> List[Visit]:
    """The seeded demo visits, for the frontend's 'Use Sample' button."""
    return [_stamp_due_today(v) for v in VISITS[:2]]
