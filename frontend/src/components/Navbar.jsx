import { useLayoutEffect, useRef, useState } from 'react'
import { RotateCw } from 'lucide-react'

const VIEWS = [
  { id: 'split', label: 'Split View', className: 'hidden lg:block' },
  { id: 'rep', label: 'Rep Mobile View', className: '' },
  { id: 'manager', label: 'Manager Dashboard', className: '' },
]

const STATUS = {
  live: { label: 'Backend Live', dot: 'bg-success' },
  demo: { label: 'Demo Mode', dot: 'bg-warning' },
  checking: { label: 'Connecting', dot: 'bg-muted' },
}

export default function Navbar({ view, onViewChange, status, onReconnect }) {
  const { label, dot } = STATUS[status]
  const navRef = useRef(null)
  const [thumb, setThumb] = useState(null)

  // The white thumb slides to whichever view is active.
  useLayoutEffect(() => {
    const nav = navRef.current
    const measure = () => {
      const active = nav.querySelector('[aria-pressed=true]')
      setThumb({ left: active.offsetLeft, width: active.offsetWidth })
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(nav)
    return () => observer.disconnect()
  }, [view])

  return (
    <header className="sticky top-0 z-20 border-b border-line bg-white">
      <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-x-6 gap-y-3 px-4 py-3 sm:px-6 lg:grid lg:grid-cols-[1fr_auto_1fr]">
        <div className="flex items-center gap-3">
          <img src="/favicon.svg" alt="" className="h-8 w-8" />
          <p className="text-lg font-semibold leading-none tracking-tight">VoiceCRM</p>
        </div>

        <nav
          ref={navRef}
          aria-label="View"
          className="relative order-last flex w-full rounded-lg bg-canvas p-1 lg:order-none lg:w-auto"
        >
          {thumb && (
            <span
              aria-hidden="true"
              style={thumb}
              className="absolute inset-y-1 rounded-md bg-white ring-1 ring-line transition-[left,width] duration-300 ease-out"
            />
          )}
          {VIEWS.map((v) => (
            <button
              key={v.id}
              type="button"
              aria-pressed={view === v.id}
              onClick={() => onViewChange(v.id)}
              className={`${v.className} relative min-h-9 flex-1 whitespace-nowrap rounded-md px-3 text-sm font-medium transition-colors lg:px-4 ${
                view === v.id
                  ? 'text-ink'
                  : 'text-muted hover:text-ink'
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
              className="flex h-9 w-9 items-center justify-center rounded-full text-muted transition duration-300 hover:rotate-90 hover:bg-canvas hover:text-ink"
            >
              <RotateCw size={16} />
            </button>
          )}
          <p
            role="status"
            className="flex items-center gap-2 whitespace-nowrap text-sm text-muted"
          >
            <span className={`h-2 w-2 rounded-full ${dot} ${status === 'demo' ? '' : 'animate-blink'}`} />
            {label}
          </p>
        </div>
      </div>
    </header>
  )
}
