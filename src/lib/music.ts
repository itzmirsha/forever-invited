/**
 * Music engines. Neither ever starts on its own — `play()` must be called from a
 * user gesture (the envelope tap or the music button).
 */
export interface MusicEngine {
  play(): Promise<void>
  pause(): void
  dispose(): void
}

/** A licensed audio file supplied in the config. */
export class FileMusic implements MusicEngine {
  private audio: HTMLAudioElement
  private fade = 0
  private target: number

  constructor(src: string, volume = 0.5) {
    this.audio = new Audio(src)
    this.audio.loop = true
    this.audio.preload = 'none'
    this.audio.volume = 0
    this.target = volume
  }

  private ramp(to: number, ms: number, done?: () => void) {
    clearInterval(this.fade)
    const from = this.audio.volume
    const start = performance.now()
    this.fade = window.setInterval(() => {
      const k = Math.min(1, (performance.now() - start) / ms)
      this.audio.volume = from + (to - from) * k
      if (k >= 1) {
        clearInterval(this.fade)
        done?.()
      }
    }, 40)
  }

  async play() {
    await this.audio.play()
    this.ramp(this.target, 1600)
  }

  pause() {
    this.ramp(0, 500, () => this.audio.pause())
  }

  dispose() {
    clearInterval(this.fade)
    this.audio.pause()
    this.audio.src = ''
  }
}

/**
 * Fallback when no track is configured: a soft, generative music-box lullaby
 * (D-major pentatonic, 3/4, through a synthesised hall reverb).
 */
export class MusicBox implements MusicEngine {
  private ctx: AudioContext | null = null
  private master: GainNode | null = null
  private timer = 0
  private step = 0
  private nextTime = 0
  private volume: number
  private playing = false

  constructor(volume = 0.5) {
    this.volume = volume
  }

  private static NOTES = [293.66, 329.63, 369.99, 440, 493.88, 587.33, 659.26, 739.99, 880]
  private static BASS = [146.83, 123.47, 98.0, 110.0]
  // 0–8 = NOTES index, -1 = rest; eight bars of eighths in 3/4.
  private static MELODY = [
    5, -1, 4, -1, 2, -1, 3, -1, -1, -1, 1, -1, 2, -1, 4, -1, 5, -1, 4, -1, -1, -1, -1, -1,
    6, -1, 5, -1, 4, -1, 5, -1, -1, -1, 3, -1, 4, -1, 2, -1, 1, -1, 0, -1, -1, -1, -1, -1,
    7, -1, 6, -1, 5, -1, 6, -1, -1, -1, 4, -1, 5, -1, 3, -1, 4, -1, 2, -1, -1, -1, -1, -1,
    5, -1, 6, -1, 8, -1, 7, -1, -1, -1, 5, -1, 4, -1, 2, -1, 3, -1, 5, -1, -1, -1, -1, -1,
  ]
  private static EIGHTH = 60 / 84 / 2

  private ensure() {
    if (this.ctx) return this.ctx
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    const ctx = new AC()
    const master = ctx.createGain()
    master.gain.value = 0

    // Synthesised hall: exponentially decaying stereo noise.
    const len = ctx.sampleRate * 3
    const impulse = ctx.createBuffer(2, len, ctx.sampleRate)
    for (let ch = 0; ch < 2; ch++) {
      const data = impulse.getChannelData(ch)
      for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2)
    }
    const reverb = ctx.createConvolver()
    reverb.buffer = impulse
    const wet = ctx.createGain()
    wet.gain.value = 0.42
    const tone = ctx.createBiquadFilter()
    tone.type = 'lowpass'
    tone.frequency.value = 3800

    master.connect(tone)
    tone.connect(ctx.destination)
    tone.connect(reverb)
    reverb.connect(wet)
    wet.connect(ctx.destination)

    this.ctx = ctx
    this.master = master
    return ctx
  }

  private pluck(freq: number, at: number, gain: number, decay: number) {
    const ctx = this.ctx!
    const g = ctx.createGain()
    g.gain.setValueAtTime(0, at)
    g.gain.linearRampToValueAtTime(gain, at + 0.012)
    g.gain.exponentialRampToValueAtTime(0.0001, at + decay)
    g.connect(this.master!)
    const partials: [number, number, OscillatorType][] = [
      [1, 1, 'sine'],
      [2, 0.28, 'sine'],
      [3.01, 0.08, 'triangle'],
    ]
    for (const [mult, amp, type] of partials) {
      const o = ctx.createOscillator()
      const og = ctx.createGain()
      o.type = type
      o.frequency.value = freq * mult
      og.gain.value = amp
      o.connect(og)
      og.connect(g)
      o.start(at)
      o.stop(at + decay + 0.05)
    }
  }

  private schedule = () => {
    const ctx = this.ctx!
    while (this.nextTime < ctx.currentTime + 0.4) {
      const m = MusicBox.MELODY
      const idx = this.step % m.length
      const note = m[idx]
      if (note >= 0) {
        const humanise = (Math.random() - 0.5) * 0.012
        this.pluck(MusicBox.NOTES[note], this.nextTime + humanise, 0.16, 2.6)
      }
      if (idx % 6 === 0) {
        const bar = Math.floor(idx / 6) % 4
        this.pluck(MusicBox.BASS[bar], this.nextTime, 0.11, 4)
        this.pluck(MusicBox.BASS[bar] * 1.5, this.nextTime + MusicBox.EIGHTH * 2, 0.05, 3)
      }
      this.nextTime += MusicBox.EIGHTH
      this.step++
    }
  }

  async play() {
    const ctx = this.ensure()
    this.playing = true
    await ctx.resume()
    this.nextTime = ctx.currentTime + 0.1
    clearInterval(this.timer)
    this.timer = window.setInterval(this.schedule, 100)
    this.schedule()
    const g = this.master!.gain
    g.cancelScheduledValues(ctx.currentTime)
    g.setValueAtTime(g.value, ctx.currentTime)
    g.linearRampToValueAtTime(this.volume, ctx.currentTime + 2)
  }

  pause() {
    if (!this.ctx || !this.master) return
    this.playing = false
    const ctx = this.ctx
    const g = this.master.gain
    g.cancelScheduledValues(ctx.currentTime)
    g.setValueAtTime(g.value, ctx.currentTime)
    g.linearRampToValueAtTime(0, ctx.currentTime + 0.6)
    window.setTimeout(() => {
      if (this.playing) return
      clearInterval(this.timer)
      void ctx.suspend()
    }, 700)
  }

  dispose() {
    clearInterval(this.timer)
    void this.ctx?.close()
    this.ctx = null
  }
}
