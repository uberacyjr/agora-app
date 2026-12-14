import { useEffect, useRef, useState } from 'react'
import { useWorld } from '../../world/store'
import styles from './LiveCounter.module.css'

const DURATION = 1200

/** The worldwide number, rolling smoothly from each value to the next. */
export function LiveNumber() {
  const target = useWorld((s) => s.globalCount)
  const [shown, setShown] = useState(target)
  const shownRef = useRef(target)

  useEffect(() => {
    const from = shownRef.current
    const duration = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : DURATION
    const start = performance.now()
    let frame = requestAnimationFrame(function step(now) {
      const t = duration ? Math.min(1, Math.max(0, now - start) / duration) : 1
      shownRef.current = Math.round(from + (target - from) * (1 - (1 - t) ** 3))
      setShown(shownRef.current)
      if (t < 1) frame = requestAnimationFrame(step)
    })
    return () => cancelAnimationFrame(frame)
  }, [target])

  return shown.toLocaleString('en')
}

export function LiveCounter() {
  return (
    <h1 className={styles.counter}>
      <span className={styles.number}>
        <LiveNumber />
      </span>{' '}
      people are working alongside you right now
    </h1>
  )
}
