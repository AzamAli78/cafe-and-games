import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import GameShell from '@/components/GameShell'
import Countdown from '@/components/Countdown'
import ResultsScreen from '@/components/ResultsScreen'
import SoundToggle from '@/components/SoundToggle'
import { useLandscapeLock, useWakeLock } from '@/lib/hooks'
import { buzz, swoosh, tick, unlockAudio } from '@/lib/sound'
import { useLang } from '@/lib/i18n'
import { wordCategories, type WordCategory } from './words'
import {
  WARN_MS,
  WORDS_PER_ROUND,
  WORD_MS,
  countCorrect,
  createRound,
  progressAt,
  wordRoundTitle,
  type Round,
} from './roundMachine'

type Phase = 'pick' | 'brief' | 'countdown' | 'play' | 'recap' | 'results'

const GAME_NAME = 'Guess the Word'

/**
 * Words run from one syllable ("Cow") to long film titles. Size the type off
 * the longest unbreakable token so nothing ever spills past the screen edge,
 * then cap it so short words stay readable from across the table.
 */
function wordFontSize(word: string): string {
  const longest = word.split(/\s+/).reduce((n, part) => Math.max(n, part.length), 1)
  return `clamp(26px, min(26vh, calc(92vw / ${longest} * 1.55)), 112px)`
}


type OrientationPermission = typeof DeviceOrientationEvent & {
  requestPermission?: () => Promise<'granted' | 'denied'>
}

