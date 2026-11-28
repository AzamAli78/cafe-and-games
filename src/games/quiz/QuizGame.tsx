import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import GameShell from '@/components/GameShell'
import ResultsScreen from '@/components/ResultsScreen'
import { useWakeLock } from '@/lib/hooks'
import { buzz, correct as correctSound, tick, wrong as wrongSound } from '@/lib/sound'
import {
  QUESTIONS_PER_RUN,
  SECONDS_PER_QUESTION,
  buildQuiz,
  quizTitle,
  scoreQuiz,
  type PreparedQuestion,
} from './scoring'

const GAME_NAME = 'Udaipur City Quiz'
const TIMER_KEY = 'cafeqr.quiz.timer'

export default function QuizGame({
  onExit,
  onAnotherGame,
}: {
  onExit: () => void
  onAnotherGame: () => void
}) {
  const [questions, setQuestions] = useState<PreparedQuestion[]>(() => buildQuiz())
  const [step, setStep] = useState(0)
  const [answers, setAnswers] = useState<(number | null)[]>(() =>
    Array.from({ length: QUESTIONS_PER_RUN }, () => null),
  )
  const [picked, setPicked] = useState<number | null>(null)
  const [done, setDone] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [timerOn, setTimerOn] = useState(() => {
    try {
      return localStorage.getItem(TIMER_KEY) !== '0'
    } catch {
      return true
    }
  })
  const [remaining, setRemaining] = useState(SECONDS_PER_QUESTION)

  const startedAt = useRef(Date.now())
  const warned = useRef(false)

  useWakeLock(!done)

  const q = questions[step]
  const revealed = picked !== null

  // Side effects stay out of the state updater so StrictMode's double-invoke
  // cannot fire the sound or record the answer twice.
  const lockedStep = useRef(-1)
  const answer = useCallback(
    (choice: number | null) => {
      if (lockedStep.current === step) return
      lockedStep.current = step
      setAnswers((a) => {
        const next = a.slice()
        next[step] = choice
        return next
      })
      if (choice !== null && choice === questions[step]?.correct) {
        correctSound()
        buzz(14)
      } else {
        wrongSound()
        buzz([12, 50, 12])
      }
      setPicked(choice ?? -1)
    },
    [step, questions],
  )

  // Per-question countdown, driven off a timestamp so throttling cannot stall it.
  useEffect(() => {
    if (done || revealed || !timerOn) return
    startedAt.current = Date.now()
    warned.current = false
    let raf = 0
    const loop = () => {
      const left = SECONDS_PER_QUESTION - (Date.now() - startedAt.current) / 1000
      setRemaining(Math.max(0, left))
      if (left <= 3 && !warned.current) {
        warned.current = true
        tick()
      }
      if (left <= 0) {
        answer(null) // ran out — counts as wrong
        return
      }
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [step, done, revealed, timerOn, answer])

  const next = () => {
    if (step + 1 >= questions.length) {
      setDone(true)
      return
    }
    setStep((s) => s + 1)
    setPicked(null)
    setRemaining(SECONDS_PER_QUESTION)
  }

  const restart = () => {
    lockedStep.current = -1
    setQuestions(buildQuiz())
    setAnswers(Array.from({ length: QUESTIONS_PER_RUN }, () => null))
    setStep(0)
    setPicked(null)
    setRemaining(SECONDS_PER_QUESTION)
    setDone(false)
  }

  const score = useMemo(() => scoreQuiz(answers, questions), [answers, questions])

  if (done) {
    return (
      <GameShell title={GAME_NAME} onBack={onExit}>
        <ResultsScreen
          gameName={GAME_NAME}
          scoreLabel={`${score}/${questions.length}`}
          title={quizTitle(score, questions.length)}
          subtitle={
            score === questions.length
              ? 'A clean sweep. Nothing left to teach you.'
              : 'A fresh set of questions every run.'
          }
          ratio={questions.length ? score / questions.length : 0}
          onPlayAgain={restart}
          onAnotherGame={onAnotherGame}
        />
      </GameShell>
    )
  }

  if (!q) return null

  const pct = timerOn ? remaining / SECONDS_PER_QUESTION : 1

  return (
    <GameShell title={GAME_NAME} onBack={onExit}>
      <div className="mx-auto w-full max-w-screen-sm px-4 py-4">
        {/* Progress + timer */}
        <div className="flex items-center gap-3">
          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-line">
            <div
              className="h-full rounded-full bg-primary transition-[width] duration-300"
              style={{ width: `${((step + (revealed ? 1 : 0)) / questions.length) * 100}%` }}
            />
          </div>
          <span className="text-[12.5px] font-semibold tabular-nums text-muted">
            {step + 1}/{questions.length}
          </span>
          <button
            type="button"
            onClick={() => setSettingsOpen((o) => !o)}
            aria-expanded={settingsOpen}
            aria-label="Quiz settings"
            className="tap focus-ring -mr-2 inline-flex items-center justify-center rounded-full text-muted"
          >
            <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5" aria-hidden="true">
              <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="1.8" />
              <path
                d="M12 3.5v2M12 18.5v2M3.5 12h2M18.5 12h2M6 6l1.4 1.4M16.6 16.6 18 18M18 6l-1.4 1.4M7.4 16.6 6 18"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </div>

        {settingsOpen && (
          <label className="card-surface mt-3 flex items-center gap-3 p-3.5 animate-fade-up">
            <input
              type="checkbox"
              checked={timerOn}
              onChange={(e) => {
                setTimerOn(e.target.checked)
                try {
                  localStorage.setItem(TIMER_KEY, e.target.checked ? '1' : '0')
                } catch {
                  /* private mode */
                }
              }}
              className="h-5 w-5 accent-[rgb(var(--c-primary))]"
            />
            <span className="flex-1 text-[14px] font-semibold">
              {SECONDS_PER_QUESTION}-second timer per question
            </span>
          </label>
        )}

        {timerOn && !revealed && (
          <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-line" aria-hidden="true">
            <div
              className={`h-full rounded-full ${remaining <= 5 ? 'bg-accent' : 'bg-primary/60'}`}
              style={{ width: `${pct * 100}%` }}
            />
          </div>
        )}

        {/* Question */}
        <h2 key={q.id} className="animate-slide-in mt-5 font-display text-[22px] font-bold leading-snug">
          {q.question}
        </h2>

        {/* Options */}
        <ul className="mt-4 space-y-2.5">
          {q.options.map((opt, i) => {
            const isCorrect = i === q.correct
            const isPicked = picked === i
            let cls = 'border-line bg-card'
            if (revealed && isCorrect) cls = 'border-veg bg-veg/12'
            else if (revealed && isPicked) cls = 'border-nonveg bg-nonveg/10'
            else if (revealed) cls = 'border-line bg-card opacity-60'
            return (
              <li key={opt}>
                <button
                  type="button"
                  disabled={revealed}
                  onClick={() => answer(i)}
                  className={`focus-ring flex w-full items-center gap-3 rounded-xl2 border p-4 text-left transition-colors ${cls}`}
                >
                  <span
                    aria-hidden="true"
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-[13px] font-bold ${
                      revealed && isCorrect
                        ? 'border-veg bg-veg text-white'
                        : revealed && isPicked
                          ? 'border-nonveg bg-nonveg text-white'
                          : 'border-line text-muted'
                    }`}
                  >
                    {revealed && isCorrect ? '✓' : revealed && isPicked ? '✕' : 'ABCD'[i]}
                  </span>
                  <span className="text-[15.5px] font-medium leading-snug">{opt}</span>
                </button>
              </li>
            )
          })}
        </ul>

        {/* Feedback */}
        {revealed && (
          <div className="animate-fade-up mt-4 rounded-xl2 border border-line bg-card p-4">
            <p className="font-display text-[16px] font-bold">
              {picked === q.correct ? 'Correct!' : picked === -1 ? "Time's up" : 'Not quite'}
            </p>
            <p className="mt-1 text-[13.5px] leading-snug text-muted">{q.fact}</p>
            <button type="button" onClick={next} className="btn-primary focus-ring mt-3 w-full py-3">
              {step + 1 >= questions.length ? 'See my score' : 'Next question'}
            </button>
          </div>
        )}

        <div className="h-8" />
      </div>
    </GameShell>
  )
}
