import { useLang } from '@/lib/i18n'

export type TabId = 'menu' | 'games'

const icons: Record<TabId, JSX.Element> = {
  menu: (
    <svg viewBox="0 0 24 24" fill="none" className="h-[22px] w-[22px]" aria-hidden="true">
      <path
        d="M4.5 5.5A2 2 0 0 1 6.5 3.5H18a1.5 1.5 0 0 1 1.5 1.5v14a1.5 1.5 0 0 1-1.5 1.5H6.5a2 2 0 0 1-2-2v-13z"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
      <path d="M8 8h8M8 11.5h8M8 15h5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  ),
  games: (
    <svg viewBox="0 0 24 24" fill="none" className="h-[22px] w-[22px]" aria-hidden="true">
      <rect x="2.5" y="7" width="19" height="11" rx="5.5" stroke="currentColor" strokeWidth="1.8" />
      <path d="M7 10.5v3M5.5 12h3M16 11h.01M18.2 13.2h.01" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  ),
}

export default function TabBar({
  active,
  onChange,
}: {
  active: TabId
  onChange: (t: TabId) => void
}) {
  const { t } = useLang()
  const tabs: { id: TabId; label: string }[] = [
    { id: 'menu', label: t('menu') },
    { id: 'games', label: t('games') },
  ]

  return (
    <nav
      aria-label="Sections"
      className="fixed bottom-0 inset-x-0 z-40 border-t border-line bg-card/95 backdrop-blur-md"
      style={{ paddingBottom: 'var(--safe-b)' }}
    >
      <div className="mx-auto max-w-screen-sm grid grid-cols-2">
        {tabs.map((tab) => {
          const on = active === tab.id
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onChange(tab.id)}
              aria-current={on ? 'page' : undefined}
              className={`tap focus-ring relative flex flex-col items-center justify-center gap-0.5 py-2.5 text-[11.5px] font-semibold transition-colors ${
                on ? 'text-primary' : 'text-muted'
              }`}
            >
              <span
                className={`transition-transform duration-200 ${on ? 'scale-110' : 'scale-100'}`}
              >
                {icons[tab.id]}
              </span>
              {tab.label}
              {on && (
                <span className="absolute top-0 h-[3px] w-10 rounded-full bg-primary" aria-hidden="true" />
              )}
            </button>
          )
        })}
      </div>
    </nav>
  )
}
