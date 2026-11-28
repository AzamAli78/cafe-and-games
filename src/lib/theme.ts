import { cafe, type CafeTheme } from '@/config/cafe.config'

/** '#8b4a2a' -> '139 74 42' so Tailwind can do rgb(var(--x) / alpha). */
export function hexToRgbTriplet(hex: string): string {
  let h = hex.trim().replace('#', '')
  if (h.length === 3) {
    h = h
      .split('')
      .map((c) => c + c)
      .join('')
  }
  if (!/^[0-9a-fA-F]{6}$/.test(h)) return '0 0 0'
  const n = parseInt(h, 16)
  return `${(n >> 16) & 255} ${(n >> 8) & 255} ${n & 255}`
}

/** Mid-grey fallback for optional theme keys the owner did not set. */
function mix(hex: string, towards: string, amount: number): string {
  const [r1, g1, b1] = hexToRgbTriplet(hex).split(' ').map(Number)
  const [r2, g2, b2] = hexToRgbTriplet(towards).split(' ').map(Number)
  const m = (a: number, b: number) => Math.round(a + (b - a) * amount)
  return `${m(r1, r2)} ${m(g1, g2)} ${m(b1, b2)}`
}

/** WCAG relative luminance, used to pick readable text on a brand colour. */
function luminance(hex: string): number {
  const [r, g, b] = hexToRgbTriplet(hex).split(' ').map(Number)
  const chan = (v: number) => {
    const c = v / 255
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  }
  return 0.2126 * chan(r) + 0.7152 * chan(g) + 0.0722 * chan(b)
}

/**
 * Black or white text on a filled button, whichever the owner's colour needs.
 * A light brand colour in dark mode would otherwise get unreadable white text.
 */
function onColor(hex: string): string {
  return luminance(hex) > 0.42 ? '26 22 19' : '255 255 255'
}

type Resolved = Record<string, string>

export function resolveTheme(theme: Partial<CafeTheme>, base: CafeTheme): Resolved {
  const primary = theme.primary ?? base.primary
  const accent = theme.accent ?? base.accent
  const background = theme.background ?? base.background
  const text = theme.text ?? base.text
  return {
    '--c-primary': hexToRgbTriplet(primary),
    '--c-on-primary': onColor(primary),
    '--c-accent': hexToRgbTriplet(accent),
    '--c-on-accent': onColor(accent),
    '--c-bg': hexToRgbTriplet(background),
    '--c-text': hexToRgbTriplet(text),
    '--c-card': theme.card ? hexToRgbTriplet(theme.card) : mix(background, '#ffffff', 0.6),
    '--c-muted': theme.muted ? hexToRgbTriplet(theme.muted) : mix(text, background, 0.45),
    '--c-line': theme.line ? hexToRgbTriplet(theme.line) : mix(background, text, 0.12),
  }
}

/**
 * Writes the config colours onto :root as CSS variables, so the whole app
 * re-themes from cafe.config.ts with no component changes.
 */
export function applyTheme(): void {
  const dark =
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-color-scheme: dark)').matches === true

  const vars = resolveTheme(
    dark ? { ...cafe.theme, ...cafe.theme.dark } : cafe.theme,
    cafe.theme,
  )

  const root = document.documentElement
  for (const [key, value] of Object.entries(vars)) root.style.setProperty(key, value)

  const meta = document.querySelector<HTMLMetaElement>(
    `meta[name="theme-color"][media*="${dark ? 'dark' : 'light'}"]`,
  )
  const bg = dark
    ? (cafe.theme.dark?.background ?? cafe.theme.background)
    : cafe.theme.background
  if (meta) meta.content = bg
}

/** Re-apply when the phone flips between light and dark. */
export function watchColorScheme(): () => void {
  if (typeof window === 'undefined' || !window.matchMedia) return () => {}
  const mq = window.matchMedia('(prefers-color-scheme: dark)')
  const handler = () => applyTheme()
  mq.addEventListener('change', handler)
  return () => mq.removeEventListener('change', handler)
}
