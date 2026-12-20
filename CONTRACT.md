# VoiceBeat - Frozen API Contract

**Single source of truth. Do not rename keys, reorder them, wrap responses, or emit null.**

Backend base URL: `http://localhost:8000`

---

## Visit object

Every endpoint that returns a visit returns **exactly these keys, in this order**:

```json
{
  "id": "visit_01",
  "transcript": "Sharma ji ki dukaan pe gaya, unhone 20 cartons maange...",
  "shop_name": "Sharma General Store",
  "products_discussed": ["20 cartons classic SKU", "New trade scheme"],
  "order_summary": "20 cartons requested",
  "promises": ["Payment by Friday"],
  "next_steps": ["Confirm dispatch", "Send scheme PDF"],
  "follow_up_date": "2026-12-25",
  "is_due_today": false,
  "whatsapp_draft": "Namaste Sharma ji, confirming your 20-carton order and scheme details..."
}
```

| Field | Type | Rule |
| --- | --- | --- |
| `id` | str | `visit_NN`, auto-incrementing, zero-padded |
| `transcript` | str | `""` never null |
| `shop_name` | str | `""` never null |
| `products_discussed` | list[str] | `[]` never null |
| `order_summary` | str | `""` never null |
| `promises` | list[str] | `[]` never null |
| `next_steps` | list[str] | `[]` never null |
| `follow_up_date` | str | always `YYYY-MM-DD`. Default: today + 2 days. Never `""`, never null |
| `is_due_today` | bool | computed at response time as `follow_up_date <= today` in Asia/Kolkata |
| `whatsapp_draft` | str | `""` never null |

No extra keys. No nesting. No `{"data": ...}` wrapper.

---

## Endpoints

| Method | Path | Request | Response |
| --- | --- | --- | --- |
| `POST` | `/api/visits/process` | multipart field `file`, **or** JSON `{"transcript": "..."}` | one Visit object, HTTP 200 |
| `GET` | `/api/visits` | - | bare array of Visits, **newest first** |
| `GET` | `/api/visits/due-today` | - | bare array of Visits where `is_due_today` is true |
| `GET` | `/api/samples` | - | 2 items, shape below |
| `GET` | `/api/health` | - | `{"status":"ok","stt":"mock"\|"live","llm":"mock"\|"live"}` |

`POST /api/visits/process` also appends the visit to the in-memory store.
If neither `file` nor `transcript` is present it returns HTTP 400 in the error shape.

### Sample object (`GET /api/samples`)

Not a Visit. Powers the one-click "Use Sample" demo button; the frontend POSTs the
chosen `transcript` to `/api/visits/process`.

```json
[
  { "id": "sample_01", "label": "Sharma General Store - good visit", "transcript": "..." },
  { "id": "sample_02", "label": "Verma Kirana Store - follow-up due",  "transcript": "..." }
]
```

---

## Error shape

Every 4xx and 5xx, no exceptions:

```json
{ "error": { "code": "BAD_REQUEST", "message": "Provide an audio file or a transcript." } }
```

Codes: `BAD_REQUEST` (400), `NOT_FOUND` (404), `VALIDATION_ERROR` (422), `INTERNAL_ERROR` (500).

---

## Offline guarantee

`python -m uvicorn main:app` with **zero environment variables** serves valid Visit
objects. STT and extraction both fall back to deterministic mock paths. Set
`SARVAM_API_KEY` or `OPENAI_API_KEY` to go live; check `/api/health` for which mode is active.
