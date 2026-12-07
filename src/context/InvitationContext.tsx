import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { wedding } from '../config'
import { FileMusic, MusicBox, type MusicEngine } from '../lib/music'

const OPENED_KEY = `invite:${wedding.id}:opened`

interface MusicState {
  enabled: boolean
  playing: boolean
  title?: string
  toggle: () => void
  play: () => void
}

interface InvitationState {
  /** The envelope has been opened (or skipped) in this visit. */
  opened: boolean
  /** Arrived via a deep link or ?skip — no envelope this visit. */
  startedOpen: boolean
  /** The guest opened this invitation on an earlier visit. */
  returning: boolean
  markOpened: () => void
  /** Personalised greeting from `?to=` / `?guest=` in the shared link. */
  guestName: string | null
  music: MusicState
}

const Ctx = createContext<InvitationState | null>(null)

function readGuestName(): string | null {
  try {
    const params = new URLSearchParams(window.location.search)
    const raw = params.get('to') ?? params.get('guest')
    if (!raw) return null
    // eslint-disable-next-line no-control-regex
    const clean = raw.replace(/[\u0000-\u001f\u007f<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, 60)
    return clean || null
  } catch {
    return null
  }
}

/** Deep links (#rsvp) and ?skip open straight to the content. */
function readStartOpen() {
  try {
    return Boolean(window.location.hash.slice(1)) || new URLSearchParams(window.location.search).has('skip')
  } catch {
    return false
  }
}

function readReturning() {
  try {
    return localStorage.getItem(OPENED_KEY) === '1'
  } catch {
    return false
  }
}

export function InvitationProvider({ children }: { children: ReactNode }) {
  const [startedOpen] = useState(readStartOpen)
  const [opened, setOpened] = useState(startedOpen)
  const [returning] = useState(readReturning)
  const [guestName] = useState(readGuestName)
  const [playing, setPlaying] = useState(false)
  const engine = useRef<MusicEngine | null>(null)

  const markOpened = useCallback(() => {
    setOpened(true)
    try {
      localStorage.setItem(OPENED_KEY, '1')
    } catch {
      /* private mode — fine */
    }
  }, [])

  const getEngine = useCallback(() => {
    if (!engine.current) {
      const { src, volume } = wedding.music
      engine.current = src ? new FileMusic(src, volume) : new MusicBox(volume)
    }
    return engine.current
  }, [])

  const play = useCallback(() => {
    if (!wedding.music.enabled) return
    setPlaying(true)
    getEngine()
      .play()
      .catch(() => setPlaying(false))
  }, [getEngine])

  const toggle = useCallback(() => {
    if (playing) {
      engine.current?.pause()
      setPlaying(false)
    } else play()
  }, [playing, play])

  // Pause when the tab is hidden (e.g. guest switches back to WhatsApp); resume on return.
  useEffect(() => {
    if (!playing) return
    const onVis = () => {
      if (document.hidden) engine.current?.pause()
      else engine.current?.play().catch(() => setPlaying(false))
    }
    document.addEventListener('visibilitychange', onVis)
    return () => document.removeEventListener('visibilitychange', onVis)
  }, [playing])

  useEffect(() => () => engine.current?.dispose(), [])

  const value = useMemo<InvitationState>(
    () => ({
      opened,
      startedOpen,
      returning,
      markOpened,
      guestName,
      music: { enabled: wedding.music.enabled, playing, title: wedding.music.title, toggle, play },
    }),
    [opened, startedOpen, returning, markOpened, guestName, playing, toggle, play],
  )

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useInvitation() {
  const v = useContext(Ctx)
  if (!v) throw new Error('useInvitation must be used inside <InvitationProvider>')
  return v
}
