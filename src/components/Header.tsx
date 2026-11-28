import { cafe } from '@/config/cafe.config'
import { useLang } from '@/lib/i18n'

/**
 * Branding row: logo, cafe name, tagline, table number, language toggle.
 *
 * It does no positioning of its own — whoever renders it owns the sticky
 * wrapper and the background, so the menu can keep the header and its filter
 * bar inside one sticky box and slide the pair as a unit.
 */
export default function Header({ table }: { table: number | null }) {
  const { lang, t, setLang } = useLang()

  return (
    <header className="mx-auto max-w-screen-sm px-4 pt-[max(0.625rem,env(safe-area-inset-top))] pb-2.5">
      <div className="flex items-center gap-3">
        <img
          src={cafe.logo}
          alt=""
          width={40}
          height={40}
          className="h-10 w-10 rounded-xl shadow-soft shrink-0"
        />

        <div className="min-w-0 flex-1">
          <h1 className="font-display text-[21px] leading-tight font-semibold truncate">
            {cafe.name}
          </h1>
          {/* The tagline is the first thing to go on a short landscape screen. */}
          <p className="text-[12.5px] text-muted leading-snug truncate max-[359px]:hidden [@media(max-height:460px)]:hidden">
            {cafe.tagline}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {table !== null && (
            <span
              className="label-chip bg-primary/10 text-primary border border-primary/20 py-1"
              aria-label={`${t('table')} ${table}`}
            >
              {t('table')} {table}
            </span>
          )}
          <button
            type="button"
            onClick={() => setLang(lang === 'en' ? 'hi' : 'en')}
            className="tap focus-ring rounded-full border border-line px-2 text-[12px] font-semibold text-muted"
            aria-label={lang === 'en' ? 'हिन्दी में देखें' : 'Switch to English'}
          >
            {lang === 'en' ? 'हिं' : 'EN'}
          </button>
        </div>
      </div>
    </header>
  )
}
