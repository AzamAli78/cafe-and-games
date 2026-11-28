import { sample, type Rng } from '@/lib/random'

/**
 * Pure timing/state logic for one round of "Guess the Word".
 *
 * Everything is derived from a start timestamp rather than a counted interval,
 * so a throttled or backgrounded tab resumes on the correct word instead of
 * drifting behind.
 */

export const WORDS_PER_ROUND = 5
export const WORD_MS = 10_000
/** Tick + light vibration once the last 3 seconds of a word begin. */
export const WARN_MS = 3_000

export type Round = {
  words: string[]
  startedAt: number
}

export type Progress = {
  /** 0-based word index, clamped to the last word once the round is over. */
  index: number
  /** Milliseconds left on the current word (0 when finished). */
  remainingMs: number
  /** 0 -> just shown, 1 -> about to change. Drives the countdown ring. */
  fraction: number
  /** True once all WORDS_PER_ROUND words have had their full time. */
  finished: boolean
  /** True during the last WARN_MS of a word (and not finished). */
  warning: boolean
}

export function createRound(
  pool: readonly string[],
  startedAt: number,
  rng: Rng = Math.random,
  count: number = WORDS_PER_ROUND,
): Round {
  // sample() shuffles then slices, so a word never repeats inside a round.
  return { words: sample(pool, count, rng), startedAt }
}

export function progressAt(
  round: Round,
  now: number,
  wordMs: number = WORD_MS,
  warnMs: number = WARN_MS,
): Progress {
  const total = round.words.length
  const elapsed = Math.max(0, now - round.startedAt)
  const rawIndex = Math.floor(elapsed / wordMs)

  if (rawIndex >= total) {
    return { index: total - 1, remainingMs: 0, fraction: 1, finished: true, warning: false }
  }

  const intoWord = elapsed - rawIndex * wordMs
  const remainingMs = wordMs - intoWord
  return {
    index: rawIndex,
    remainingMs,
    fraction: intoWord / wordMs,
    finished: false,
    warning: remainingMs <= warnMs,
  }
}

/** Score band titles for the recap screen. */
export function wordRoundTitle(score: number, total: number = WORDS_PER_ROUND): string {
  const ratio = total === 0 ? 0 : score / total
  if (ratio >= 1) return 'Telepathic'
  if (ratio >= 0.8) return 'Mind Reader'
  if (ratio >= 0.6) return 'Sharp Guesser'
  if (ratio >= 0.4) return 'Getting Warm'
  if (ratio > 0) return 'Slow Start'
  return 'Blank Stare'
}

export function countCorrect(flags: readonly boolean[]): number {
  return flags.reduce((n, f) => n + (f ? 1 : 0), 0)
}
