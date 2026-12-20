import { CalendarDays, Check, TriangleAlert } from 'lucide-react'
import { formatDate, formatINR } from '../format'
import SentimentBadge from './SentimentBadge'
import WhatsAppDraft from './WhatsAppDraft'

export default function ReportCard({ visit, draft, onDraftChange, done, onDoneChange }) {
  if (!visit) {
    return (
      <section className="card p-6 text-center text-slate-500">
        Record a note or choose a visit to see its report here.
      </section>
    )
  }

  const { order_items, payment_amount, payment_due_date } = visit.promised

  const toggleStep = (index) =>
    onDoneChange(done.includes(index) ? done.filter((i) => i !== index) : [...done, index])

  return (
    <article aria-label={`Visit report: ${visit.client_name}`} className="card overflow-hidden">
      <header className="flex items-start justify-between gap-3 px-5 pb-4 pt-5 sm:px-6">
        <div className="min-w-0">
          <h2 className="text-2xl font-semibold leading-tight tracking-tight">{visit.client_name}</h2>
          <p className="mt-0.5 text-[15px] text-slate-500">
            {visit.timestamp ? `Visited at ${visit.timestamp}` : 'Visit time not recorded'}
          </p>
        </div>
        <div className="shrink-0 pt-1">
          <SentimentBadge sentiment={visit.sentiment} />
        </div>
      </header>

      {visit.risk_alert && (
        <div className="flex gap-2.5 bg-rose-700 px-5 py-3 text-white sm:px-6">
          <TriangleAlert size={18} className="mt-0.5 shrink-0" />
          <p className="leading-snug">
            <span className="sr-only">Risk alert: </span>
            {visit.risk_alert}
          </p>
        </div>
      )}

      <div className="space-y-6 px-5 py-5 sm:px-6">
        <p className="text-[17px] leading-snug text-slate-800">{visit.visit_summary}</p>

        {visit.discussed.length > 0 && (
          <section>
            <h3 className="section-title">What Was Discussed</h3>
            <ul className="mt-2 list-disc space-y-1 pl-5 leading-snug text-slate-700 marker:text-slate-400">
              {visit.discussed.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>
        )}

        <section>
          <h3 className="section-title">What Was Promised</h3>
          <dl className="mt-2 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-slate-200 bg-slate-200">
            <Promised label="Order" value={order_items} className="col-span-2" />
            <Promised
              label="Payment"
              value={payment_amount !== null ? formatINR(payment_amount) : null}
            />
            <Promised label="Due" value={payment_due_date ? formatDate(payment_due_date) : null} />
          </dl>
        </section>

        {visit.next_steps.length > 0 && (
          <section>
            <h3 className="section-title">Next Steps</h3>
            <ul className="mt-1 divide-y divide-slate-100">
              {visit.next_steps.map((step, index) => {
                const checked = done.includes(index)
                return (
                  <li key={index}>
                    <label className="flex min-h-11 cursor-pointer items-center gap-3 py-2">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleStep(index)}
                        className="peer sr-only"
                      />
                      <span
                        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded border transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-indigo-600 peer-focus-visible:ring-offset-2 ${
                          checked
                            ? 'border-indigo-700 bg-indigo-700 text-white'
                            : 'border-slate-400 bg-white'
                        }`}
                      >
                        {checked && <Check size={14} strokeWidth={3} />}
                      </span>
                      <span
                        className={`min-w-0 flex-1 leading-snug ${
                          checked ? 'text-slate-500 line-through' : 'text-slate-800'
                        }`}
                      >
                        {step.action}
                      </span>
                      {step.due_date && (
                        <span className="flex shrink-0 items-center gap-1.5 rounded-md bg-slate-100 px-2 py-0.5 text-sm text-slate-700">
                          <CalendarDays size={13} />
                          {formatDate(step.due_date)}
                        </span>
                      )}
                    </label>
                  </li>
                )
              })}
            </ul>
          </section>
        )}

        {visit.missing_info.length > 0 && (
          <section>
            <h3 className="section-title">Missing Info</h3>
            <ul className="mt-2 flex flex-wrap gap-2">
              {visit.missing_info.map((item) => (
                <li
                  key={item}
                  className="flex items-center gap-1.5 rounded-2xl bg-amber-100 px-3 py-1 text-sm font-medium leading-snug text-amber-900"
                >
                  <TriangleAlert size={14} className="shrink-0" />
                  {item}
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>

      <WhatsAppDraft draft={draft} onChange={onDraftChange} />
    </article>
  )
}

function Promised({ label, value, className = '' }) {
  return (
    <div className={`bg-white px-3.5 py-2.5 ${className}`}>
      <dt className="text-sm text-slate-500">{label}</dt>
      <dd
        className={
          value ? 'text-lg font-semibold leading-snug text-slate-900' : 'leading-snug text-slate-500'
        }
      >
        {value ?? 'Not mentioned'}
      </dd>
    </div>
  )
}
