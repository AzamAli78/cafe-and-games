import { useEffect, useMemo, useRef, useState } from 'react'
import { cafe } from '@/config/cafe.config'
import { menu, type MenuItem } from '@/config/menu'
import CafeHero from '@/components/CafeHero'
import { useLang } from '@/lib/i18n'

type DietFilter = 'all' | 'veg' | 'nonveg'

function price(n: number) {
  return `${cafe.currency}${n.toLocaleString('en-IN')}`
}

function VegDot({ veg }: { veg: boolean }) {
  return (
    <span
      role="img"
      aria-label={veg ? 'Vegetarian' : 'Non-vegetarian'}
      className={`mt-[3px] inline-flex h-[15px] w-[15px] shrink-0 items-center justify-center rounded-[3px] border-[1.5px] ${
        veg ? 'border-veg' : 'border-nonveg'
      }`}
    >
      <span className={`h-[7px] w-[7px] rounded-full ${veg ? 'bg-veg' : 'bg-nonveg'}`} />
    </span>
  )
}

function Badge({ label }: { label: string }) {
  const tone =
    label === 'Bestseller'
      ? 'bg-accent/25 text-ink'
      : label === 'New'
        ? 'bg-veg/15 text-veg'
        : 'bg-primary/12 text-primary'
  return <span className={`label-chip ${tone}`}>{label}</span>
}

/** A miniature jharokha, the ornament beside every section name. */
function ArchMark() {
  return (
    <svg viewBox="0 0 22 26" className="h-[18px] w-[15px] shrink-0 text-primary" aria-hidden="true">
      {/* Scallops turn to mush below about 24px, so the small mark is a
          plain ogee arch; the cusped version lives in the hero and the
          signature cards where there is room for it. */}
      <path
        d="M2.4 25V12.5C2.4 6.7 6.2 2 11 2s8.6 4.7 8.6 10.5V25"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
      />
      <circle cx="11" cy="15" r="1.7" fill="currentColor" opacity="0.5" />
    </svg>
  )
}

/**
 * One dish, set like a printed menu: the name, a run of leader dots, then
 * the price on the right margin. The dots are the whole trick — they are
 * what stop a list of food reading like a list of settings.
 */
function Row({ item }: { item: MenuItem }) {
  const { t } = useLang()
  const soldOut = item.available === false
  return (
    <li
      className={`flex gap-3 px-4 py-3.5 border-b border-line/60 last:border-0 ${
        soldOut ? 'opacity-55' : ''
      }`}
    >
      <VegDot veg={item.veg} />

      <div className="min-w-0 flex-1">
        <div className="leader">
          <h3 className="font-display text-[16.5px] font-semibold leading-tight">{item.name}</h3>
          <span className="leader-fill" aria-hidden="true" />
          <span className="shrink-0 font-display text-[16px] font-semibold tabular-nums">
            {price(item.price)}
          </span>
        </div>

        {(item.badge || soldOut) && (
          <div className="mt-1 flex flex-wrap gap-1.5">
            {item.badge && !soldOut && <Badge label={item.badge} />}
            {soldOut && <span className="label-chip bg-nonveg/12 text-nonveg">{t('sold_out')}</span>}
          </div>
        )}

        {item.description && (
          <p className="mt-1 text-[13px] leading-snug text-muted">{item.description}</p>
        )}
      </div>

      {item.image && (
        <img
          src={item.image}
          alt=""
          loading="lazy"
          width={56}
          height={56}
          className="h-14 w-14 shrink-0 self-start rounded-xl border border-line object-cover"
        />
      )}
    </li>
  )
}

/**
 * A dish the cafe wants you to look at. Lifted out of the ruled sheet and
 * given the jharokha arch — the same cusped arch as the palace windows in
 * the hero, which is what ties the whole thing together.
 */
function SignatureCard({ item }: { item: MenuItem }) {
  const { t } = useLang()
  return (
    <article className="mx-4 mb-3 overflow-hidden rounded-[1.25rem] border border-line bg-card shadow-soft">
      <div className="flex gap-3.5 p-3">
        <div className="arch relative h-[108px] w-[80px] shrink-0 bg-gradient-to-b from-accent/40 to-primary/30">
          {item.image && (
            <img
              src={item.image}
              alt=""
              loading="lazy"
              className="h-full w-full object-cover"
            />
          )}
        </div>

        <div className="flex min-w-0 flex-1 flex-col justify-center py-1">
          <div className="flex items-center gap-2">
            <VegDot veg={item.veg} />
            <span className="label-chip bg-accent/25 text-ink">{t('signature')}</span>
          </div>
          <h3 className="mt-1.5 font-display text-[19px] font-bold leading-tight">{item.name}</h3>
          {item.description && (
            <p className="mt-1 text-[12.5px] leading-snug text-muted">{item.description}</p>
          )}
          <p className="mt-2 font-display text-[17px] font-bold tabular-nums">{price(item.price)}</p>
        </div>
      </div>
    </article>
  )
}

