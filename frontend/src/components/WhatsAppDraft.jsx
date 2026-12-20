import { useEffect, useState } from 'react'

/**
 * Editable WhatsApp follow-up message, with copy + open-in-WhatsApp.
 * Seeded from visit.whatsapp_draft; the rep can edit before sending.
 */
export default function WhatsAppDraft({ visit }) {
  const [text, setText] = useState(visit?.whatsapp_draft ?? '')
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    setText(visit?.whatsapp_draft ?? '')
    setCopied(false)
  }, [visit?.id, visit?.whatsapp_draft])

  if (!visit) return null

  async function copy() {
    await navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 1800)
  }

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <h2 className="text-lg font-semibold text-slate-900">WhatsApp follow-up</h2>
      <p className="mt-1 text-sm text-slate-500">Edit before sending.</p>

      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={5}
        className="mt-3 w-full resize-y rounded-lg border border-slate-200 p-3 text-sm text-slate-800 focus:border-slate-400 focus:outline-none"
      />

      <div className="mt-3 flex gap-2">
        <button
          type="button"
          onClick={copy}
          className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
        >
          {copied ? 'Copied' : 'Copy'}
        </button>
        <a
          href={`https://wa.me/?text=${encodeURIComponent(text)}`}
          target="_blank"
          rel="noreferrer"
          className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          Open in WhatsApp
        </a>
      </div>
    </div>
  )
}
