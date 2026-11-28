import { useState } from 'react'
import { setSoundEnabled, soundEnabled, unlockAudio } from '@/lib/sound'
import { useLang } from '@/lib/i18n'

export default function SoundToggle({ className = '' }: { className?: string }) {
  const { t } = useLang()
  const [on, setOn] = useState(soundEnabled())

  return (
    <button
      type="button"
      onClick={() => {
        const next = !on
        setOn(next)
        setSoundEnabled(next)
        if (next) void unlockAudio()
      }}
      aria-pressed={on}
      aria-label={on ? t('sound_on') : t('sound_off')}
      className={`tap focus-ring inline-flex items-center justify-center rounded-full border border-line bg-card text-ink ${className}`}
    >
      {on ? (
        <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5" aria-hidden="true">
          <path
            d="M4 9.5h3L12 6v12l-5-3.5H4z"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path d="M16 9.2a4 4 0 0 1 0 5.6M18.6 6.6a7.6 7.6 0 0 1 0 10.8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      ) : (
        <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5" aria-hidden="true">
          <path
            d="M4 9.5h3L12 6v12l-5-3.5H4z"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path d="m16.5 9.5 5 5m0-5-5 5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      )}
    </button>
  )
}
