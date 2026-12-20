const STYLES = {
  Positive: 'bg-emerald-50 text-emerald-800',
  Neutral: 'bg-slate-100 text-slate-700',
  'At-Risk': 'bg-rose-50 text-rose-700',
}

/** The current backend does not rate sentiment, so null is a real state. */
export default function SentimentBadge({ sentiment }) {
  if (!STYLES[sentiment]) return <span className="text-sm text-slate-500">Not rated</span>
  return (
    <span
      className={`inline-block whitespace-nowrap rounded-full px-2.5 py-0.5 text-sm font-medium ${STYLES[sentiment]}`}
    >
      {sentiment}
    </span>
  )
}
