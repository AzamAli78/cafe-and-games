import { describe, expect, it } from 'vitest'
import { cafe } from '@/config/cafe.config'
import { hexToRgbTriplet, resolveTheme } from './theme'

describe('hexToRgbTriplet', () => {
  it('converts six-digit hex', () => {
    expect(hexToRgbTriplet('#8b4a2a')).toBe('139 74 42')
    expect(hexToRgbTriplet('8b4a2a')).toBe('139 74 42')
    expect(hexToRgbTriplet('#FFFFFF')).toBe('255 255 255')
    expect(hexToRgbTriplet('#000000')).toBe('0 0 0')
  })

  it('expands shorthand hex', () => {
    expect(hexToRgbTriplet('#fff')).toBe('255 255 255')
    expect(hexToRgbTriplet('#f00')).toBe('255 0 0')
  })

  it('falls back to black rather than emitting invalid CSS', () => {
    expect(hexToRgbTriplet('not-a-colour')).toBe('0 0 0')
    expect(hexToRgbTriplet('#12345')).toBe('0 0 0')
  })
})

describe('resolveTheme', () => {
  const base = {
    primary: '#8b4a2a',
    accent: '#c68c38',
    background: '#fdf8f1',
    text: '#1f1b16',
  }

  it('derives card, muted and line when the owner leaves them out', () => {
    const vars = resolveTheme(base, base)
    for (const key of ['--c-card', '--c-muted', '--c-line']) {
      expect(vars[key]).toMatch(/^\d+ \d+ \d+$/)
    }
  })

  it('prefers explicit values over derived ones', () => {
    const vars = resolveTheme({ ...base, card: '#123456' }, base)
    expect(vars['--c-card']).toBe('18 52 86')
  })

  it('fills gaps in a partial dark override from the light theme', () => {
    const vars = resolveTheme({ background: '#1a1613' }, base)
    expect(vars['--c-bg']).toBe('26 22 19')
    expect(vars['--c-primary']).toBe('139 74 42')
  })

  it('puts white on a dark brand colour and near-black on a light one', () => {
    expect(resolveTheme({ ...base, primary: '#2b1a10' }, base)['--c-on-primary']).toBe(
      '255 255 255',
    )
    expect(resolveTheme({ ...base, primary: '#f4e3a1' }, base)['--c-on-primary']).toBe('26 22 19')
  })

  it('produces usable variables for the shipped config, light and dark', () => {
    for (const theme of [cafe.theme, { ...cafe.theme, ...cafe.theme.dark }]) {
      for (const value of Object.values(resolveTheme(theme, cafe.theme))) {
        expect(value).toMatch(/^\d{1,3} \d{1,3} \d{1,3}$/)
      }
    }
  })
})
