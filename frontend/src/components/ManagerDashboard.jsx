/**
 * All visits + a "Promises Due Today" alert strip.
 *
 * Props:
 *   visits    — array of Visit (GET /api/visits)
 *   dueToday  — array of Visit (GET /api/visits/due-today)
 *   onSelect  — (visit) => void, opens that report
 */
export default function ManagerDashboard({ visits = [], dueToday = [], onSelect }) {
  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-red-200 bg-red-50 p-5">
        <div className="flex items-baseline justify-between">
          <h2 className="text-lg font-semibold text-red-900">Promises due today</h2>
          <span className="text-2xl font-bold text-red-700">{dueToday.length}</span>
        </div>

        {dueToday.length === 0 ? (
          <p className="mt-2 text-sm text-red-700/70">Nothing due. All clear.</p>
        ) : (
          <ul className="mt-3 space-y-2">
            {dueToday.map((v) => (
              <li key={v.id}>
                <button
                  type="button"
                  onClick={() => onSelect?.(v)}
                  className="w-full rounded-lg bg-white px-3 py-2 text-left text-sm shadow-sm hover:bg-red-100/40"
                >
                  <span className="font-medium text-slate-900">{v.shop_name}</span>
                  {v.promises.length > 0 && (
                    <span className="block text-xs text-slate-500">{v.promises[0]}</span>
                  )}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="text-lg font-semibold text-slate-900">All visits</h2>

        {visits.length === 0 ? (
          <p className="mt-2 text-sm text-slate-400">No visits logged yet.</p>
        ) : (
          <ul className="mt-3 divide-y divide-slate-100">
            {visits.map((v) => (
              <li key={v.id}>
                <button
                  type="button"
                  onClick={() => onSelect?.(v)}
                  className="w-full py-3 text-left hover:bg-slate-50"
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-medium text-slate-900">{v.shop_name}</span>
                    <span className="text-xs text-slate-400">{v.follow_up_date ?? '—'}</span>
                  </div>
                  {v.order_summary && (
                    <span className="text-sm text-slate-500">{v.order_summary}</span>
                  )}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