function WifiCard() {
  const { t } = useLang()
  const [copied, setCopied] = useState(false)
  if (!cafe.wifi) return null

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(cafe.wifi!.password)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1600)
    } catch {
      /* clipboard blocked — the password is on screen anyway */
    }
  }

  return (
    <div className="mx-4 mt-4 card-surface p-4 flex items-center gap-3">
      <svg viewBox="0 0 24 24" fill="none" className="h-7 w-7 shrink-0 text-primary" aria-hidden="true">
        <path
          d="M2.5 8.5a15 15 0 0 1 19 0M5.5 12a10.5 10.5 0 0 1 13 0M8.5 15.3a6 6 0 0 1 7 0"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <circle cx="12" cy="19" r="1.4" fill="currentColor" />
      </svg>
      <div className="min-w-0 flex-1">
        <p className="text-[11px] font-semibold uppercase tracking-wide text-muted">{t('wifi')}</p>
        <p className="font-display text-[16px] font-semibold truncate">{cafe.wifi.ssid}</p>
        <p className="text-[13px] text-muted">
          {t('password')}: <span className="font-semibold text-ink">{cafe.wifi.password}</span>
        </p>
      </div>
      <button type="button" onClick={copy} className="btn-ghost focus-ring px-3 text-[13px]">
        {copied ? t('copied') : t('copy')}
      </button>
    </div>
  )
}

