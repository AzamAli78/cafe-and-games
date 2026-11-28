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

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
