import { useState } from 'react'
import { CalendarClock, Search, TriangleAlert } from 'lucide-react'
import { formatDate, formatINR } from '../format'
import SentimentBadge from './SentimentBadge'

const FILTERS = [
  { label: 'All', test: () => true },
  { label: 'At-Risk', test: (v) => v.sentiment === 'At-Risk' || v.risk_alert !== null },
  { label: 'Has Payment Promise', test: (v) => v.promised.payment_amount !== null },
]

export default function ManagerDashboard({ visits, loading, selectedId, newId, onSelect }) {
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('All')

  const promisedTotal = visits.reduce((sum, v) => sum + (v.promised.payment_amount ?? 0), 0)
  const promisedCount = visits.filter((v) => v.promised.payment_amount !== null).length
  const dueToday = visits.filter((v) => v.is_due_today)
  const riskCount = visits.filter((v) => v.risk_alert !== null).length

  const needle = query.trim().toLowerCase()
  const { test } = FILTERS.find((f) => f.label === filter)
  const shown = visits.filter(
    (v) => test(v) && `${v.client_name}\n${v.visit_summary}`.toLowerCase().includes(needle)
  )

  const today = new Date().toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  })

  return (
    <section aria-label="Manager dashboard">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4">
        <h1 className="text-3xl font-semibold tracking-tight">Field visits</h1>
        <p className="text-slate-500">{today}</p>
      </div>

      <dl className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-[1fr_1.5fr_1fr] sm:gap-4">
        <Kpi label="Total Visits Today" value={visits.length} />
        <Kpi
          label="Total Payment Promises"
          value={formatINR(promisedTotal)}
          note={`from ${promisedCount} ${promisedCount === 1 ? 'shop' : 'shops'}`}
          className="order-first col-span-2 sm:order-none sm:col-span-1"
        />
        <Kpi label="Active Risk Alerts" value={riskCount} alert={riskCount > 0} />
      </dl>

      {!loading && <DueToday visits={dueToday} onSelect={onSelect} />}

      <div className="card mt-4 overflow-hidden">
        <div className="flex flex-wrap items-center gap-3 border-b border-slate-200 p-3 sm:p-4">
          <div className="relative min-w-[220px] flex-1">
            <Search
              size={17}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
            />
            <input
              type="search"
              id="visit-search"
              aria-label="Search visits"
              placeholder="Search client or summary"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="h-11 w-full rounded-lg border border-slate-300 bg-white pl-10 pr-3 placeholder:text-slate-500"
            />
          </div>
          <div role="group" aria-label="Filter visits" className="flex flex-wrap gap-1.5">
            {FILTERS.map(({ label }) => (
              <button
                key={label}
                type="button"
                aria-pressed={filter === label}
                onClick={() => setFilter(label)}
                className={`min-h-9 whitespace-nowrap rounded-full border px-3.5 text-[15px] font-medium transition-colors ${
                  filter === label
                    ? 'border-slate-900 bg-slate-900 text-white'
                    : 'border-slate-300 text-slate-700 hover:border-slate-400 hover:bg-slate-50'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {shown.length > 0 ? (
          <table className="w-full text-left">
            <thead className="border-b border-slate-200 text-sm text-slate-500">
              <tr>
                <th className="py-2.5 pl-4 pr-3 font-medium sm:pl-5">Client</th>
                <th className="hidden px-3 py-2.5 font-medium xl:table-cell">Summary</th>
                <th className="whitespace-nowrap px-3 py-2.5 text-right font-medium">
                  Promised<span className="hidden sm:inline"> (₹ / Date)</span>
                </th>
                <th className="hidden whitespace-nowrap px-3 py-2.5 font-medium sm:table-cell">Risk Flag</th>
                <th className="hidden py-2.5 pl-3 pr-5 font-medium sm:table-cell">Sentiment</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {shown.map((v) => (
                <Row
                  key={v.id}
                  visit={v}
                  selected={v.id === selectedId}
                  isNew={v.id === newId}
                  onSelect={() => onSelect(v.id)}
                />
              ))}
            </tbody>
          </table>
        ) : loading ? (
          <div role="status" aria-label="Loading visits" className="space-y-3 p-5">
            {[0, 1, 2].map((i) => (
              <div key={i} className="h-12 animate-pulse rounded-lg bg-slate-100" />
            ))}
          </div>
        ) : (
          <p className="px-5 py-12 text-center text-slate-500">
            {visits.length === 0
              ? 'No visits yet. The first recorded note will appear here.'
              : 'No visits match this search and filter.'}
          </p>
        )}
      </div>
    </section>
  )
}

/** Visits whose follow-up date is today or already past (is_due_today in CONTRACT.md). */
function DueToday({ visits, onSelect }) {
  return (
    <section aria-label="Promises due today" className="card mt-4 overflow-hidden">
      <h2 className="flex items-center gap-2 px-4 py-3 font-semibold sm:px-5">
        <CalendarClock size={17} className="text-indigo-700" />
        Promises Due Today
        <span className="rounded-full bg-indigo-50 px-2 text-sm text-indigo-800 tabular-nums">
          {visits.length}
        </span>
      </h2>
      {visits.length === 0 ? (
        <p className="px-4 pb-4 text-[15px] text-slate-500 sm:px-5">Nothing due today.</p>
      ) : (
        <ul className="divide-y divide-slate-100 border-t border-slate-200">
          {visits.map((v) => (
            <li key={v.id}>
              <button
                type="button"
                onClick={() => onSelect(v.id)}
                className="w-full px-4 py-3 text-left hover:bg-slate-50 sm:px-5"
              >
                <span className="font-semibold">{v.client_name}</span>
                <span className="block text-[15px] leading-snug text-slate-600">{v.visit_summary}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

function Kpi({ label, value, note, alert = false, className = '' }) {
  return (
    <div className={`card px-4 py-3.5 sm:px-5 ${className}`}>
      <dt className="text-[15px] leading-snug text-slate-600">{label}</dt>
      <dd className="mt-1 flex flex-wrap items-baseline gap-x-2">
        <span
          className={`text-[34px] font-semibold leading-none tracking-tight tabular-nums ${
            alert ? 'text-rose-700' : 'text-slate-900'
          }`}
        >
          {value}
        </span>
        {note && <span className="text-sm text-slate-500">{note}</span>}
      </dd>
    </div>
  )
}

function Row({ visit, selected, isNew, onSelect }) {
  const { payment_amount, payment_due_date } = visit.promised

  return (
    <tr
      onClick={onSelect}
      className={`cursor-pointer align-top transition-colors ${
        selected ? 'bg-indigo-50' : 'hover:bg-slate-50'
      } ${isNew ? 'animate-arrive' : ''}`}
    >
      <td className="py-3.5 pl-4 pr-3 sm:pl-5 xl:w-[23%]">
        <button
          type="button"
          aria-pressed={selected}
          className="rounded text-left font-semibold leading-snug"
        >
          {visit.client_name}
        </button>
        <p className="text-sm text-slate-500">{visit.timestamp ?? 'Time not recorded'}</p>
        <p className="mt-1 text-[15px] leading-snug text-slate-600 xl:hidden">{visit.visit_summary}</p>
        <div className="mt-2 flex flex-wrap items-center gap-2 sm:hidden">
          <SentimentBadge sentiment={visit.sentiment} />
          {visit.risk_alert && <RiskFlag reason={visit.risk_alert} />}
        </div>
      </td>
      <td className="hidden px-3 py-3.5 text-[15px] leading-snug text-slate-600 xl:table-cell">
        {visit.visit_summary}
      </td>
      <td className="whitespace-nowrap px-3 py-3.5 text-right">
        {payment_amount !== null ? (
          <span className="font-semibold tabular-nums">{formatINR(payment_amount)}</span>
        ) : (
          <span className="text-slate-500">No amount</span>
        )}
        {payment_due_date && (
          <span className="block text-sm text-slate-500">{formatDate(payment_due_date)}</span>
        )}
      </td>
      <td className="hidden whitespace-nowrap px-3 py-3.5 sm:table-cell">
        {visit.risk_alert ? (
          <RiskFlag reason={visit.risk_alert} />
        ) : (
          <span className="text-slate-500">None</span>
        )}
      </td>
      <td className="hidden py-3.5 pl-3 pr-5 sm:table-cell">
        <SentimentBadge sentiment={visit.sentiment} />
      </td>
    </tr>
  )
}

function RiskFlag({ reason }) {
  return (
    <span title={reason} className="inline-flex items-center gap-1.5 text-[15px] font-medium text-rose-700">
      <TriangleAlert size={15} />
      Risk
    </span>
  )
}