export default function MenuTab({ table }: { table: number | null }) {
  const { t } = useLang()
  const [query, setQuery] = useState('')
  const [diet, setDiet] = useState<DietFilter>('all')
  const [activeId, setActiveId] = useState(menu[0]?.id ?? '')

  const sectionRefs = useRef<Record<string, HTMLElement | null>>({})
  const chipRailRef = useRef<HTMLDivElement | null>(null)
  const barRef = useRef<HTMLDivElement | null>(null)
  const suppressSpy = useRef(0)

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return menu
      .map((cat) => ({
        ...cat,
        items: cat.items.filter((i) => {
          if (q && !i.name.toLowerCase().includes(q)) return false
          if (diet === 'veg' && !i.veg) return false
          if (diet === 'nonveg' && i.veg) return false
          return true
        }),
      }))
      .filter((cat) => cat.items.length > 0)
  }, [query, diet])

  const isFiltering = query.trim() !== '' || diet !== 'all'

  // Scroll-spy: the chip rail follows whichever section owns the top of the list.
  useEffect(() => {
    if (isFiltering) return
    const onScroll = () => {
      if (Date.now() < suppressSpy.current) return
      const headerOffset = (barRef.current?.getBoundingClientRect().bottom ?? 150) + 8
      let current = filtered[0]?.id ?? ''
      for (const cat of filtered) {
        const el = sectionRefs.current[cat.id]
        if (el && el.getBoundingClientRect().top <= headerOffset) current = cat.id
      }
      setActiveId((prev) => (prev === current ? prev : current))
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [filtered, isFiltering])

  // Keep the active chip in view on the rail.
  useEffect(() => {
    const rail = chipRailRef.current
    const chip = rail?.querySelector<HTMLElement>(`[data-chip="${activeId}"]`)
    if (!rail || !chip) return
    // Forcing the active chip to the centre used to leave a half-chip sliced
    // off at the rail's left edge. Only scroll when it is actually clipped,
    // and land it fully inside with a little breathing room.
    const railBox = rail.getBoundingClientRect()
    const chipBox = chip.getBoundingClientRect()
    const pad = 12
    if (chipBox.left < railBox.left + pad) {
      rail.scrollBy({ left: chipBox.left - railBox.left - pad, behavior: 'smooth' })
    } else if (chipBox.right > railBox.right - pad) {
      rail.scrollBy({ left: chipBox.right - railBox.right + pad, behavior: 'smooth' })
    }
  }, [activeId])

  const jumpTo = (id: string) => {
    const el = sectionRefs.current[id]
    if (!el) return
    setActiveId(id)
    suppressSpy.current = Date.now() + 700
    const barBottom = barRef.current?.getBoundingClientRect().bottom ?? 150
    const y = el.getBoundingClientRect().top + window.scrollY - barBottom - 4
    window.scrollTo({ top: y, behavior: 'smooth' })
  }

  return (
    <div className="mx-auto w-full max-w-screen-sm">
      <CafeHero table={table} />

      {/* The hero carries the branding, so this bar only has to hold the
          two things a guest actually reaches for while reading. */}
      <div
        ref={barRef}
        className="sticky top-0 z-30 border-b border-line bg-surface/92 backdrop-blur-md"
      >
        <div className="px-4 pb-3 pt-3">
          <div className="relative">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              className="pointer-events-none absolute left-3 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-muted"
              aria-hidden="true"
            >
              <circle cx="11" cy="11" r="6.5" stroke="currentColor" strokeWidth="1.8" />
              <path d="m16 16 4 4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
            <input
              type="search"
              inputMode="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t('search_items')}
              aria-label={t('search_items')}
              className="tap focus-ring w-full rounded-full border border-line bg-card pl-10 pr-4 text-[16px] placeholder:text-muted/80"
            />
          </div>
        </div>

        {/* Diet toggles + category chips share one rail; the toggles stay put. */}
        <div className="flex items-center gap-2 pb-3 pl-4">
          <div role="group" aria-label="Diet filter" className="flex shrink-0 gap-1.5">
            {(
              [
                ['veg', t('veg_only'), 'veg'],
                ['nonveg', t('nonveg_only'), 'nonveg'],
              ] as [DietFilter, string, string][]
            ).map(([val, label, tone]) => {
              const on = diet === val
              return (
                <button
                  key={val}
                  type="button"
                  aria-pressed={on}
                  onClick={() => setDiet(on ? 'all' : val)}
                  className={`focus-ring inline-flex min-h-[44px] items-center gap-1.5 rounded-full border px-3 text-[13px] font-semibold transition-colors ${
                    on
                      ? tone === 'veg'
                        ? 'border-veg bg-veg/15 text-veg'
                        : 'border-nonveg bg-nonveg/15 text-nonveg'
                      : 'border-line bg-card text-muted'
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`h-[9px] w-[9px] rounded-full ${tone === 'veg' ? 'bg-veg' : 'bg-nonveg'}`}
                  />
                  {label}
                </button>
              )
            })}
          </div>

          <div className="h-6 w-px shrink-0 bg-line" aria-hidden="true" />

          {!isFiltering ? (
            <div ref={chipRailRef} className="no-scrollbar flex gap-2 overflow-x-auto pr-4">
              {menu.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  data-chip={cat.id}
                  onClick={() => jumpTo(cat.id)}
                  aria-current={activeId === cat.id ? 'true' : undefined}
                  className={`focus-ring min-h-[44px] shrink-0 whitespace-nowrap rounded-full border px-3.5 text-[13.5px] font-semibold transition-colors ${
                    activeId === cat.id
                      ? 'border-primary bg-primary text-on-primary'
                      : 'border-line bg-card text-muted'
                  }`}
                >
                  {cat.name}
                </button>
              ))}
            </div>
          ) : (
            <button
              type="button"
              onClick={() => {
                setQuery('')
                setDiet('all')
              }}
              className="focus-ring min-h-[44px] shrink-0 rounded-full border border-line bg-card px-3.5 text-[13px] font-semibold text-muted"
            >
              {t('clear')} ✕
            </button>
          )}
        </div>
      </div>

      {/* Sections */}
      {filtered.length === 0 ? (
        <div className="px-6 py-16 text-center">
          <p className="font-display text-xl">{t('no_results')}</p>
          <button
            type="button"
            className="btn-ghost focus-ring mt-4"
            onClick={() => {
              setQuery('')
              setDiet('all')
            }}
          >
            {t('clear')}
          </button>
        </div>
      ) : (
        filtered.map((cat) => {
          // Signature dishes break out of the ruled sheet and get the arch.
          const stars = cat.items.filter((i) => i.signature && i.available !== false)
          const rest = cat.items.filter((i) => !stars.includes(i))
          return (
            <section
              key={cat.id}
              id={`cat-${cat.id}`}
              ref={(el) => {
                sectionRefs.current[cat.id] = el
              }}
              className="mt-7 first:mt-5"
              aria-labelledby={`h-${cat.id}`}
            >
              <div className="px-5 pb-3">
                <h2 id={`h-${cat.id}`} className="rule-diamond">
                  <span className="flex shrink-0 items-center gap-2 font-display text-[17px] font-semibold tracking-tight">
                    <ArchMark />
                    {cat.name}
                    <span className="font-body text-[11.5px] font-normal text-muted">
                      {cat.items.length}
                    </span>
                  </span>
                </h2>
              </div>

              {stars.map((item) => (
                <SignatureCard key={`${cat.id}-sig-${item.name}`} item={item} />
              ))}

              {rest.length > 0 && (
                <ul className="menu-sheet mx-4">
                  {rest.map((item) => (
                    <Row key={`${cat.id}-${item.name}`} item={item} />
                  ))}
                </ul>
              )}
            </section>
          )
        })
      )}

      <WifiCard />

      {/* Footer: no ordering here, on purpose */}
      <div className="mx-4 mb-8 mt-7 rounded-xl2 border border-dashed border-line p-4 text-center">
        <p className="font-display text-[16px] font-semibold">{cafe.orderNote}</p>
        <a
          href={`tel:${cafe.phone}`}
          className="btn-ghost focus-ring mt-3 inline-flex text-[14px]"
        >
          <svg viewBox="0 0 24 24" fill="none" className="h-4 w-4" aria-hidden="true">
            <path
              d="M4.5 5.5c0 8 6 14 14 14l1.8-3.4-4-1.8-1.7 2a12.6 12.6 0 0 1-6.9-6.9l2-1.7-1.8-4L4.5 5.5z"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinejoin="round"
            />
          </svg>
          {t('call_staff')}
        </a>
        <p className="mt-3 text-[11.5px] text-muted">
          Prices in {cafe.currency} · Taxes as applicable · No personal data is collected
        </p>
      </div>
    </div>
  )
}
