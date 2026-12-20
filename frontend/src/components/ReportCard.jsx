/**
 * Renders one Visit Report. Shape: see CONTRACT.md.
 * Arrays are guaranteed non-null by normalizeVisit() in api.js.
 */
export default function ReportCard({ visit }) {
  if (!visit) return null

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">{visit.shop_name}</h2>
          <p className="text-xs text-slate-400">{visit.id}</p>
        </div>
        {visit.is_due_today && (
          <span className="rounded-full bg-red-50 px-3 py-1 text-xs font-medium text-red-700">
            Due today
          </span>
        )}
      </div>

      {visit.order_summary && (
        <p className="mt-3 rounded-lg bg-slate-50 px-3 py-2 text-sm font-medium text-slate-800">
          {visit.order_summary}
        </p>
      )}

      <Section title="Products discussed" items={visit.products_discussed} />
      <Section title="Promises" items={visit.promises} tone="amber" />
      <Section title="Next steps" items={visit.next_steps} />

      {visit.follow_up_date && (
        <p className="mt-4 text-sm text-slate-500">
          Follow up on <span className="font-medium text-slate-700">{visit.follow_up_date}</span>
        </p>
      )}

      <details className="mt-4">
        <summary className="cursor-pointer text-xs text-slate-400 hover:text-slate-600">
          Transcript
        </summary>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">{visit.transcript}</p>
      </details>
    </div>
  )
}

function Section({ title, items, tone }) {
  if (!items || items.length === 0) return null
  const dot = tone === 'amber' ? 'bg-amber-400' : 'bg-slate-300'

  return (
    <div className="mt-4">
      <p className="text-xs font-medium uppercase tracking-wide text-slate-400">{title}</p>
      <ul className="mt-1.5 space-y-1">
        {items.map((item, i) => (
          <li key={i} className="flex items-start gap-2 text-sm text-slate-700">
            <span className={`mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full ${dot}`} />
            {item}
          </li>
        ))}
      </ul>
    </div>
  )
}
