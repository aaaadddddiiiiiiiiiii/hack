import { useEffect, useRef, useState } from 'react'
import { AlertCircle, LoaderCircle, Mic, Play, Square, Upload } from 'lucide-react'
import { formatTimer } from '../format'

const BAR_COUNT = 44
const AUDIO_EXTENSIONS = /\.(mp3|wav|webm|m4a|mp4|ogg)$/i

const MIC_ERRORS = {
  NotAllowedError:
    'Microphone access is blocked. Allow it in your browser’s site settings, or upload an audio file.',
  NotFoundError: 'No microphone found. Connect one, or upload an audio file.',
  NotReadableError: 'Another app is using the microphone. Close it and try again.',
}

/** Chrome and Firefox record webm; Safari records mp4. */
function pickMimeType() {
  return ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4'].find((type) =>
    MediaRecorder.isTypeSupported(type)
  )
}

export default function VoiceRecorder({ busy, error, demo, onAudio, onSample }) {
  const [recording, setRecording] = useState(false)
  const [starting, setStarting] = useState(false)
  const [seconds, setSeconds] = useState(0)
  const [localError, setLocalError] = useState('')
  const sessionRef = useRef(null)
  const mountedRef = useRef(false)
  const barsRef = useRef(null)
  const fileRef = useRef(null)

  function releaseMic() {
    const session = sessionRef.current
    if (!session) return
    sessionRef.current = null
    cancelAnimationFrame(session.frame)
    clearInterval(session.timer)
    session.stream.getTracks().forEach((track) => track.stop())
    session.audioContext.close()
  }

  // Leaving the view mid-recording discards the note and frees the microphone.
  useEffect(() => {
    mountedRef.current = true
    return () => {
      mountedRef.current = false
      const recorder = sessionRef.current?.recorder
      if (recorder) recorder.onstop = null
      releaseMic()
    }
  }, [])

  /** Scrolls the microphone's real volume through the bars, newest on the right. */
  function drawLevels(session, analyser) {
    const samples = new Uint8Array(analyser.fftSize)
    const levels = new Array(BAR_COUNT).fill(0)
    let last = 0

    const draw = (now) => {
      session.frame = requestAnimationFrame(draw)
      if (now - last < 60) return
      last = now
      analyser.getByteTimeDomainData(samples)
      const sum = samples.reduce((total, s) => total + ((s - 128) / 128) ** 2, 0)
      levels.push(Math.min(1, Math.sqrt(sum / samples.length) * 5))
      levels.shift()
      const bars = barsRef.current?.children
      if (!bars) return
      levels.forEach((level, i) => {
        bars[i].style.transform = `scaleY(${Math.max(0.07, level)})`
      })
    }
    session.frame = requestAnimationFrame(draw)
  }

  async function start() {
    setLocalError('')
    if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) {
      setLocalError('This browser cannot record audio. Upload an audio file instead.')
      return
    }

    setStarting(true)
    let stream
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      if (!mountedRef.current) {
        stream.getTracks().forEach((track) => track.stop())
        return
      }

      const mimeType = pickMimeType()
      const recorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined)
      const audioContext = new AudioContext()
      const analyser = audioContext.createAnalyser()
      audioContext.createMediaStreamSource(stream).connect(analyser)

      const chunks = []
      recorder.ondataavailable = (e) => e.data.size > 0 && chunks.push(e.data)
      recorder.onstop = () => {
        const type = recorder.mimeType || 'audio/webm'
        releaseMic()
        setRecording(false)
        const blob = new Blob(chunks, { type })
        if (blob.size === 0) {
          setLocalError('Nothing was recorded. Please try again.')
          return
        }
        onAudio(blob, type.includes('mp4') ? 'visit-note.mp4' : 'visit-note.webm')
      }

      const startedAt = Date.now()
      const session = { stream, recorder, audioContext }
      session.timer = setInterval(
        () => setSeconds(Math.floor((Date.now() - startedAt) / 1000)),
        250
      )
      sessionRef.current = session
      recorder.start()
      drawLevels(session, analyser)
      setSeconds(0)
      setRecording(true)
    } catch (err) {
      stream?.getTracks().forEach((track) => track.stop())
      setLocalError(MIC_ERRORS[err.name] ?? 'The microphone could not start. Upload an audio file instead.')
    } finally {
      setStarting(false)
    }
  }

  function stop() {
    const recorder = sessionRef.current?.recorder
    if (recorder?.state === 'recording') recorder.stop()
  }

  function upload(event) {
    const file = event.target.files[0]
    event.target.value = ''
    if (!file) return
    if (!file.type.startsWith('audio/') && !AUDIO_EXTENSIONS.test(file.name)) {
      setLocalError('That is not an audio file. Choose an .mp3, .wav or .webm file.')
      return
    }
    setLocalError('')
    onAudio(file, file.name)
  }

  function trySample() {
    setLocalError('')
    onSample()
  }

  const message = localError || error

  return (
    <section aria-label="Record a visit" className="card animate-rise p-5 sm:p-6">
      <div className="flex min-h-[176px] flex-col items-center justify-center text-center">
        {busy ? (
          <div role="status" className="flex animate-pop flex-col items-center">
            <LoaderCircle size={44} strokeWidth={1.75} className="animate-spin text-accent" />
            <p className="mt-5 max-w-[260px] animate-pulse font-medium text-ink">
              Listening to Hinglish audio &amp; extracting report...
            </p>
          </div>
        ) : recording ? (
          <>
            <p
              className="flex animate-pop items-center gap-3 text-4xl font-semibold tabular-nums tracking-tight"
              role="timer"
            >
              <span aria-hidden="true" className="h-3 w-3 animate-blink rounded-full bg-danger" />
              {formatTimer(seconds)}
            </p>
            <div
              ref={barsRef}
              aria-hidden="true"
              className="my-5 flex h-14 w-full items-center justify-center gap-[3px]"
            >
              {Array.from({ length: BAR_COUNT }, (_, i) => (
                <span
                  key={i}
                  className="h-full w-1 rounded-full bg-accent"
                  style={{ transform: 'scaleY(0.07)' }}
                />
              ))}
            </div>
            <button
              type="button"
              onClick={stop}
              className="btn w-full bg-accent text-white hover:bg-accent-dark"
            >
              <Square size={15} fill="currentColor" />
              Stop &amp; Analyze
            </button>
          </>
        ) : (
          <button
            type="button"
            onClick={start}
            disabled={starting}
            className="group flex flex-col items-center rounded-xl px-4 py-2 disabled:opacity-60"
          >
            <span className="relative flex h-20 w-20 items-center justify-center transition duration-200 group-hover:scale-105 group-active:scale-95">
              <span className="absolute inset-0 animate-ripple rounded-full bg-accent" />
              <span className="absolute inset-0 animate-ripple rounded-full bg-accent [animation-delay:1.3s]" />
              <span className="relative flex h-full w-full items-center justify-center rounded-full bg-accent text-white transition-colors group-hover:bg-accent-dark">
                <Mic size={30} strokeWidth={1.75} />
              </span>
            </span>
            <span className="mt-4 text-base font-semibold">Record Visit Note</span>
            <span className="mt-1 text-sm text-muted">
              {starting
                ? 'Allow microphone access to start'
                : 'Hindi, English ya dono. Jaise bolte ho, bolo.'}
            </span>
          </button>
        )}
      </div>

      {message && (
        <p
          role="alert"
          className="mt-4 flex animate-rise gap-2 rounded-lg bg-danger/10 px-3 py-2.5 text-sm"
        >
          <AlertCircle size={17} className="mt-0.5 shrink-0 animate-shake text-danger" />
          {message}
        </p>
      )}

      {!recording && (
        <div className="mt-5 space-y-2 border-t border-line pt-5">
          <button
            type="button"
            onClick={trySample}
            disabled={busy || starting}
            className="btn-quiet w-full"
          >
            <Play size={16} />
            Try Sample Hinglish Note
          </button>
          <button
            type="button"
            onClick={() => fileRef.current.click()}
            disabled={busy || starting}
            className="btn-quiet w-full"
          >
            <Upload size={16} />
            Upload Audio (.mp3 / .wav / .webm)
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="audio/*,.mp3,.wav,.webm"
            onChange={upload}
            aria-label="Upload audio file"
            className="hidden"
          />
          {demo && (
            <p className="pt-1 text-center text-sm text-muted">
              Backend offline: your own recordings can’t be analyzed yet.
            </p>
          )}
        </div>
      )}
    </section>
  )
}
