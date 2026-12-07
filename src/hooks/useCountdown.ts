import { useEffect, useState } from 'react'

export interface Countdown {
  days: number
  hours: number
  minutes: number
  seconds: number
  /** Milliseconds remaining (negative once started). */
  remaining: number
  status: 'upcoming' | 'today' | 'passed'
}

function compute(target: number, end: number): Countdown {
  const now = Date.now()
  const remaining = target - now
  const left = Math.max(0, remaining)
  const status: Countdown['status'] = remaining > 0 ? 'upcoming' : now < end ? 'today' : 'passed'
  return {
    days: Math.floor(left / 86_400_000),
    hours: Math.floor((left / 3_600_000) % 24),
    minutes: Math.floor((left / 60_000) % 60),
    seconds: Math.floor((left / 1000) % 60),
    remaining,
    status,
  }
}

/**
 * Ticks once a second, aligned to the wall clock, while `active` (on screen) and the
 * tab is visible; catches up instantly when it becomes active again. Stops for good
 * once the celebration is over.
 */
export function useCountdown(targetIso: string, endIso?: string, active = true): Countdown {
  const target = new Date(targetIso).getTime()
  const end = endIso ? new Date(endIso).getTime() : target + 12 * 3_600_000
  const [state, setState] = useState(() => compute(target, end))

  useEffect(() => {
    if (!active) return
    let timer = 0
    const tick = () => {
      clearTimeout(timer)
      if (document.hidden) return
      const next = compute(target, end)
      setState(next)
      if (next.status !== 'passed') timer = window.setTimeout(tick, 1000 - (Date.now() % 1000) + 5)
    }
    tick()
    document.addEventListener('visibilitychange', tick)
    return () => {
      clearTimeout(timer)
      document.removeEventListener('visibilitychange', tick)
    }
  }, [target, end, active])

  return state
}
