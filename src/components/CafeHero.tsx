import LakeHorizon from '@/components/LakeHorizon'
import { cafe } from '@/config/cafe.config'
import { useLang } from '@/lib/i18n'
import { daypartAt, skyFor, skyVars } from '@/lib/daypart'

/**
 * The top of both tabs: the lake at whatever hour the guest is sitting there.
 *
 * It carries all the branding (logo, name, tagline, table, language), which
 * is why the bar below it needs to hold nothing but search and the category
 * chips. It scrolls away and does not come back, so the guest pays for it
 * once and then gets a clean, dense menu.
 */
export default function CafeHero({ table }: { table: number | null }) {
  const { lang, t, setLang } = useLang()
  const part = daypartAt()
  const sky = skyFor(part)

  return (
    <header
      style={skyVars(part) as React.CSSProperties}
      className="relative isolate overflow-hidden rounded-b-[1.75rem]"
    >
      {/* Sky as CSS, skyline as SVG on top. Squeezed into a landscape strip
          the silhouette crops down to a black bar, so there it goes and the
          gradient carries the hero on its own. */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(to bottom, var(--sky-1) 0%, var(--sky-2) 58%, var(--sky-3) 100%)',
        }}
      />
      <LakeHorizon
        withSky={false}
        className="absolute inset-0 h-full w-full [@media(max-height:460px)]:hidden"
      />

      {/* Legibility wash: dark at the top where the type sits, clear in the
          middle so the skyline stays readable. */}
      <div
        className="absolute inset-0 -z-0"
        style={{
          background:
            'linear-gradient(to bottom, rgb(0 0 0 / 0.55) 0%, rgb(0 0 0 / 0.18) 46%, rgb(0 0 0 / 0.30) 100%)',
        }}
      />

      <div className="relative px-4 pb-4 pt-[max(0.75rem,env(safe-area-inset-top))] text-white [@media(max-height:460px)]:pb-2.5">
        <div className="flex items-start gap-3">
          <img
            src={cafe.logo}
            alt=""
            width={44}
            height={44}
            className="h-11 w-11 shrink-0 rounded-xl shadow-lift ring-1 ring-white/25"
          />

          <div className="min-w-0 flex-1">
            {/* The greeting is the first thing to go on a 320px screen —
                it wraps to two lines there and squeezes the cafe's name. */}
            <p className="whitespace-nowrap text-[10.5px] font-semibold uppercase tracking-[0.2em] text-white/75 max-[359px]:hidden">
              {t(sky.greeting)}
            </p>
            {/* Never truncated: a cut-off cafe name is the one thing an owner
                will notice straight away. It wraps instead. */}
            <h1 className="mt-0.5 font-display text-[23px] font-bold leading-tight drop-shadow-sm max-[359px]:text-[20px]">
              {cafe.name}
            </h1>
            <p className="truncate text-[12.5px] leading-snug text-white/80 [@media(max-height:460px)]:hidden">
              {cafe.tagline}
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {table !== null && (
              <span
                className="label-chip border border-white/30 bg-white/15 py-1 text-white backdrop-blur-sm"
                aria-label={`${t('table')} ${table}`}
              >
                {t('table')} {table}
              </span>
            )}
            <button
              type="button"
              onClick={() => setLang(lang === 'en' ? 'hi' : 'en')}
              className="tap focus-ring rounded-full border border-white/30 bg-white/12 px-2 text-[12px] font-semibold text-white backdrop-blur-sm"
              aria-label={lang === 'en' ? 'हिन्दी में देखें' : 'Switch to English'}
            >
              {lang === 'en' ? 'हिं' : 'EN'}
            </button>
          </div>
        </div>

        {/* Keeps the hero near the artwork's own 2:1 aspect, so the skyline
            is not cropped up into the cafe name. On a landscape phone that
            would be 58% of the screen, so the sky collapses and the food
            stays visible. */}
        <div className="h-[118px] [@media(max-height:460px)]:h-[26px]" />
      </div>
    </header>
  )
}
