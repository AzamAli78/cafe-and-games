import { useEffect, useRef, useState } from 'react'
import LakeHorizon from '@/components/LakeHorizon'
import { cafe } from '@/config/cafe.config'
import { useLang } from '@/lib/i18n'
import { useReducedMotion } from '@/lib/hooks'
import { daypartAt, skyFor, skyVars } from '@/lib/daypart'

const SEEN_KEY = 'cafeqr.arrived'
const HOLD_MS = 2100

/**
 * The first two seconds after a scan.
 *
 * A printed menu cannot greet you by time of day or know which table you are
 * at; this is the moment that makes an owner lean in. It shows once per
 * session, dissolves on its own, and a tap skips it — nobody is ever trapped
 * behind it on the way to the food.
 *
 * Under prefers-reduced-motion it never mounts at all.
 */
export default function Arrival({ table }: { table: number | null }) {
  const { t } = useLang()
  const reduced = useReducedMotion()
  const part = daypartAt()
  const sky = skyFor(part)

  const [show, setShow] = useState(() => {
    if (typeof sessionStorage === 'undefined') return false
    try {
      return sessionStorage.getItem(SEEN_KEY) !== '1'
    } catch {
      return false
    }
  })
  const [leaving, setLeaving] = useState(false)
  const timers = useRef<number[]>([])

  const dismiss = () => {
    if (leaving) return
    setLeaving(true)
    timers.current.push(window.setTimeout(() => setShow(false), 520))
  }

  useEffect(() => {
    if (!show) return
    try {
      sessionStorage.setItem(SEEN_KEY, '1')
    } catch {
      /* private mode: it simply shows again next load */
    }
    timers.current.push(window.setTimeout(() => dismiss(), HOLD_MS))
    const t = timers.current
    return () => t.forEach(clearTimeout)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [show])

  // Reduced motion: skip the whole thing, go straight to the menu.
  if (reduced || !show) return null

  return (
    <div
      role="presentation"
      onClick={dismiss}
      style={skyVars(part) as React.CSSProperties}
      className={`fixed inset-0 z-[100] overflow-hidden ${
        leaving ? 'animate-arrival-out pointer-events-none' : ''
      }`}
    >
      {/* Sky fills the screen; the skyline is only a band at the bottom, so
          the 400x200 artwork keeps its proportions instead of being zoomed
          four times over to cover a portrait phone. */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(to bottom, var(--sky-1) 0%, var(--sky-2) 62%, var(--sky-3) 100%)',
        }}
      />
      <LakeHorizon withSky={false} className="absolute inset-x-0 bottom-0 h-[200px] w-full" />

      {/* A wash so the type stays readable over any sky. */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(to bottom, rgb(0 0 0 / 0.34) 0%, rgb(0 0 0 / 0.08) 38%, rgb(0 0 0 / 0.46) 100%)',
        }}
      />

      {/* Sits in the sky, clear of the skyline band below. */}
      <div className="relative flex h-full flex-col items-center justify-center px-8 pb-[150px] text-center text-white">
        <p className="animate-rise-1 text-[13px] font-semibold uppercase tracking-[0.22em] text-white/80">
          {t(sky.greeting)}
        </p>

        <img
          src={cafe.logo}
          alt=""
          width={60}
          height={60}
          className="animate-rise-2 mt-5 h-15 w-15 rounded-2xl shadow-lg"
          style={{ height: 60, width: 60 }}
        />

        <h1 className="animate-rise-2 mt-4 font-display text-[34px] font-bold leading-[1.08] drop-shadow-sm">
          {cafe.name}
        </h1>
        <p className="animate-rise-3 mt-2 text-[14px] text-white/85">{cafe.tagline}</p>

        {table !== null && (
          <p className="animate-rise-4 mt-7 inline-flex items-center gap-2 rounded-full border border-white/35 bg-white/12 px-4 py-2 text-[13.5px] font-semibold backdrop-blur-sm">
            {t('seated_at')} <span className="font-display text-[16px]">{table}</span>
          </p>
        )}

        {/* Low enough to sit on the open water rather than across the palace. */}
        <p className="animate-rise-4 absolute bottom-5 text-[11.5px] uppercase tracking-[0.18em] text-white/60">
          {t('tap_to_skip')}
        </p>
      </div>
    </div>
  )
}
