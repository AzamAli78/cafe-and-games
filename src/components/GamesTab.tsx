import { Suspense, lazy, useEffect, useState } from 'react'
import Header from '@/components/Header'
import { useLang } from '@/lib/i18n'
import { track, withTable } from '@/lib/analytics'
import { unlockAudio } from '@/lib/sound'

const WordGame = lazy(() => import('@/games/word/WordGame'))
const QuizGame = lazy(() => import('@/games/quiz/QuizGame'))

export type GameId = 'word' | 'quiz'

type Card = {
  id: GameId
  name: string
  blurb: string
  minutes: string
  art: JSX.Element
}

const WordArt = (
  <svg viewBox="0 0 320 78" className="h-full w-full" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <rect width="320" height="78" fill="rgb(var(--c-primary) / 0.12)" />
    <circle cx="44" cy="58" r="13" fill="rgb(var(--c-accent) / 0.85)" />
    <circle cx="276" cy="56" r="11" fill="rgb(var(--c-primary) / 0.35)" />
    <rect x="104" y="14" width="112" height="46" rx="9" fill="rgb(var(--c-card))" stroke="rgb(var(--c-primary) / 0.5)" strokeWidth="2.5" />
    <path d="M122 32h76M122 44h48" stroke="rgb(var(--c-primary))" strokeWidth="5" strokeLinecap="round" />
    <path d="M86 24c-6 6-6 24 0 30M234 24c6 6 6 24 0 30" stroke="rgb(var(--c-primary) / 0.4)" strokeWidth="3" strokeLinecap="round" fill="none" />
  </svg>
)

const QuizArt = (
  <svg viewBox="0 0 320 78" className="h-full w-full" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <rect width="320" height="78" fill="rgb(var(--c-accent) / 0.16)" />
    <path d="M0 62h320" stroke="rgb(var(--c-primary) / 0.25)" strokeWidth="3" />
    <path d="M96 62V36l20-13 20 13v26z" fill="rgb(var(--c-card))" stroke="rgb(var(--c-primary) / 0.5)" strokeWidth="2.5" />
    <path d="M150 62V28l26-17 26 17v34z" fill="rgb(var(--c-primary) / 0.18)" stroke="rgb(var(--c-primary) / 0.5)" strokeWidth="2.5" />
    <path d="M214 62V40l16-10 16 10v22z" fill="rgb(var(--c-card))" stroke="rgb(var(--c-primary) / 0.5)" strokeWidth="2.5" />
    <circle cx="176" cy="14" r="6" fill="rgb(var(--c-accent))" />
    <path d="M176 40v9M176 54v.01" stroke="rgb(var(--c-primary))" strokeWidth="4" strokeLinecap="round" />
    <path d="M40 66c10-5 18-5 28 0" stroke="rgb(var(--c-primary) / 0.3)" strokeWidth="3" strokeLinecap="round" fill="none" />
    <path d="M254 66c10-5 18-5 28 0" stroke="rgb(var(--c-primary) / 0.3)" strokeWidth="3" strokeLinecap="round" fill="none" />
  </svg>
)

export default function GamesTab({
  table,
  onGameOpenChange,
}: {
  table: number | null
  onGameOpenChange: (open: boolean) => void
}) {
  const { t } = useLang()
  const [active, setActive] = useState<GameId | null>(null)

  useEffect(() => {
    onGameOpenChange(active !== null)
  }, [active, onGameOpenChange])

  const cards: Card[] = [
    {
      id: 'word',
      name: 'Guess the Word',
      blurb: 'Phone on your forehead. Friends act, you guess.',
      minutes: `2 ${t('minutes_short')}`,
      art: WordArt,
    },
    {
      id: 'quiz',
      name: 'Udaipur City Quiz',
      blurb: '10 questions about the city of lakes.',
      minutes: `3 ${t('minutes_short')}`,
      art: QuizArt,
    },
  ]

  const open = (id: GameId) => {
    void unlockAudio() // iOS: first AudioContext must come from a tap
    track('game_started', withTable({ game: id }))
    setActive(id)
  }

  if (active) {
    const back = () => setActive(null)
    const switchGame = () => setActive(null)
    return (
      <Suspense
        fallback={
          <div className="flex min-h-[60svh] w-full items-center justify-center text-muted">
            Loading…
          </div>
        }
      >
        {active === 'word' && <WordGame onExit={back} onAnotherGame={switchGame} />}
        {active === 'quiz' && <QuizGame onExit={back} onAnotherGame={switchGame} />}
      </Suspense>
    )
  }

  return (
    <div className="w-full">
      <div className="sticky top-0 z-30 border-b border-line bg-surface/92 backdrop-blur-md">
        <Header table={table} />
      </div>

      {/* On a short landscape screen the intro costs more than it says, so the
          subtitle goes and the banners shrink — the three cards stay reachable. */}
      <div className="mx-auto w-full max-w-screen-sm px-4 pt-5 [@media(max-height:460px)]:pt-3 animate-fade-up">
        <h2 className="font-display text-[22px] font-bold [@media(max-height:460px)]:text-[18px]">
          While you wait…
        </h2>
        <p className="mt-1 text-[14px] text-muted [@media(max-height:460px)]:hidden">
          Two quick games. Nothing to install, nothing to sign up for.
        </p>

        <ul className="mt-4 space-y-3.5 [@media(max-height:460px)]:mt-3 [@media(max-height:460px)]:space-y-2.5">
          {cards.map((c, i) => (
            <li key={c.id} style={{ animationDelay: `${i * 60}ms` }} className="animate-fade-up">
              <button
                type="button"
                onClick={() => open(c.id)}
                className="card-surface focus-ring block w-full overflow-hidden text-left transition-transform duration-150 active:scale-[0.985]"
              >
                <span className="block h-[78px] w-full overflow-hidden [@media(max-height:460px)]:h-[48px]">
                  {c.art}
                </span>
                <span className="flex items-end gap-3 p-3.5">
                  <span className="min-w-0 flex-1">
                    <span className="block font-display text-[18px] font-bold leading-tight">
                      {c.name}
                    </span>
                    <span className="mt-1 block text-[13px] leading-snug text-muted">{c.blurb}</span>
                    <span className="mt-1.5 inline-flex items-center gap-1 text-[11.5px] font-semibold text-muted">
                      <svg viewBox="0 0 24 24" fill="none" className="h-3.5 w-3.5" aria-hidden="true">
                        <circle cx="12" cy="12" r="8.5" stroke="currentColor" strokeWidth="1.8" />
                        <path d="M12 7.5V12l3 2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                      </svg>
                      {c.minutes}
                    </span>
                  </span>
                  <span className="btn-primary shrink-0 px-5 py-2.5 text-[14.5px]">{t('play')}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>

        <p className="mb-8 mt-6 text-center text-[11.5px] text-muted">
          No sign-up, no personal data. Scores stay on this phone.
        </p>
      </div>
    </div>
  )
}