export default function WordGame({
  onExit,
  onAnotherGame,
}: {
  onExit: () => void
  onAnotherGame: () => void
}) {
  const { t } = useLang()
  const [phase, setPhase] = useState<Phase>('pick')
  const [category, setCategory] = useState<WordCategory | null>(null)
  const [round, setRound] = useState<Round | null>(null)
  const [index, setIndex] = useState(0)
  const [fraction, setFraction] = useState(0)
  const [flags, setFlags] = useState<boolean[]>([])
  const [tiltOn, setTiltOn] = useState(false)
  const [tiltReady, setTiltReady] = useState(false)

  const warnedFor = useRef<number>(-1)
  const tiltArmed = useRef(true)

  const playing = phase === 'play'
  useWakeLock(phase === 'countdown' || playing || phase === 'recap')
  const { isLandscape } = useLandscapeLock(playing)

  /**
   * Shift the round start so the next word begins right now.
   *
   * The round is read from a ref rather than inside a setState updater: React
   * runs updaters twice under StrictMode, and marking a word correct is not
   * something that should happen in one.
   */
  const roundRef = useRef<Round | null>(null)
  roundRef.current = round

  const jumpToNextWord = useCallback((markCorrect: boolean) => {
    const r = roundRef.current
    if (!r) return
    const p = progressAt(r, Date.now())
    if (p.finished) return
    setFlags((f) => {
      const next = f.slice()
      next[p.index] = markCorrect
      return next
    })
    setRound({ ...r, startedAt: Date.now() - (p.index + 1) * WORD_MS })
  }, [])

  // Main loop: timestamp driven, immune to interval throttling.
  useEffect(() => {
    if (!playing || !round) return
    let raf = 0
    const loop = () => {
      const p = progressAt(round, Date.now())
      setIndex(p.index)
      setFraction(p.fraction)

      if (p.warning && warnedFor.current !== p.index) {
        warnedFor.current = p.index
        tick()
        buzz(16)
      }
      if (!p.warning && p.fraction < 0.1 && warnedFor.current === p.index - 1) swoosh()

      if (p.finished) {
        setPhase('recap')
        return
      }
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [playing, round])

  // Optional tilt scoring.
  useEffect(() => {
    if (!playing || !tiltOn || !tiltReady) return
    const onOrient = (e: DeviceOrientationEvent) => {
      const beta = e.beta ?? 0 // front-to-back tilt in degrees
      if (tiltArmed.current) {
        if (beta < -35) {
          tiltArmed.current = false
          buzz(24)
          jumpToNextWord(true) // tilt down -> correct
        } else if (beta > 45) {
          tiltArmed.current = false
          buzz([10, 40, 10])
          jumpToNextWord(false) // tilt up -> skip
        }
      } else if (beta > -18 && beta < 25) {
        tiltArmed.current = true // back to neutral, ready for the next flip
      }
    }
    window.addEventListener('deviceorientation', onOrient)
    return () => window.removeEventListener('deviceorientation', onOrient)
  }, [playing, tiltOn, tiltReady, jumpToNextWord])

  const start = async () => {
    await unlockAudio()
    if (tiltOn) {
      const Ctor = window.DeviceOrientationEvent as OrientationPermission | undefined
      if (Ctor?.requestPermission) {
        try {
          setTiltReady((await Ctor.requestPermission()) === 'granted')
        } catch {
          setTiltReady(false)
        }
      } else {
        setTiltReady(typeof window.DeviceOrientationEvent !== 'undefined')
      }
    }
    setFlags(Array.from({ length: WORDS_PER_ROUND }, () => false))
    warnedFor.current = -1
    tiltArmed.current = true
    setPhase('countdown')
  }

  const beginRound = useCallback(() => {
    if (!category) return
    setRound(createRound(category.words, Date.now()))
    setIndex(0)
    setFraction(0)
    setPhase('play')
  }, [category])

  const score = countCorrect(flags)
  const words = round?.words ?? []
  const current = words[index] ?? ''

  const ring = useMemo(() => {
    const r = 44
    const c = 2 * Math.PI * r
    return { r, c, offset: c * fraction }
  }, [fraction])

  /* ── Pick a category ─────────────────────────────────────────────── */
  if (phase === 'pick') {
    return (
      <GameShell title={GAME_NAME} onBack={onExit}>
        <div className="mx-auto w-full max-w-screen-sm px-4 py-5 animate-fade-up">
          <h2 className="font-display text-[22px] font-bold">Pick a category</h2>
          <p className="mt-1 text-[14px] text-muted">
            One phone, one guesser, everyone else acts it out.
          </p>
          <ul className="mt-4 space-y-3">
            {wordCategories.map((c) => (
              <li key={c.id}>
                <button
                  type="button"
                  onClick={() => {
                    setCategory(c)
                    setPhase('brief')
                  }}
                  className="card-surface focus-ring flex w-full items-center gap-3 p-4 text-left transition-transform active:scale-[0.985]"
                >
                  <span className="text-[26px]" aria-hidden="true">
                    {c.emoji}
                  </span>
                  <span className="flex-1">
                    <span className="block font-display text-[17px] font-bold">{c.name}</span>
                    <span className="text-[12.5px] text-muted">{c.words.length} words</span>
                  </span>
                  <span aria-hidden="true" className="text-muted">
                    ›
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </GameShell>
    )
  }

  /* ── Instructions ────────────────────────────────────────────────── */
  if (phase === 'brief') {
    return (
      <GameShell title={GAME_NAME} onBack={() => setPhase('pick')}>
        <div className="mx-auto w-full max-w-screen-sm px-5 py-6 animate-fade-up">
          <div className="card-surface p-5 text-center">
            <div className="text-[44px]" aria-hidden="true">
              🙆‍♂️📱
            </div>
            <h2 className="mt-2 font-display text-[22px] font-bold leading-tight">
              Put the phone on your forehead with the screen facing your friends.
            </h2>
            <p className="mt-2 text-[14.5px] text-muted">
              They act it out, you guess! {WORDS_PER_ROUND} words, {WORD_MS / 1000} seconds each.
              Tick off what you got at the end.
            </p>
            <p className="mt-3 text-[13px] font-semibold text-primary">
              Category: {category?.emoji} {category?.name}
            </p>
          </div>

          <label className="card-surface mt-3 flex items-center gap-3 p-4">
            <input
              type="checkbox"
              checked={tiltOn}
              onChange={(e) => setTiltOn(e.target.checked)}
              className="h-5 w-5 accent-[rgb(var(--c-primary))]"
            />
            <span className="flex-1">
              <span className="block text-[14.5px] font-semibold">Tilt to score</span>
              <span className="text-[12.5px] text-muted">
                Tilt down for correct, up to skip. The tick-off screen works either way.
              </span>
            </span>
          </label>

          <div className="mt-4 flex items-center gap-3">
            <button type="button" onClick={start} className="btn-primary focus-ring flex-1 py-4 text-[17px]">
              {t('start')}
            </button>
            <SoundToggle className="h-[52px] w-[52px]" />
          </div>

          <p className="mt-3 text-center text-[12px] text-muted">{t('rotate_hint')} for a bigger word.</p>
        </div>
      </GameShell>
    )
  }

  /* ── 3 · 2 · 1 ───────────────────────────────────────────────────── */
  if (phase === 'countdown') {
    return <Countdown onDone={beginRound} />
  }

  /* ── Playing ─────────────────────────────────────────────────────── */
  if (phase === 'play') {
    const warn = fraction >= 1 - WARN_MS / WORD_MS
    return (
      <div className="fixed inset-0 z-40 flex flex-col items-center justify-center bg-surface px-4 no-select overflow-hidden">
        <div className="absolute left-0 right-0 top-0 flex items-center justify-between px-4 pt-[max(0.75rem,env(safe-area-inset-top))]">
          <span className="text-[13px] font-semibold text-muted">
            Word {index + 1} of {words.length}
          </span>
          <span className="relative h-11 w-11" aria-hidden="true">
            <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90">
              <circle cx="50" cy="50" r={ring.r} fill="none" stroke="rgb(var(--c-line))" strokeWidth="9" />
              <circle
                cx="50"
                cy="50"
                r={ring.r}
                fill="none"
                stroke={warn ? 'rgb(var(--c-accent))' : 'rgb(var(--c-primary))'}
                strokeWidth="9"
                strokeLinecap="round"
                strokeDasharray={ring.c}
                strokeDashoffset={ring.offset}
              />
            </svg>
            <span className="absolute inset-0 flex items-center justify-center text-[13px] font-bold tabular-nums">
              {Math.ceil(((1 - fraction) * WORD_MS) / 1000)}
            </span>
          </span>
        </div>

        <p
          key={current}
          className={`animate-pop-in w-full break-words px-2 text-center font-display font-bold leading-[1.03] ${
            warn ? 'text-accent' : 'text-ink'
          }`}
          style={{ fontSize: wordFontSize(current) }}
          aria-live="polite"
        >
          {current}
        </p>

        {!isLandscape && (
          <p className="absolute bottom-[max(1.25rem,env(safe-area-inset-bottom))] text-[12.5px] text-muted">
            ↻ {t('rotate_hint')}
          </p>
        )}

        {tiltOn && tiltReady && (
          <p className="absolute bottom-[max(2.75rem,calc(env(safe-area-inset-bottom)+1.5rem))] text-[12px] font-semibold text-primary">
            Tilt down = correct · up = skip
          </p>
        )}
      </div>
    )
  }

  /* ── Recap: tick what you got ────────────────────────────────────── */
  if (phase === 'recap') {
    return (
      <GameShell title={GAME_NAME} onBack={onExit}>
        <div className="mx-auto w-full max-w-screen-sm px-4 py-5 animate-fade-up">
          <h2 className="font-display text-[22px] font-bold">Which ones did you get?</h2>
          <p className="mt-1 text-[14px] text-muted">Tap every word the guesser said correctly.</p>

          <ul className="mt-4 space-y-2.5">
            {words.map((w, i) => {
              const on = flags[i] ?? false
              return (
                <li key={`${w}-${i}`}>
                  <button
                    type="button"
                    aria-pressed={on}
                    onClick={() =>
                      setFlags((f) => {
                        const next = f.slice()
                        next[i] = !next[i]
                        return next
                      })
                    }
                    className={`focus-ring flex w-full items-center gap-3 rounded-xl2 border p-4 text-left transition-colors ${
                      on ? 'border-veg bg-veg/10' : 'border-line bg-card'
                    }`}
                  >
                    <span
                      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 ${
                        on ? 'border-veg bg-veg text-white' : 'border-line'
                      }`}
                      aria-hidden="true"
                    >
                      {on ? '✓' : ''}
                    </span>
                    <span className="font-display text-[17px] font-semibold">{w}</span>
                  </button>
                </li>
              )
            })}
          </ul>

          <button
            type="button"
            onClick={() => setPhase('results')}
            className="btn-primary focus-ring mt-5 w-full py-4 text-[16px]"
          >
            See my score ({score}/{words.length})
          </button>
        </div>
      </GameShell>
    )
  }

  /* ── Results ─────────────────────────────────────────────────────── */
  return (
    <GameShell title={GAME_NAME} onBack={onExit}>
      <ResultsScreen
        gameName={GAME_NAME}
        scoreLabel={`${score}/${words.length}`}
        title={wordRoundTitle(score, words.length)}
        subtitle={`${category?.emoji} ${category?.name}`}
        ratio={words.length ? score / words.length : 0}
        onPlayAgain={() => {
          setFlags(Array.from({ length: WORDS_PER_ROUND }, () => false))
          warnedFor.current = -1
          setPhase('countdown')
        }}
        onAnotherGame={onAnotherGame}
      />
    </GameShell>
  )
}
