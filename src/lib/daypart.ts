/**
 * Time of day drives the sky behind the arrival screen and the menu hero.
 *
 * A guest scanning the QR at 7pm sees the Pichola sunset; the same table at
 * 8am gets morning haze. It is the one thing in the demo an owner cannot get
 * from a printed menu, and it costs nothing but a few CSS variables.
 *
 * Deliberately NOT applied to --c-bg or --c-text: those stay exactly as the
 * cafe config sets them, so text contrast can never drift with the clock.
 */

export type Daypart = 'dawn' | 'day' | 'dusk' | 'night'

export type Sky = {
  /** Three stops, top to bottom, behind the skyline silhouette. */
  stops: [string, string, string]
  /** Colour of the sun/moon disc. */
  disc: string
  /** Water colour under the horizon. */
  water: string
  /** Greeting key in the i18n table. */
  greeting: 'greet_morning' | 'greet_afternoon' | 'greet_evening' | 'greet_night'
}

/**
 * Hour boundaries are the ones a cafe actually feels, not astronomical ones:
 * dawn is the opening-up hour, dusk is the golden hour people photograph.
 */
export function daypartAt(date: Date = new Date()): Daypart {
  const h = date.getHours()
  if (h >= 5 && h < 11) return 'dawn'
  if (h >= 11 && h < 17) return 'day'
  if (h >= 17 && h < 20) return 'dusk'
  return 'night'
}

const SKIES: Record<Daypart, Sky> = {
  dawn: {
    stops: ['#8fb4d4', '#f6c79a', '#f3dcc0'],
    disc: '#fff4d6',
    water: '#b9a489',
    greeting: 'greet_morning',
  },
  day: {
    stops: ['#7cb9db', '#c8e0e3', '#f3e4c6'],
    disc: '#fffaf0',
    water: '#7ea7b8',
    greeting: 'greet_afternoon',
  },
  dusk: {
    stops: ['#243463', '#b9503c', '#f6b45c'],
    disc: '#ffe3a0',
    water: '#43304f',
    greeting: 'greet_evening',
  },
  night: {
    stops: ['#121a3a', '#1e2a52', '#33406b'],
    disc: '#e8edff',
    water: '#141b33',
    greeting: 'greet_night',
  },
}

export function skyFor(part: Daypart): Sky {
  return SKIES[part]
}

/** The sky as CSS custom properties, for whoever wants to paint with it. */
export function skyVars(part: Daypart): Record<string, string> {
  const s = SKIES[part]
  return {
    '--sky-1': s.stops[0],
    '--sky-2': s.stops[1],
    '--sky-3': s.stops[2],
    '--sky-disc': s.disc,
    '--sky-water': s.water,
  }
}
