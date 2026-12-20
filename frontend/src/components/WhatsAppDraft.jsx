import { useEffect, useRef, useState } from 'react'
import { Check, Copy, Send } from 'lucide-react'

export default function WhatsAppDraft({ draft, onChange }) {
  const [copyState, setCopyState] = useState('idle')
  const textRef = useRef(null)

  // Grow the bubble with the message, the way a chat does.
  useEffect(() => {
    const el = textRef.current
    const fit = () => {
      el.style.height = 'auto'
      el.style.height = `${el.scrollHeight}px`
    }
    fit()
    document.fonts.ready.then(fit)
    window.addEventListener('resize', fit)
    return () => window.removeEventListener('resize', fit)
  }, [draft])

  useEffect(() => {
    if (copyState === 'idle') return
    const timer = setTimeout(() => setCopyState('idle'), 2000)
    return () => clearTimeout(timer)
  }, [copyState])

  async function copy() {
    try {
      await navigator.clipboard.writeText(draft)
      setCopyState('copied')
    } catch {
      textRef.current.select()
      setCopyState('failed')
    }
  }

  const empty = !draft.trim()

  return (
    <section className="border-t border-slate-200 bg-[#efeae2] px-5 py-5 sm:px-6">
      <label htmlFor="whatsapp-draft" className="section-title">
        WhatsApp Follow-Up Draft
      </label>
      <div className="mt-2.5 rounded-xl rounded-tr-none bg-[#d9fdd3] shadow-card">
        <textarea
          id="whatsapp-draft"
          ref={textRef}
          value={draft}
          onChange={(e) => onChange(e.target.value)}
          rows={3}
          placeholder="Write a follow-up message"
          className="block w-full resize-none overflow-hidden rounded-xl rounded-tr-none bg-transparent px-3.5 py-3 leading-snug text-slate-900 placeholder:text-slate-500"
        />
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        <a
          href={empty ? undefined : `https://wa.me/?text=${encodeURIComponent(draft)}`}
          target="_blank"
          rel="noreferrer"
          aria-disabled={empty}
          className={`btn flex-1 whitespace-nowrap bg-emerald-700 text-white hover:bg-emerald-800 ${
            empty ? 'pointer-events-none opacity-50' : ''
          }`}
        >
          <Send size={16} />
          Send on WhatsApp
        </a>
        <button type="button" onClick={copy} disabled={empty} className="btn-quiet flex-1 whitespace-nowrap sm:flex-none">
          {copyState === 'copied' ? <Check size={16} /> : <Copy size={16} />}
          <span aria-live="polite">
            {{ idle: 'Copy Message', copied: 'Copied!', failed: 'Press Ctrl/⌘ C' }[copyState]}
          </span>
        </button>
      </div>
    </section>
  )
}
