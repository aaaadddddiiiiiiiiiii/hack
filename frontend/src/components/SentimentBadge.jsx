const DOTS = {
  Positive: 'bg-success',
  Neutral: 'bg-muted',
  'At-Risk': 'bg-danger',
}

/** The current backend does not rate sentiment, so null is a real state. */
export default function SentimentBadge({ sentiment }) {
  if (!DOTS[sentiment]) return <span className="text-sm text-muted">Not rated</span>
  return (
    <span className="inline-flex items-center gap-2 whitespace-nowrap text-sm font-medium">
      <span className={`h-2 w-2 rounded-full ${DOTS[sentiment]}`} />
      {sentiment}
    </span>
  )
}
