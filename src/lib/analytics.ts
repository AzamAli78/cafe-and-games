/**
 * Analytics is OFF by default and collects no personal data.
 *
 * It only does anything when VITE_ANALYTICS_URL is set at build time, e.g.
 *   VITE_ANALYTICS_URL=https://analytics.example.com/script.js
 *   VITE_ANALYTICS_SITE_ID=xxxxxxxx-xxxx-xxxx            (Umami)
 *   VITE_ANALYTICS_PROVIDER=umami | plausible             (default: umami)
 *
 * With no URL set, track() is a no-op and no script or cookie is loaded at all.
 */

export type TrackEvent =
  | 'menu_viewed'
  | 'game_started'
  | 'game_completed'
  | 'share_clicked'
  | 'google_review_clicked'

type Props = Record<string, string | number | boolean | null | undefined>

declare global {
  interface Window {
    umami?: { track: (event: string, data?: Props) => void }
    plausible?: (event: string, opts?: { props?: Props }) => void
  }
}

const url = import.meta.env.VITE_ANALYTICS_URL as string | undefined
const siteId = import.meta.env.VITE_ANALYTICS_SITE_ID as string | undefined
const provider = (import.meta.env.VITE_ANALYTICS_PROVIDER as string | undefined) ?? 'umami'

export const analyticsEnabled = Boolean(url)

let loaded = false

/** Injects the provider script once, and only if a URL was configured. */
export function initAnalytics(): void {
  if (!analyticsEnabled || loaded || typeof document === 'undefined') return
  loaded = true
  const s = document.createElement('script')
  s.defer = true
  s.src = url as string
  if (provider === 'umami' && siteId) s.setAttribute('data-website-id', siteId)
  if (provider === 'plausible' && siteId) s.setAttribute('data-domain', siteId)
  document.head.appendChild(s)
}

/**
 * Fire an event. Always safe to call: does nothing unless analytics is configured.
 * The table number rides along on every event so owners can see which tables play.
 */
export function track(event: TrackEvent, props: Props = {}): void {
  if (!analyticsEnabled) return
  try {
    if (window.umami?.track) {
      window.umami.track(event, props)
    } else if (typeof window.plausible === 'function') {
      window.plausible(event, { props })
    }
  } catch {
    /* analytics must never break the app */
  }
}

/** Set once at startup so every event carries the table. */
let tableNumber: number | null = null
export function setAnalyticsTable(t: number | null): void {
  tableNumber = t
}
export function withTable(props: Props = {}): Props {
  return { table: tableNumber ?? 'unknown', ...props }
}
