import { sample, shuffle, type Rng } from '@/lib/random'
import { quizQuestions, type QuizQuestion } from './questions'

export const QUESTIONS_PER_RUN = 10
export const SECONDS_PER_QUESTION = 20

/** A question with its options already shuffled for this run. */
export type PreparedQuestion = {
  id: string
  question: string
  options: string[]
  /** Index into the SHUFFLED options. */
  correct: number
  fact: string
}

export function prepareQuestion(q: QuizQuestion, rng: Rng = Math.random): PreparedQuestion {
  const answer = q.options[q.correct]
  const options = shuffle(q.options, rng)
  return { ...q, options, correct: options.indexOf(answer) }
}

/** n random questions from the bank, options shuffled, no repeats. */
export function buildQuiz(
  n: number = QUESTIONS_PER_RUN,
  rng: Rng = Math.random,
  bank: readonly QuizQuestion[] = quizQuestions,
): PreparedQuestion[] {
  return sample(bank, n, rng).map((q) => prepareQuestion(q, rng))
}

/** One point per correct answer. A timeout counts as wrong, never negative. */
export function scoreQuiz(answers: readonly (number | null)[], questions: readonly PreparedQuestion[]): number {
  return questions.reduce((total, q, i) => total + (answers[i] === q.correct ? 1 : 0), 0)
}

export function quizTitle(score: number, total: number = QUESTIONS_PER_RUN): string {
  // Bands are defined on the 0-10 scale and scaled if the run length changes.
  const scaled = total === 0 ? 0 : (score / total) * 10
  if (scaled >= 10) return 'Maharana of Quiz'
  if (scaled >= 7) return 'Mewari Insider'
  if (scaled >= 4) return 'Local Guide'
  return 'Tourist'
}
