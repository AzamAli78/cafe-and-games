import { useCallback, useEffect, useRef, useState } from 'react'

/** True when the phone asks for less animation. */
export function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(() =>
    typeof window !== 'undefined'
      ? (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false)
      : false,
  )
  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)')
    if (!mq) return
    const h = () => setReduced(mq.matches)
    mq.addEventListener('change', h)
    return () => mq.removeEventListener('change', h)
  }, [])
  return reduced
}

type WakeLockSentinelLike = { release: () => Promise<void>; released: boolean }

/**
 * Keeps the screen on during a game. No-ops where the API is missing
 * (Safari on older iOS) — the game still works, the screen just dims.
 */
export function useWakeLock(active: boolean): void {
  const ref = useRef<WakeLockSentinelLike | null>(null)

  useEffect(() => {
    let cancelled = false
    const nav = navigator as Navigator & {
      wakeLock?: { request: (type: 'screen') => Promise<WakeLockSentinelLike> }
    }

    const acquire = async () => {
      if (!active || !nav.wakeLock) return
      try {
        const sentinel = await nav.wakeLock.request('screen')
        if (cancelled) {
          void sentinel.release()
          return
        }
        ref.current = sentinel
      } catch {
        /* denied or not allowed in this context */
      }
    }

    const onVisible = () => {
      if (document.visibilityState === 'visible' && active && !ref.current?.released) void acquire()
    }

    void acquire()
    document.addEventListener('visibilitychange', onVisible)

    return () => {
      cancelled = true
      document.removeEventListener('visibilitychange', onVisible)
      const s = ref.current
      ref.current = null
      if (s && !s.released) void s.release().catch(() => {})
    }
  }, [active])
}

type OrientationLockScreen = Screen & {
  orientation?: ScreenOrientation & { lock?: (o: string) => Promise<void> }
}

/**
 * Tries to lock to landscape. Returns whether the phone is currently landscape
 * so the caller can show a "rotate your phone" hint when the lock is refused
 * (which it is on iOS Safari and outside fullscreen on Android).
 */
export function useLandscapeLock(active: boolean): { isLandscape: boolean; locked: boolean } {
  const [isLandscape, setIsLandscape] = useState(
    () => typeof window !== 'undefined' && window.innerWidth > window.innerHeight,
  )
  const [locked, setLocked] = useState(false)

  useEffect(() => {
    const measure = () => setIsLandscape(window.innerWidth > window.innerHeight)
    measure()
    window.addEventListener('resize', measure)
    window.addEventListener('orientationchange', measure)
    return () => {
      window.removeEventListener('resize', measure)
      window.removeEventListener('orientationchange', measure)
    }
  }, [])

  useEffect(() => {
    if (!active) return
    const scr = screen as OrientationLockScreen
    let didLock = false
    scr.orientation
      ?.lock?.('landscape')
      .then(() => {
        didLock = true
        setLocked(true)
      })
      .catch(() => setLocked(false))
    return () => {
      if (didLock) {
        try {
          scr.orientation?.unlock?.()
        } catch {
          /* ignore */
        }
      }
      setLocked(false)
    }
  }, [active])

  return { isLandscape, locked }
}

/**
 * requestAnimationFrame ticker driven by Date.now(), so a backgrounded or
 * throttled tab resumes with the correct remaining time instead of drifting.
 */
export function useTimestampTimer(
  running: boolean,
  onTick: (elapsedMs: number) => void,
  deps: unknown[] = [],
): { restart: () => void } {
  const startRef = useRef<number>(Date.now())
  const cbRef = useRef(onTick)
  cbRef.current = onTick

  const restart = useCallback(() => {
    startRef.current = Date.now()
  }, [])

  useEffect(() => {
    if (!running) return
    startRef.current = Date.now()
    let raf = 0
    const loop = () => {
      cbRef.current(Date.now() - startRef.current)
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running, ...deps])

  return { restart }
}

/** Blocks text selection + pull-to-refresh while a game is on screen. */
export function useNoSelect(active: boolean): void {
  useEffect(() => {
    if (!active) return
    const body = document.body
    const prevSelect = body.style.userSelect
    const prevOverscroll = body.style.overscrollBehavior
    body.style.userSelect = 'none'
    body.style.overscrollBehavior = 'none'
    return () => {
      body.style.userSelect = prevSelect
      body.style.overscrollBehavior = prevOverscroll
    }
  }, [active])
}

/**
 * True once the guest has scrolled down past `threshold`, false again as soon
 * as they scroll back up. Used to slide the branding header out of the way:
 * on a 320x568 phone the sticky menu chrome was taking 35% of the screen, and
 * this hands most of that back while keeping search and the chips pinned.
 */
export function useHideOnScroll(threshold = 90): boolean {
  const [hidden, setHidden] = useState(false)

  useEffect(() => {
    let lastY = window.scrollY
    let queued = false

    const update = () => {
      queued = false
      const y = window.scrollY
      const delta = y - lastY
      if (y <= threshold) {
        setHidden(false)
        lastY = y
        return
      }
      // A dead zone, so a shaky thumb does not flip the header on and off.
      if (delta > 6) {
        setHidden(true)
        lastY = y
      } else if (delta < -6) {
        setHidden(false)
        lastY = y
      }
    }

    const onScroll = () => {
      if (queued) return
      queued = true
      requestAnimationFrame(update)
    }

    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [threshold])

  return hidden
}
