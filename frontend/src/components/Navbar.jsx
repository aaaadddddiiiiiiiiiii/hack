import { RotateCw } from 'lucide-react'

const VIEWS = [
  { id: 'split', label: 'Split View', className: 'hidden lg:block' },
  { id: 'rep', label: 'Rep Mobile View', className: '' },
  { id: 'manager', label: 'Manager Dashboard', className: '' },
]

const STATUS = {
  live: { label: 'Backend Live', pill: 'bg-emerald-50 text-emerald-800', dot: 'bg-emerald-500' },
  demo: { label: 'Demo Mode', pill: 'bg-amber-50 text-amber-900', dot: 'bg-amber-500' },
  checking: { label: 'Connecting', pill: 'bg-slate-100 text-slate-600', dot: 'bg-slate-400' },
}

export default function Navbar({ view, onViewChange, status, onReconnect }) {
  const { label, pill, dot } = STATUS[status]

  return (
    <header className="sticky top-0 z-20 border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-x-6 gap-y-3 px-4 py-3 sm:px-6 lg:grid lg:grid-cols-[1fr_auto_1fr]">
        <div className="flex items-center gap-3">
          <img src="/favicon.svg" alt="" className="h-9 w-9" />
          <div>
            <p className="text-xl font-bold leading-none tracking-tight">VoiceCRM</p>
            <p className="mt-1 hidden text-[13px] leading-none text-slate-500 sm:block">Hinglish Voice-to-Report AI</p>
          </div>
        </div>

        <nav
          aria-label="View"
          className="order-last flex w-full rounded-lg bg-slate-100 p-1 lg:order-none lg:w-auto"
        >
          {VIEWS.map((v) => (
            <button
              key={v.id}
              type="button"
              aria-pressed={view === v.id}
              onClick={() => onViewChange(v.id)}
              className={`${v.className} min-h-9 flex-1 whitespace-nowrap rounded-md px-3 text-[15px] font-medium transition-colors lg:px-4 ${
                view === v.id
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {v.label}
            </button>
          ))}
        </nav>

        <div className="flex items-center gap-1 lg:justify-self-end">
          {status === 'demo' && (
            <button
              type="button"
              onClick={onReconnect}
              aria-label="Retry backend connection"
              title="Retry backend connection"
              className="flex h-9 w-9 items-center justify-center rounded-full text-slate-500 hover:bg-slate-100 hover:text-slate-900"
            >
              <RotateCw size={16} />
            </button>
          )}
          <p
            role="status"
            className={`flex items-center gap-2 whitespace-nowrap rounded-full px-3 py-1.5 text-sm font-medium ${pill}`}
          >
            <span className={`h-2 w-2 rounded-full ${dot}`} />
            {label}
          </p>
        </div>
      </div>
    </header>
  )
}
