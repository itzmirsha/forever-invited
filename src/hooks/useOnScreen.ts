import { useEffect, useState, type RefObject } from 'react'

/** Whether an element is on (or within `margin` of) the screen. Starts `false`. */
export function useOnScreen(ref: RefObject<Element | null>, margin = '0px') {
  const [on, setOn] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => setOn(e.isIntersecting), { rootMargin: margin })
    io.observe(el)
    return () => io.disconnect()
  }, [ref, margin])
  return on
}

/**
 * Marks each top-level section `data-offscreen` while it is out of view, so CSS can
 * pause its looping ambient animations (lanterns, sways, spins, shimmer). Off-screen
 * loops still cost style work every frame; paused, they cost nothing.
 */
export function usePauseOffscreen(selector = 'main > section, main > div > section, #main ~ div footer') {
  useEffect(() => {
    const els = document.querySelectorAll(selector)
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) e.target.toggleAttribute('data-offscreen', !e.isIntersecting)
      },
      { rootMargin: '25% 0px' },
    )
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [selector])
}
