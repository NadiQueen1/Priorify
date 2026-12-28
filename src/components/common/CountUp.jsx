import { useEffect, useRef, useState } from 'react'
export default function CountUp({ value }) {
  const [shown, setShown] = useState(0), from = useRef(0)
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { setShown(value); return }
    let frame, start
    const step = now => {
      start ??= now
      const p = Math.min((now - start) / 600, 1)
      from.current = Math.round(from.current + (value - from.current) * p)
      setShown(from.current)
      if (p < 1) frame = requestAnimationFrame(step)
    }
    frame = requestAnimationFrame(step)
    return () => cancelAnimationFrame(frame)
  }, [value])
  return shown
}
