import { useEffect, useState } from 'react'
import { getDueToday, getSamples, getVisits, processAudio, processTranscript } from './api'
import VoiceRecorder from './components/VoiceRecorder'
import ReportCard from './components/ReportCard'
import WhatsAppDraft from './components/WhatsAppDraft'
import ManagerDashboard from './components/ManagerDashboard'

// TODO (Dev A): tabs, loading states, error toasts. This is the wiring only.
export default function App() {
  const [visits, setVisits] = useState([])
  const [dueToday, setDueToday] = useState([])
  const [samples, setSamples] = useState([])
  const [current, setCurrent] = useState(null)
  const [busy, setBusy] = useState(false)

  async function refresh() {
    const [all, due] = await Promise.all([getVisits(), getDueToday()])
    setVisits(all)
    setDueToday(due)
  }

  useEffect(() => {
    getSamples().then(setSamples).catch(() => {})
    refresh().catch(() => {})
  }, [])

  async function handle(fn) {
    setBusy(true)
    try {
      setCurrent(await fn())
      await refresh()
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 p-6">
      <header className="mx-auto mb-6 max-w-5xl">
        <h1 className="text-2xl font-bold text-slate-900">VoiceBeat</h1>
        <p className="text-sm text-slate-500">Hinglish voice note to visit report.</p>
      </header>

      <main className="mx-auto grid max-w-5xl gap-6 md:grid-cols-2">
        <div className="space-y-6">
          <VoiceRecorder
            samples={samples}
            busy={busy}
            onAudio={(blob) => handle(() => processAudio(blob))}
            onTranscript={(text) => handle(() => processTranscript(text))}
          />
          <ReportCard visit={current} />
          <WhatsAppDraft visit={current} />
        </div>

        <ManagerDashboard visits={visits} dueToday={dueToday} onSelect={setCurrent} />
      </main>
    </div>
  )
}
