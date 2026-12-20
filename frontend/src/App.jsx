import { useCallback, useEffect, useRef, useState } from 'react'
import { getVisits, OfflineError, processAudio, simulateVisit } from './api'
import Navbar from './components/Navbar'
import VoiceRecorder from './components/VoiceRecorder'
import ReportCard from './components/ReportCard'
import ManagerDashboard from './components/ManagerDashboard'
import ReportPopup from './components/ReportPopup'
import Toasts from './components/Toasts'

const isDesktop = () => window.matchMedia('(min-width: 1024px)').matches

export default function App() {
  const [view, setView] = useState(() => (isDesktop() ? 'split' : 'rep'))
  const [status, setStatus] = useState('checking')
  const [visits, setVisits] = useState([])
  const [selectedId, setSelectedId] = useState(null)
  const [newId, setNewId] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  // Rep edits, kept per visit so switching rows never loses them.
  const [drafts, setDrafts] = useState({})
  const [doneSteps, setDoneSteps] = useState({})
  const [popup, setPopup] = useState(null)
  const [toasts, setToasts] = useState([])
  const toastId = useRef(0)
  const reportRef = useRef(null)

  const notify = (text, tone = 'success') =>
    setToasts((list) => [...list.slice(-2), { id: ++toastId.current, text, tone }])

  const connect = useCallback(async () => {
    setStatus('checking')
    try {
      const list = await getVisits()
      setVisits(list)
      setSelectedId(list[0]?.id ?? null)
      setStatus('live')
      return true
    } catch {
      // Keep whatever was recorded this session.
      setStatus('demo')
      return false
    }
  }, [])

  useEffect(() => {
    connect()
  }, [connect])

  async function reconnect() {
    if (await connect()) notify('Backend connected')
    else notify('Backend is still offline', 'warning')
  }

  function revealReport() {
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    requestAnimationFrame(() =>
      reportRef.current?.scrollIntoView({ block: 'start', behavior: calm ? 'auto' : 'smooth' })
    )
  }

  async function analyze(getVisit) {
    setBusy(true)
    setError('')
    try {
      const visit = await getVisit()
      setVisits((list) => [visit, ...list.filter((v) => v.id !== visit.id)])
      setSelectedId(visit.id)
      setNewId(visit.id)
      setPopup(visit)
    } catch (err) {
      setError(`${err.message} Please try again, or use the sample note.`)
    } finally {
      setBusy(false)
    }
  }

  const analyzeAudio = (blob, filename) =>
    analyze(async () => {
      try {
        const visit = await processAudio(blob, filename)
        setStatus('live')
        return visit
      } catch (err) {
        if (!(err instanceof OfflineError)) throw err
        setStatus('demo')
        throw new Error('The backend is offline, so this note could not be analyzed.')
      }
    })

  function changeView(next) {
    setView(next)
    window.scrollTo(0, 0)
  }

  function selectVisit(id) {
    setSelectedId(id)
    // Below desktop the panels stack, so bring the report to the reader.
    if (!isDesktop()) revealReport()
  }

  function changeDone(done) {
    const before = doneSteps[selected.id] ?? []
    setDoneSteps((all) => ({ ...all, [selected.id]: done }))
    if (done.length < before.length) return
    notify(done.length === selected.next_steps.length ? 'All next steps done' : 'Step completed')
  }

  const selected = visits.find((v) => v.id === selectedId) ?? null

  const recorder = (
    <VoiceRecorder
      busy={busy}
      error={error}
      demo={status === 'demo'}
      onAudio={analyzeAudio}
      onSample={() => analyze(simulateVisit)}
    />
  )

  const report = (
    <div ref={reportRef} className="scroll-mt-32 lg:scroll-mt-24">
      <ReportCard
        key={selected?.id}
        visit={selected}
        draft={drafts[selected?.id] ?? selected?.whatsapp_draft ?? ''}
        onDraftChange={(text) => setDrafts((all) => ({ ...all, [selected.id]: text }))}
        done={doneSteps[selected?.id] ?? []}
        onDoneChange={changeDone}
        onCopied={() => notify('Message copied')}
      />
    </div>
  )

  const dashboard = (
    <ManagerDashboard
      visits={visits}
      loading={status === 'checking' && visits.length === 0}
      selectedId={selectedId}
      newId={newId}
      onSelect={selectVisit}
    />
  )

  return (
    <div className="min-h-screen">
      <Navbar view={view} onViewChange={changeView} status={status} onReconnect={reconnect} />

      <main className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6 lg:py-8">
        {view === 'split' && (
          <div className="grid items-start gap-6 lg:grid-cols-[400px_minmax(0,1fr)] xl:gap-8">
            <div className="min-w-0 space-y-6">
              {recorder}
              {report}
            </div>
            <div className="min-w-0 lg:sticky lg:top-24">{dashboard}</div>
          </div>
        )}

        {view === 'rep' && (
          <div className="mx-auto max-w-md space-y-6">
            {recorder}
            {report}
          </div>
        )}

        {view === 'manager' && (
          <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_400px] xl:gap-8">
            <div className="min-w-0">{dashboard}</div>
            <div className="min-w-0">{report}</div>
          </div>
        )}
      </main>

      {popup && (
        <ReportPopup
          key={popup.id}
          visit={popup}
          onClose={() => setPopup(null)}
          onView={() => {
            setPopup(null)
            revealReport()
          }}
        />
      )}
      <Toasts
        toasts={toasts}
        onRemove={(id) => setToasts((list) => list.filter((t) => t.id !== id))}
      />
    </div>
  )
}
