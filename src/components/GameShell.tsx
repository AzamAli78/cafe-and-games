import type { ReactNode } from 'react'
import { useLang } from '@/lib/i18n'
import SoundToggle from '@/components/SoundToggle'
import { useNoSelect } from '@/lib/hooks'

/** Top bar every game sits under: back button, title, sound toggle. */
export default function GameShell({
  title,
  onBack,
  children,
  bare = false,
}: {
  title: string
  onBack: () => void
  children: ReactNode
  /** true hides the chrome (used by the full-screen word rounds). */
  bare?: boolean
}) {
  const { t } = useLang()
  useNoSelect(true)

  return (
    <div className="flex min-h-[100svh] w-full flex-col bg-surface">
      {!bare && (
        <div className="sticky top-0 z-30 border-b border-line bg-surface/92 backdrop-blur-md">
          <div className="mx-auto flex max-w-screen-sm items-center gap-2 px-3 pt-[max(0.5rem,env(safe-area-inset-top))] pb-2">
            <button
              type="button"
              onClick={onBack}
              className="tap focus-ring -ml-1 inline-flex items-center gap-1 rounded-full px-2 text-[14px] font-semibold text-muted"
            >
              <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5" aria-hidden="true">
                <path
                  d="M15 5l-7 7 7 7"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              {t('back_to_games')}
            </button>
            <h1 className="flex-1 truncate text-center font-display text-[16px] font-semibold">
              {title}
            </h1>
            <SoundToggle />
          </div>
        </div>
      )}
      <div className="flex flex-1 flex-col">{children}</div>
    </div>
  )
}
