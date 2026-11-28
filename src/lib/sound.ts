/**
 * Tiny WebAudio helper: soft beeps and ticks, no audio files to download.
 * Every game stays fully playable with sound off.
 */

const KEY = 'cafeqr.sound'

let ctx: AudioContext | null = null
let enabled = true

if (typeof localStorage !== 'undefined') {
  const stored = localStorage.getItem(KEY)
  enabled = stored === null ? true : stored === '1'
}

export function soundEnabled(): boolean {
  return enabled
}

export function setSoundEnabled(on: boolean): void {
  enabled = on
  try {
    localStorage.setItem(KEY, on ? '1' : '0')
  } catch {
    /* private mode */
  }
  if (on) void unlockAudio()
}

/** iOS needs the first AudioContext to be created inside a user gesture. */
export async function unlockAudio(): Promise<void> {
  if (typeof window === 'undefined') return
  try {
    const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!Ctor) return
    ctx ??= new Ctor()
    if (ctx.state === 'suspended') await ctx.resume()
  } catch {
    ctx = null
  }
}

type ToneOpts = { freq: number; ms: number; gain?: number; type?: OscillatorType }

function tone({ freq, ms, gain = 0.09, type = 'sine' }: ToneOpts): void {
  if (!enabled || !ctx) return
  try {
    const osc = ctx.createOscillator()
    const amp = ctx.createGain()
    osc.type = type
    osc.frequency.value = freq
    const now = ctx.currentTime
    // Short attack + release so it reads as a soft blip, not a click.
    amp.gain.setValueAtTime(0.0001, now)
    amp.gain.exponentialRampToValueAtTime(gain, now + 0.012)
    amp.gain.exponentialRampToValueAtTime(0.0001, now + ms / 1000)
    osc.connect(amp).connect(ctx.destination)
    osc.start(now)
    osc.stop(now + ms / 1000 + 0.02)
  } catch {
    /* ignore */
  }
}

/** 3 - 2 - 1 countdown blip. */
export const beep = () => tone({ freq: 660, ms: 130, gain: 0.1 })
/** "Go!" */
export const beepGo = () => tone({ freq: 990, ms: 260, gain: 0.12 })
/** Last-3-seconds tick. */
export const tick = () => tone({ freq: 1180, ms: 55, gain: 0.05, type: 'triangle' })
/** Word changed / next question. */
export const swoosh = () => tone({ freq: 420, ms: 90, gain: 0.05, type: 'triangle' })
export const correct = () => {
  tone({ freq: 740, ms: 90 })
  window.setTimeout(() => tone({ freq: 1110, ms: 150 }), 95)
}
export const wrong = () => tone({ freq: 190, ms: 200, gain: 0.07, type: 'sawtooth' })
export const fanfare = () => {
  ;[523, 659, 784, 1047].forEach((f, i) =>
    window.setTimeout(() => tone({ freq: f, ms: 180, gain: 0.09 }), i * 110),
  )
}

/** Light vibration. Silently ignored where unsupported (all of iOS Safari). */
export function buzz(pattern: number | number[] = 18): void {
  try {
    navigator.vibrate?.(pattern)
  } catch {
    /* ignore */
  }
}
