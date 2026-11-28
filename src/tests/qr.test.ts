import { describe, expect, it } from 'vitest'
import { parseTables, tableUrl } from '../../scripts/qr.mjs'
import { parseTableNumber } from '@/lib/table'

describe('parseTables', () => {
  it('expands a range', () => {
    expect(parseTables('1-5')).toEqual([1, 2, 3, 4, 5])
  })

  it('takes a single table', () => {
    expect(parseTables('7')).toEqual([7])
  })

  it('mixes lists and ranges, sorted and de-duplicated', () => {
    expect(parseTables('3,1,8-10,3')).toEqual([1, 3, 8, 9, 10])
  })

  it('tolerates spaces', () => {
    expect(parseTables(' 1 , 4 - 6 ')).toEqual([1, 4, 5, 6])
  })

  it('rejects nonsense instead of printing wrong codes', () => {
    expect(() => parseTables('')).toThrow()
    expect(() => parseTables('0')).toThrow()
    expect(() => parseTables('5-2')).toThrow()
    expect(() => parseTables('a-b')).toThrow()
    expect(() => parseTables('1;2')).toThrow()
  })
})

describe('tableUrl', () => {
  it('appends the table parameter', () => {
    expect(tableUrl('https://cafe.example.com', 5)).toBe('https://cafe.example.com/?t=5')
  })

  it('does not double the slash when the base already ends in one', () => {
    expect(tableUrl('https://cafe.example.com/', 5)).toBe('https://cafe.example.com/?t=5')
  })

  it('keeps an existing path and other parameters', () => {
    expect(tableUrl('https://cafe.example.com/menu?lang=en', 2)).toBe(
      'https://cafe.example.com/menu?lang=en&t=2',
    )
  })

  it('replaces a table number that is already there', () => {
    expect(tableUrl('https://cafe.example.com/?t=1', 9)).toBe('https://cafe.example.com/?t=9')
  })

  /** The whole point: what the script writes is what the app reads back. */
  it('round-trips through the app parser', () => {
    for (const n of parseTables('1-12')) {
      expect(parseTableNumber(tableUrl('https://cafe.example.com', n))).toBe(n)
    }
  })
})
