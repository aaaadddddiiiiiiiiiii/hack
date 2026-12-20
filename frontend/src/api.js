/**
 * Every backend call lives here. Nothing else in the app talks to the network.
 * Shapes come from ../../CONTRACT.md — do not rename keys.
 */

const BASE = import.meta.env.VITE_API_BASE || 'http://localhost:8000'

async function request(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, options)
  if (!res.ok) {
    const detail = await res.text().catch(() => '')
    throw new Error(`${res.status} ${res.statusText}${detail ? ` — ${detail}` : ''}`)
  }
  return res.json()
}

/** Normalizes a Visit so arrays are never null — keeps .map() safe. */
export function normalizeVisit(v) {
  return {
    id: v.id ?? '',
    transcript: v.transcript ?? '',
    shop_name: v.shop_name ?? 'Unknown Shop',
    products_discussed: v.products_discussed ?? [],
    order_summary: v.order_summary ?? '',
    promises: v.promises ?? [],
    next_steps: v.next_steps ?? [],
    follow_up_date: v.follow_up_date ?? null,
    is_due_today: Boolean(v.is_due_today),
    whatsapp_draft: v.whatsapp_draft ?? '',
  }
}

/** POST /api/visits/process — multipart audio blob. */
export async function processAudio(blob, filename = 'note.webm') {
  const form = new FormData()
  form.append('file', blob, filename)
  const data = await request('/api/visits/process', { method: 'POST', body: form })
  return normalizeVisit(data)
}

/** POST /api/visits/process — plain transcript, no audio. */
export async function processTranscript(transcript) {
  const data = await request('/api/visits/process', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ transcript }),
  })
  return normalizeVisit(data)
}

/** GET /api/visits */
export async function getVisits() {
  const data = await request('/api/visits')
  return data.map(normalizeVisit)
}

/** GET /api/visits/due-today */
export async function getDueToday() {
  const data = await request('/api/visits/due-today')
  return data.map(normalizeVisit)
}

/** GET /api/samples — seeded demo visits for the "Use Sample" button. */
export async function getSamples() {
  const data = await request('/api/samples')
  return data.map(normalizeVisit)
}
