import { useRef, useState } from 'react'

/**
 * Mic recording via MediaRecorder + a "Use Sample" escape hatch.
 *
 * Props:
 *   onAudio(blob)        — called with the recorded audio Blob
 *   onTranscript(text)   — called when a sample transcript is picked
 *   samples              — array of Visit objects from GET /api/samples
 *   busy                 — disables controls while the backend works
 *
 * TODO (Dev A): waveform / timer polish if time allows.
 */
export default function VoiceRecorder({ onAudio, onTranscript, samples = [], busy = false }) {
  const [recording, setRecording] = useState(false)
  const [error, setError] = useState('')
  const recorderRef = useRef(null)
  const chunksRef = useRef([])

  async function startRecording() {
    setError('')
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const recorder = new MediaRecorder(stream)
      chunksRef.current = []

      recorder.ondataavailable = (e) => e.data.size > 0 && chunksRef.current.push(e.data)
      recorder.onstop = () => {
        stream.getTracks().forEach((t) => t.stop())
        onAudio(new Blob(chunksRef.current, { type: 'audio/webm' }))
      }

      recorder.start()
      recorderRef.current = recorder
      setRecording(true)
    } catch {
      setError('Mic unavailable. Use a sample below instead.')
    }
  }

  function stopRecording() {
    recorderRef.current?.stop()
    setRecording(false)
  }

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <h2 className="text-lg font-semibold text-slate-900">Record visit note</h2>
      <p className="mt-1 text-sm text-slate-500">Hinglish is fine — bolo jaise bolte ho.</p>

      <button
        type="button"
        onClick={recording ? stopRecording : startRecording}
        disabled={busy}
        className={`mt-4 w-full rounded-lg px-4 py-3 font-medium text-white transition disabled:opacity-50 ${
          recording ? 'bg-red-600 hover:bg-red-700' : 'bg-slate-900 hover:bg-slate-800'
        }`}
      >
        {recording ? 'Stop recording' : 'Start recording'}
      </button>

      {error && <p className="mt-2 text-sm text-amber-600">{error}</p>}

      {samples.length > 0 && (
        <div className="mt-5 border-t border-slate-100 pt-4">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
            Or use a sample
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            {samples.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => onTranscript(s.transcript)}
                disabled={busy}
                className="rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-700 hover:bg-slate-50 disabled:opacity-50"
              >
                {s.shop_name}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
