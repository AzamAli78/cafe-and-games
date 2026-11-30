import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from '@/App'
import '@/styles/index.css'
import { applyTheme, watchColorScheme } from '@/lib/theme'
import { initAnalytics, setAnalyticsTable } from '@/lib/analytics'
import { currentTableNumber } from '@/lib/table'
import { getLang } from '@/lib/i18n'

applyTheme()
watchColorScheme()
document.documentElement.lang = getLang()
setAnalyticsTable(currentTableNumber())
initAnalytics()

/**
 * Never show a guest yesterday's menu.
 *
 * The service worker already activates the moment it installs (Workbox is
 * generated with skipWaiting + clientsClaim), but the page currently on
 * screen keeps the HTML and JS it originally loaded — so the first visit
 * after a deploy renders the OLD build and only the second one is fresh.
 * On a phone that has had the demo open, that looks exactly like "the new
 * features aren't live".
 *
 * Reloading once when a new worker takes control closes that gap. The
 * `controller` check matters: on a first-ever install there is no previous
 * controller, and `controllerchange` fires anyway — without the guard every
 * brand-new visitor would get a pointless reload.
 */
if ('serviceWorker' in navigator && navigator.serviceWorker.controller) {
  let reloaded = false
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (reloaded) return
    reloaded = true
    window.location.reload()
  })
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
