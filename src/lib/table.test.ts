import { describe, expect, it } from 'vitest'
import { parseTableNumber } from './table'

describe('parseTableNumber', () => {
  it('reads t from a query string', () => {
    expect(parseTableNumber('?t=5')).toBe(5)
    expect(parseTableNumber('t=12')).toBe(12)
  })

  it('reads t from a full URL', () => {
    expect(parseTableNumber('https://cafe.example.com/?t=7')).toBe(7)
    expect(parseTableNumber('https://cafe.example.com/menu?foo=1&t=23&bar=2')).toBe(23)
  })

  it('accepts the long form "table"', () => {
    expect(parseTableNumber('?table=9')).toBe(9)
  })

  it('accepts a bare number', () => {
    expect(parseTableNumber('3')).toBe(3)
    expect(parseTableNumber(' 3 ')).toBe(3)
  })

  it('returns null when the table is missing', () => {
    expect(parseTableNumber('')).toBeNull()
    expect(parseTableNumber(null)).toBeNull()
    expect(parseTableNumber(undefined)).toBeNull()
    expect(parseTableNumber('?x=1')).toBeNull()
    expect(parseTableNumber('?t=')).toBeNull()
  })

  it('rejects anything that is not a plain table number', () => {
    expect(parseTableNumber('?t=5a')).toBeNull()
    expect(parseTableNumber('?t=-2')).toBeNull()
    expect(parseTableNumber('?t=1.5')).toBeNull()
    expect(parseTableNumber('?t=0')).toBeNull()
    expect(parseTableNumber('?t=1000')).toBeNull()
    expect(parseTableNumber('?t=<script>')).toBeNull()
    expect(parseTableNumber('?t=٥')).toBeNull()
  })

  it('keeps the boundaries', () => {
    expect(parseTableNumber('?t=1')).toBe(1)
    expect(parseTableNumber('?t=999')).toBe(999)
  })
})
