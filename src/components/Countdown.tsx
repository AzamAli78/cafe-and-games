import { useEffect, useState } from 'react'
import { beep, beepGo } from '@/lib/sound'
import { useLang } from '@/lib/i18n'

/** Full-screen 3 - 2 - 1 - Go!  Timestamp driven, so throttling cannot stall it. */
export default function Countdown({ onDone }: { onDone: () => void }) {
  const { t } = useLang()
  const [step, setStep] = useState(3)

  useEffect(() => {
    const start = Date.now()
    let lastStep = 4
    let raf = 0
    const loop = () => {
      const elapsed = Date.now() - start
      const next = 3 - Math.floor(elapsed / 800)
      if (next !== lastStep) {
        lastStep = next
        if (next > 0) beep()
        else if (next === 0) beepGo()
        setStep(Math.max(next, 0))
      }
      if (elapsed >= 3 * 800 + 650) {
        onDone()
        return
      }
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [onDone])

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-surface no-select"
      role="status"
      aria-live="polite"
    >
      <span
        key={step}
        className="animate-count-pulse font-display font-bold text-primary"
        style={{ fontSize: step === 0 ? 'clamp(64px, 18vw, 140px)' : 'clamp(96px, 32vw, 220px)' }}
      >
        {step === 0 ? t('go') : step}
      </span>
    </div>
  )
}
