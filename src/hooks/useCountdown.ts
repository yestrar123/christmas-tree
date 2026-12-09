import { useEffect, useMemo, useState } from 'react'
import { remainingMs, splitRemaining, type Remaining } from '../lib/time'

export function useCountdown(unlockAt: string | undefined, offsetMs: number): Remaining | null {
  const [now, setNow] = useState<number>(() => Date.now())

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(timer)
  }, [])

  return useMemo(() => {
    if (!unlockAt) return null
    return splitRemaining(remainingMs(unlockAt, offsetMs, now))
  }, [unlockAt, offsetMs, now])
}
