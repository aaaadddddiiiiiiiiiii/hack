"""STT wrapper + structured extraction, with a mock fallback that always works.

Dev B: the real work lives here. `transcribe_audio` and `extract_report` are the
two seams — swap in a provider without touching main.py.

With no API key set, both fall back to deterministic mock logic so the demo
never hard-fails on stage.
"""

from __future__ import annotations

import os
import re
from datetime import date, timedelta
from typing import Dict, List

from dotenv import load_dotenv

load_dotenv()

STT_PROVIDER = os.getenv("STT_PROVIDER", "mock").lower()
OPENAI_API_KEY = os.getenv("OPENAI_API_KEY", "")
SARVAM_API_KEY = os.getenv("SARVAM_API_KEY", "")

MOCK_TRANSCRIPT = (
    "Aaj Sharma ji ki dukaan pe gaya tha. Unhone 20 cartons classic SKU maange hain. "
    "Naye trade scheme ke baare mein bhi poocha. Payment Friday tak kar denge bola. "
    "Mujhe dispatch confirm karna hai aur scheme ka PDF bhejna hai."
)


# --------------------------------------------------------------------------
# Speech to text
# --------------------------------------------------------------------------
async def transcribe_audio(audio_bytes: bytes, filename: str) -> str:
    """Return a Hinglish transcript for the uploaded audio.

    TODO (Dev B): wire the real provider.
      - openai: client.audio.transcriptions.create(model="whisper-1", file=...)
      - sarvam: POST https://api.sarvam.ai/speech-to-text  (better on Hinglish)
    """
    if STT_PROVIDER == "openai" and OPENAI_API_KEY:
        raise NotImplementedError("Wire OpenAI Whisper here")
    if STT_PROVIDER == "sarvam" and SARVAM_API_KEY:
        raise NotImplementedError("Wire Sarvam STT here")

    # Mock fallback — no key, no network, still a valid demo.
    return MOCK_TRANSCRIPT


# --------------------------------------------------------------------------
# Structured extraction
# --------------------------------------------------------------------------
def extract_report(transcript: str) -> Dict:
    """Turn a Hinglish transcript into the contract fields (minus id/transcript).

    Returns a dict with exactly these keys:
      shop_name, products_discussed, order_summary, promises,
      next_steps, follow_up_date, is_due_today, whatsapp_draft

    TODO (Dev B): replace the rules below with one LLM call returning this JSON.
    Keep the mock path as the fallback when the call fails or no key is set.
    """
    if OPENAI_API_KEY and STT_PROVIDER != "mock":
        try:
            return _extract_with_llm(transcript)
        except Exception:
            pass  # fall through to rules — never break the demo

    return _extract_with_rules(transcript)


def _extract_with_llm(transcript: str) -> Dict:
    """TODO (Dev B): one chat completion, JSON mode, schema = CONTRACT.md."""
    raise NotImplementedError("Wire the LLM extraction call here")


def _extract_with_rules(transcript: str) -> Dict:
    """Deterministic keyword extraction. Good enough to demo, never throws."""
    text = transcript.lower()

    shop_name = _guess_shop_name(transcript)
    products = _find_products(text)
    promises = _find_promises(text)
    next_steps = _find_next_steps(text)
    follow_up = _guess_follow_up_date(text)

    cartons = re.search(r"(\d+)\s*(carton|cartons|peti|boxes?)", text)
    order_summary = f"{cartons.group(1)} cartons requested" if cartons else ""

    return {
        "shop_name": shop_name,
        "products_discussed": products,
        "order_summary": order_summary,
        "promises": promises,
        "next_steps": next_steps,
        "follow_up_date": follow_up,
        "is_due_today": follow_up == date.today().isoformat(),
        "whatsapp_draft": _build_whatsapp_draft(shop_name, order_summary, promises),
    }


def _guess_shop_name(transcript: str) -> str:
    m = re.search(r"([A-Z][a-z]+)\s*ji", transcript)
    if m:
        return f"{m.group(1)} General Store"
    m = re.search(r"([A-Za-z]+)\s+(?:store|stores|dukaan|kirana|traders)", transcript, re.I)
    if m:
        return f"{m.group(1).title()} General Store"
    return "Unknown Shop"


def _find_products(text: str) -> List[str]:
    found: List[str] = []
    cartons = re.search(r"(\d+)\s*cartons?\s*([a-z ]{0,20})", text)
    if cartons:
        found.append(f"{cartons.group(1)} cartons {cartons.group(2).strip() or 'SKU'}".strip())
    if "scheme" in text:
        found.append("New trade scheme")
    if "sample" in text:
        found.append("Product samples")
    return found


def _find_promises(text: str) -> List[str]:
    promises: List[str] = []
    for day in ("monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"):
        if re.search(rf"payment.*{day}|{day}.*payment", text):
            promises.append(f"Payment by {day.title()}")
            break
    if "udhaar" in text or "credit" in text:
        promises.append("Credit terms to be confirmed")
    return promises


def _find_next_steps(text: str) -> List[str]:
    steps: List[str] = []
    if "dispatch" in text or "delivery" in text:
        steps.append("Confirm dispatch")
    if "pdf" in text or "scheme" in text:
        steps.append("Send scheme PDF")
    if "visit" in text or "dobara" in text:
        steps.append("Schedule follow-up visit")
    return steps


def _guess_follow_up_date(text: str) -> str:
    """Default: 3 days out. 'kal'/'tomorrow' → +1. 'aaj'/'today' → today."""
    if "aaj" in text or "today" in text:
        return date.today().isoformat()
    if "kal" in text or "tomorrow" in text:
        return (date.today() + timedelta(days=1)).isoformat()
    return (date.today() + timedelta(days=3)).isoformat()


def _build_whatsapp_draft(shop_name: str, order_summary: str, promises: List[str]) -> str:
    owner = shop_name.replace(" General Store", " ji") if "General Store" in shop_name else "ji"
    parts = [f"Namaste {owner},"]
    if order_summary:
        parts.append(f"confirming your {order_summary.lower()}")
    if promises:
        parts.append(f"and noting: {promises[0].lower()}")
    parts.append("Scheme details bhej raha hoon. Dhanyawad!")
    return " ".join(parts)
