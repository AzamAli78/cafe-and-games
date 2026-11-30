import { Suspense, lazy, useEffect, useState } from 'react'
import CafeHero from '@/components/CafeHero'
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

/**
 * Portrait artwork sized for the arch frame on each card. Both pieces use
 * the cafe's own palette variables, so a re-brand recolours them for free.
 */
const WordArt = (
  <svg viewBox="0 0 80 108" className="h-full w-full" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <rect width="80" height="108" fill="rgb(var(--c-primary) / 0.14)" />
    <circle cx="40" cy="14" r="9" fill="rgb(var(--c-accent) / 0.5)" />
    {/* a guest holding the phone to their forehead */}
    <circle cx="36" cy="62" r="19" fill="rgb(var(--c-primary) / 0.32)" />
    <path d="M17 108c0-12 8.5-20 19-20s19 8 19 20z" fill="rgb(var(--c-primary) / 0.32)" />
    <rect x="22" y="22" width="28" height="18" rx="3.5" fill="rgb(var(--c-card))" stroke="rgb(var(--c-primary) / 0.75)" strokeWidth="2" />
    <path d="M28 29h16M28 34h10" stroke="rgb(var(--c-primary))" strokeWidth="2.6" strokeLinecap="round" />
    {/* little "they're acting it out" marks */}
    <path d="M9 44c-4 4-4 14 0 18M66 48c4 4 4 12 0 16" stroke="rgb(var(--c-primary) / 0.45)" strokeWidth="2.6" strokeLinecap="round" fill="none" />
  </svg>
)

const QuizArt = (
  <svg viewBox="0 0 80 108" className="h-full w-full" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <rect width="80" height="108" fill="rgb(var(--c-accent) / 0.16)" />
    {/* a jharokha window with the question inside it */}
    <path
      d="M16 100V46c0-13 8-21 13-15 3.5 3.5 6-1 11-13 5 12 7.5 16.5 11 13 5-6 13 2 13 15v54z"
      fill="rgb(var(--c-card))"
      stroke="rgb(var(--c-primary) / 0.6)"
      strokeWidth="2.4"
      strokeLinejoin="round"
    />
    <text
      x="40"
      y="80"
      textAnchor="middle"
      fontSize="38"
      fontWeight="700"
      fontFamily="Fraunces, Georgia, serif"
      fill="rgb(var(--c-primary))"
    >
      ?
    </text>
    <circle cx="40" cy="20" r="3.4" fill="rgb(var(--c-primary) / 0.5)" />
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
      <CafeHero table={table} />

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
                className="card-surface focus-ring flex w-full items-stretch gap-3.5 overflow-hidden p-3 text-left transition-transform duration-150 active:scale-[0.985]"
              >
                <span className="arch block h-[104px] w-[78px] shrink-0 overflow-hidden [@media(max-height:460px)]:h-[72px] [@media(max-height:460px)]:w-[56px]">
                  {c.art}
                </span>

                <span className="flex min-w-0 flex-1 flex-col justify-center">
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
                  <span className="btn-primary mt-2.5 self-start px-5 py-2 text-[14px]">
                    {t('play')}
                  </span>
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
