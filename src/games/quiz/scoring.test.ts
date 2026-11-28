import { describe, expect, it } from 'vitest'
import { mulberry32 } from '@/lib/random'
import { quizQuestions } from './questions'
import {
  QUESTIONS_PER_RUN,
  buildQuiz,
  prepareQuestion,
  quizTitle,
  scoreQuiz,
} from './scoring'

describe('the question bank', () => {
  it('has at least 30 questions', () => {
    expect(quizQuestions.length).toBeGreaterThanOrEqual(30)
  })

  it('gives every question four distinct options and a valid answer index', () => {
    for (const q of quizQuestions) {
      expect(q.options).toHaveLength(4)
      expect(new Set(q.options).size).toBe(4)
      expect(q.correct).toBeGreaterThanOrEqual(0)
      expect(q.correct).toBeLessThan(q.options.length)
      expect(q.fact.trim().length).toBeGreaterThan(0)
    }
  })

  it('uses unique ids', () => {
    const ids = quizQuestions.map((q) => q.id)
    expect(new Set(ids).size).toBe(ids.length)
  })
})

describe('prepareQuestion', () => {
  it('keeps the correct index pointing at the same answer after shuffling', () => {
    for (let seed = 0; seed < 100; seed++) {
      const source = quizQuestions[seed % quizQuestions.length]
      const prepared = prepareQuestion(source, mulberry32(seed))
      expect(prepared.options[prepared.correct]).toBe(source.options[source.correct])
      expect([...prepared.options].sort()).toEqual([...source.options].sort())
    }
  })

  it('actually changes the order at least some of the time', () => {
    const source = quizQuestions[0]
    const orders = new Set(
      Array.from({ length: 20 }, (_, s) => prepareQuestion(source, mulberry32(s)).options.join()),
    )
    expect(orders.size).toBeGreaterThan(1)
  })
})

describe('buildQuiz', () => {
  it('returns ten questions with no repeats', () => {
    const run = buildQuiz(QUESTIONS_PER_RUN, mulberry32(5))
    expect(run).toHaveLength(QUESTIONS_PER_RUN)
    expect(new Set(run.map((q) => q.id)).size).toBe(QUESTIONS_PER_RUN)
  })

  it('varies between runs', () => {
    const a = buildQuiz(QUESTIONS_PER_RUN, mulberry32(1)).map((q) => q.id).join()
    const b = buildQuiz(QUESTIONS_PER_RUN, mulberry32(2)).map((q) => q.id).join()
    expect(a).not.toBe(b)
  })

  it('caps at the bank size when asked for more than it has', () => {
    expect(buildQuiz(1000, mulberry32(1))).toHaveLength(quizQuestions.length)
  })
})

describe('scoreQuiz', () => {
  const run = buildQuiz(QUESTIONS_PER_RUN, mulberry32(9))

  it('scores a perfect run', () => {
    expect(scoreQuiz(run.map((q) => q.correct), run)).toBe(10)
  })

  it('scores a blank run', () => {
    expect(scoreQuiz(run.map(() => null), run)).toBe(0)
  })

  it('counts a timeout (null) as wrong, never negative', () => {
    const answers = run.map((q, i) => (i < 4 ? q.correct : null))
    expect(scoreQuiz(answers, run)).toBe(4)
  })

  it('counts a wrong pick as wrong', () => {
    const answers = run.map((q, i) => (i < 3 ? q.correct : (q.correct + 1) % 4))
    expect(scoreQuiz(answers, run)).toBe(3)
  })

  it('ignores answers past the end of the run', () => {
    expect(scoreQuiz([...run.map((q) => q.correct), 0, 0], run)).toBe(10)
  })
})

describe('quizTitle', () => {
  it('uses the documented bands', () => {
    expect(quizTitle(0)).toBe('Tourist')
    expect(quizTitle(3)).toBe('Tourist')
    expect(quizTitle(4)).toBe('Local Guide')
    expect(quizTitle(6)).toBe('Local Guide')
    expect(quizTitle(7)).toBe('Mewari Insider')
    expect(quizTitle(9)).toBe('Mewari Insider')
    expect(quizTitle(10)).toBe('Maharana of Quiz')
  })

  it('scales when the run length changes', () => {
    expect(quizTitle(5, 5)).toBe('Maharana of Quiz')
    expect(quizTitle(0, 0)).toBe('Tourist')
  })
})
