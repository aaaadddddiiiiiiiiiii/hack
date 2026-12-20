# VoiceBeat — Shared API Contract

**Single source of truth. Do not rename keys. Do not change shapes.**
Backend (Dev B) returns exactly this. Frontend (Dev A) reads exactly this.

Backend base URL: `http://localhost:8000`

---

## Endpoints

| Method | Path | Body | Returns |
| --- | --- | --- | --- |
| `POST` | `/api/visits/process` | multipart `file` (audio) **OR** JSON `{ "transcript": "..." }` | one Visit Report |
| `GET` | `/api/visits` | — | array of Visit Reports |
| `GET` | `/api/visits/due-today` | — | array of Visit Reports where `is_due_today` is `true` |

Extras (non-contract, safe to ignore): `GET /api/health`, `GET /api/samples`.

---

## Visit Report JSON

Every endpoint that returns a visit returns **this exact shape**:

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

### Field rules

| Field | Type | Notes |
| --- | --- | --- |
| `id` | string | `visit_01`, `visit_02`, … — never null |
| `transcript` | string | Hinglish, as spoken |
| `shop_name` | string | `"Unknown Shop"` if not extractable |
| `products_discussed` | string[] | `[]` if none, never null |
| `order_summary` | string | `""` if no order |
| `promises` | string[] | `[]` if none, never null |
| `next_steps` | string[] | `[]` if none, never null |
| `follow_up_date` | string \| null | `YYYY-MM-DD` only |
| `is_due_today` | boolean | computed server-side on every read |
| `whatsapp_draft` | string | ready-to-send Hinglish message |

**Arrays are never `null`.** Empty means `[]`. This keeps `.map()` safe on the frontend.

---

## Mock fallback

If no STT/LLM API key is set, the backend still returns a valid Visit Report from
canned extraction logic. The demo never hard-fails on a missing key.
