import { useEffect, useRef, useState } from 'react'
import { Check, TriangleAlert, X } from 'lucide-react'
import { formatDate, formatINR } from '../format'

/** Pops up when a voice note has been turned into a report. */
export default function ReportPopup({ visit, onClose, onView }) {
  const dialogRef = useRef(null)
  const afterCloseRef = useRef(onClose)
  const [closing, setClosing] = useState(false)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog.open) dialog.showModal()
  }, [])

  // Play the exit animation first, then unmount.
  function close(after = onClose) {
    afterCloseRef.current = after
    setClosing(true)
  }

  function finish(event) {
    if (!closing || event.target !== dialogRef.current) return
    dialogRef.current.close()
    afterCloseRef.current()
  }

  const { order_items, payment_amount, payment_due_date } = visit.promised
  const facts = [
    ['Order', order_items],
    ['Payment', payment_amount !== null ? formatINR(payment_amount) : null],
    ['Due', payment_due_date ? formatDate(payment_due_date) : null],
  ].filter(([, value]) => value)

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="popup-title"
      onCancel={(e) => {
        e.preventDefault()
        close()
      }}
      onClick={(e) => e.target === dialogRef.current && close()}
      onAnimationEnd={finish}
      className={`popup w-[calc(100%-2rem)] max-w-sm rounded-xl border border-line bg-white text-ink ${
        closing ? 'popup-closing' : ''
      }`}
    >
      <div className="relative p-6 text-center">
        <button
          type="button"
          onClick={() => close()}
          aria-label="Close"
          className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-lg text-muted transition-colors hover:bg-canvas hover:text-ink"
        >
          <X size={18} />
        </button>

        <span className="mx-auto flex h-14 w-14 animate-pop items-center justify-center rounded-full bg-success text-white [animation-delay:120ms]">
          <Check size={28} strokeWidth={2.5} className="draw-check" />
        </span>
        <h2 id="popup-title" className="mt-4 text-lg font-semibold tracking-tight">
          Report ready
        </h2>
        <p className="mt-0.5 text-muted">{visit.client_name}</p>

        {facts.length > 0 && (
          <dl className="stagger mt-5 divide-y divide-line border-y border-line text-left">
            {facts.map(([label, value]) => (
              <div key={label} className="flex justify-between gap-4 py-2.5">
                <dt className="text-muted">{label}</dt>
                <dd className="text-right font-semibold">{value}</dd>
              </div>
            ))}
          </dl>
        )}

        {visit.risk_alert && (
          <p className="mt-4 flex gap-2 rounded-lg bg-danger/10 px-3 py-2.5 text-left text-sm">
            <TriangleAlert size={16} className="mt-0.5 shrink-0 animate-shake text-danger" />
            {visit.risk_alert}
          </p>
        )}

        <button
          type="button"
          autoFocus
          onClick={() => close(onView)}
          className="btn mt-5 w-full bg-accent text-white hover:bg-accent-dark"
        >
          View Report
        </button>
      </div>
    </dialog>
  )
}
