import { useEffect, useRef, useState } from 'react'

const DURATION_MS = 700

/** Counts from the previous value to the new one. */
export function useCountUp(target) {
  const [value, setValue] = useState(0)
  const valueRef = useRef(0)

  useEffect(() => {
    const from = valueRef.current
    const show = (next) => {
      valueRef.current = next
      setValue(next)
    }
    if (from === target) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      show(target)
      return
    }

    let frame
    let start
    const step = (now) => {
      start ??= now
      const progress = Math.min(1, (now - start) / DURATION_MS)
      const eased = 1 - (1 - progress) ** 3
      show(Math.round(from + (target - from) * eased))
      if (progress < 1) frame = requestAnimationFrame(step)
    }
    frame = requestAnimationFrame(step)
    return () => cancelAnimationFrame(frame)
  }, [target])

  return value
}
