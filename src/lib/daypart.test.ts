import { describe, expect, it } from 'vitest'
import { daypartAt, skyFor, skyVars, type Daypart } from './daypart'

/** Local noon-safe date at a given hour. */
function at(hour: number): Date {
  const d = new Date(2026, 0, 15, hour, 30, 0)
  return d
}

const ALL: Daypart[] = ['dawn', 'day', 'dusk', 'night']

describe('daypartAt', () => {
  it('opens into dawn at 5am and holds it through the morning', () => {
    expect(daypartAt(at(5))).toBe('dawn')
    expect(daypartAt(at(8))).toBe('dawn')
    expect(daypartAt(at(10))).toBe('dawn')
  })

  it('turns over to day at 11', () => {
    expect(daypartAt(at(11))).toBe('day')
    expect(daypartAt(at(16))).toBe('day')
  })

  it('catches the golden hour between 5pm and 8pm', () => {
    expect(daypartAt(at(17))).toBe('dusk')
    expect(daypartAt(at(19))).toBe('dusk')
  })

  it('is night from 8pm until dawn, wrapping past midnight', () => {
    expect(daypartAt(at(20))).toBe('night')
    expect(daypartAt(at(23))).toBe('night')
    expect(daypartAt(at(0))).toBe('night')
    expect(daypartAt(at(4))).toBe('night')
  })

  it('covers all 24 hours with no gaps', () => {
    for (let h = 0; h < 24; h += 1) {
      expect(ALL).toContain(daypartAt(at(h)))
    }
  })

  it('defaults to now when called with no argument', () => {
    expect(ALL).toContain(daypartAt())
  })
})

describe('skyFor', () => {
  it('gives every daypart three gradient stops', () => {
    for (const part of ALL) {
      expect(skyFor(part).stops).toHaveLength(3)
    }
  })

  it('uses valid hex colours throughout', () => {
    const hex = /^#[0-9a-f]{6}$/i
    for (const part of ALL) {
      const sky = skyFor(part)
      for (const stop of sky.stops) expect(stop).toMatch(hex)
      expect(sky.disc).toMatch(hex)
      expect(sky.water).toMatch(hex)
    }
  })

  it('greets differently in the morning than in the evening', () => {
    expect(skyFor('dawn').greeting).toBe('greet_morning')
    expect(skyFor('day').greeting).toBe('greet_afternoon')
    expect(skyFor('dusk').greeting).toBe('greet_evening')
  })

  it('gives each daypart its own sky, so the change is actually visible', () => {
    const seen = new Set(ALL.map((p) => skyFor(p).stops.join()))
    expect(seen.size).toBe(ALL.length)
  })
})

describe('skyVars', () => {
  it('emits the five custom properties the artwork paints with', () => {
    expect(Object.keys(skyVars('dusk')).sort()).toEqual([
      '--sky-1',
      '--sky-2',
      '--sky-3',
      '--sky-disc',
      '--sky-water',
    ])
  })

  it('passes the stops through in order', () => {
    const sky = skyFor('night')
    const vars = skyVars('night')
    expect(vars['--sky-1']).toBe(sky.stops[0])
    expect(vars['--sky-2']).toBe(sky.stops[1])
    expect(vars['--sky-3']).toBe(sky.stops[2])
  })
})
