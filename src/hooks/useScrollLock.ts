import { useEffect } from 'react'

/** Prevents background scrolling while a modal layer is open (keeps the scrollbar gap stable). */
export function useScrollLock(active: boolean) {
  useEffect(() => {
    if (!active) return
    const html = document.documentElement
    const gap = window.innerWidth - html.clientWidth
    const prev = { overflow: html.style.overflow, pad: html.style.paddingRight }
    html.style.overflow = 'hidden'
    if (gap > 0) html.style.paddingRight = `${gap}px`
    return () => {
      html.style.overflow = prev.overflow
      html.style.paddingRight = prev.pad
    }
  }, [active])
}
