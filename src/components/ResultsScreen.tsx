import { useEffect } from 'react'
import { cafe } from '@/config/cafe.config'
import { useLang } from '@/lib/i18n'
import { instagramUrl, openWhatsAppShare } from '@/lib/share'
import { track, withTable } from '@/lib/analytics'
import { fanfare } from '@/lib/sound'
import Confetti from '@/components/Confetti'

export type ResultsProps = {
  gameName: string
  /** e.g. "8/10" — also used in the share message. */
  scoreLabel: string
  /** Fun title for this score band. */
  title: string
  subtitle?: string
  /** 0..1 — drives the confetti and the ring. */
  ratio: number
  onPlayAgain: () => void
  onAnotherGame: () => void
  children?: React.ReactNode
}

export default function ResultsScreen({
  gameName,
  scoreLabel,
  title,
  subtitle,
  ratio,
  onPlayAgain,
  onAnotherGame,
  children,
}: ResultsProps) {
  const { t } = useLang()
  const great = ratio >= 0.7

  useEffect(() => {
    track('game_completed', withTable({ game: gameName, score: scoreLabel }))
    if (great) fanfare()
  }, [gameName, scoreLabel, great])

  const circumference = 2 * Math.PI * 52

  return (
    <div className="mx-auto w-full max-w-screen-sm px-5 py-6 animate-fade-up">
      <Confetti fire={great} />

      <div className="card-surface p-6 text-center">
        <p className="text-[12px] font-semibold uppercase tracking-[0.12em] text-muted">
          {gameName}
        </p>

        <div className="relative mx-auto mt-4 h-32 w-32">
          <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90" aria-hidden="true">
            <circle cx="60" cy="60" r="52" fill="none" stroke="rgb(var(--c-line))" strokeWidth="10" />
            <circle
              cx="60"
              cy="60"
              r="52"
              fill="none"
              stroke="rgb(var(--c-primary))"
              strokeWidth="10"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={circumference * (1 - Math.max(0, Math.min(1, ratio)))}
              style={{ transition: 'stroke-dashoffset 900ms cubic-bezier(0.22,1,0.36,1)' }}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="font-display text-[30px] font-bold leading-none tabular-nums">
              {scoreLabel}
            </span>
            <span className="mt-1 text-[11px] uppercase tracking-wide text-muted">
              {t('your_score')}
            </span>
          </div>
        </div>

        <h2 className="mt-4 font-display text-[26px] font-bold leading-tight animate-pop-in">
          {title}
        </h2>
        {subtitle && <p className="mt-1 text-[14px] text-muted">{subtitle}</p>}

        {children}

        <button
          type="button"
          onClick={() => openWhatsAppShare(gameName, scoreLabel, title)}
          className="btn-accent focus-ring mt-6 w-full py-3"
        >
          <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="currentColor" aria-hidden="true">
            <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5.1-1.3A10 10 0 1 0 12 2zm0 2a8 8 0 1 1-4.2 14.8l-.3-.2-2.6.7.7-2.5-.2-.3A8 8 0 0 1 12 4zm-3.3 4c-.2 0-.5.1-.7.4-.3.3-.9.9-.9 2.1s.9 2.4 1 2.6c.2.2 1.8 2.9 4.5 3.9 2.2.9 2.7.7 3.2.7.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.2.2-1.3l-.6-.3-1.6-.8c-.2-.1-.4-.1-.6.1l-.8 1c-.2.2-.3.2-.5.1a6.6 6.6 0 0 1-3.3-2.9c-.1-.3 0-.4.1-.5l.4-.5c.2-.2.2-.3.3-.5v-.5l-.8-1.9c-.2-.4-.4-.4-.6-.4h-.5z" />
          </svg>
          {t('share_whatsapp')}
        </button>

        <div className="mt-3 grid grid-cols-2 gap-3">
          <button type="button" onClick={onPlayAgain} className="btn-primary focus-ring py-3">
            {t('play_again')}
          </button>
          <button type="button" onClick={onAnotherGame} className="btn-ghost focus-ring py-3">
            {t('try_another')}
          </button>
        </div>
      </div>

      {/* Soft call to action — never a hard sell */}
      <div className="mt-4 space-y-2.5">
        <a
          href={cafe.googleReviewUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => track('google_review_clicked', withTable({ game: gameName }))}
          className="card-surface focus-ring flex items-center gap-3 p-4 transition-transform active:scale-[0.99]"
        >
          <span className="text-[20px]" aria-hidden="true">
            ⭐
          </span>
          <span className="flex-1 text-[14.5px] font-semibold">{t('rate_google')}</span>
          <span aria-hidden="true" className="text-muted">
            ›
          </span>
        </a>
        <a
          href={instagramUrl()}
          target="_blank"
          rel="noopener noreferrer"
          className="card-surface focus-ring flex items-center gap-3 p-4 transition-transform active:scale-[0.99]"
        >
          <span className="text-[20px]" aria-hidden="true">
            📸
          </span>
          <span className="flex-1 text-[14.5px] font-semibold">{t('follow_insta')}</span>
          <span className="text-[13px] text-muted">@{cafe.instagram}</span>
        </a>
      </div>
    </div>
  )
}
