import { describe, expect, it } from 'vitest'
import { mulberry32 } from '@/lib/random'
import {
  WARN_MS,
  WORDS_PER_ROUND,
  WORD_MS,
  countCorrect,
  createRound,
  progressAt,
  wordRoundTitle,
} from './roundMachine'

const pool = Array.from({ length: 30 }, (_, i) => `word-${i}`)

describe('createRound', () => {
  it('deals exactly five words', () => {
    const round = createRound(pool, 0, mulberry32(1))
    expect(round.words).toHaveLength(WORDS_PER_ROUND)
  })

  it('never repeats a word inside a round', () => {
    for (let seed = 0; seed < 50; seed++) {
      const round = createRound(pool, 0, mulberry32(seed))
      expect(new Set(round.words).size).toBe(round.words.length)
    }
  })

  it('draws from the given pool only', () => {
    const round = createRound(pool, 0, mulberry32(7))
    for (const w of round.words) expect(pool).toContain(w)
  })

  it('gives different rounds for different seeds', () => {
    const a = createRound(pool, 0, mulberry32(1)).words.join()
    const b = createRound(pool, 0, mulberry32(2)).words.join()
    expect(a).not.toBe(b)
  })

  it('does not blow up when the pool is smaller than a round', () => {
    const round = createRound(['only', 'two'], 0, mulberry32(3))
    expect(round.words).toHaveLength(2)
  })
})

describe('progressAt', () => {
  const round = createRound(pool, 1_000_000, mulberry32(42))
  const at = (ms: number) => progressAt(round, 1_000_000 + ms)

  it('starts on the first word with a full clock', () => {
    const p = at(0)
    expect(p.index).toBe(0)
    expect(p.remainingMs).toBe(WORD_MS)
    expect(p.fraction).toBe(0)
    expect(p.finished).toBe(false)
  })

  it('holds each word for exactly ten seconds', () => {
    expect(at(WORD_MS - 1).index).toBe(0)
    expect(at(WORD_MS).index).toBe(1)
    expect(at(2 * WORD_MS - 1).index).toBe(1)
    expect(at(2 * WORD_MS).index).toBe(2)
  })

  it('derives the index from the timestamp, so a throttled tab catches up', () => {
    // Tab slept through words 2 and 3 entirely.
    const p = at(3.5 * WORD_MS)
    expect(p.index).toBe(3)
    expect(p.remainingMs).toBe(WORD_MS / 2)
  })

  it('flags the warning window only in the last three seconds', () => {
    expect(at(WORD_MS - WARN_MS - 1).warning).toBe(false)
    expect(at(WORD_MS - WARN_MS).warning).toBe(true)
    expect(at(WORD_MS - 1).warning).toBe(true)
  })

  it('finishes after the fifth word has had its full time', () => {
    expect(at(WORDS_PER_ROUND * WORD_MS - 1).finished).toBe(false)
    const end = at(WORDS_PER_ROUND * WORD_MS)
    expect(end.finished).toBe(true)
    expect(end.remainingMs).toBe(0)
    expect(end.warning).toBe(false)
    expect(end.index).toBe(WORDS_PER_ROUND - 1)
  })

  it('stays finished long after the round ends', () => {
    expect(at(60 * WORD_MS).finished).toBe(true)
  })

  it('treats a clock that went backwards as the round start', () => {
    const p = progressAt(round, 0)
    expect(p.index).toBe(0)
    expect(p.remainingMs).toBe(WORD_MS)
  })

  it('moves the fraction from 0 to 1 across a word', () => {
    expect(at(WORD_MS / 4).fraction).toBeCloseTo(0.25)
    expect(at(WORD_MS / 2).fraction).toBeCloseTo(0.5)
  })
})

describe('scoring', () => {
  it('counts the ticked words', () => {
    expect(countCorrect([true, false, true, true, false])).toBe(3)
    expect(countCorrect([])).toBe(0)
    expect(countCorrect([false, false])).toBe(0)
  })

  it('gives a title for every score', () => {
    expect(wordRoundTitle(0)).toBe('Blank Stare')
    expect(wordRoundTitle(1)).toBe('Slow Start')
    expect(wordRoundTitle(2)).toBe('Getting Warm')
    expect(wordRoundTitle(3)).toBe('Sharp Guesser')
    expect(wordRoundTitle(4)).toBe('Mind Reader')
    expect(wordRoundTitle(5)).toBe('Telepathic')
  })

  it('scales the bands for a shorter round', () => {
    expect(wordRoundTitle(2, 2)).toBe('Telepathic')
    expect(wordRoundTitle(0, 0)).toBe('Blank Stare')
  })
})
