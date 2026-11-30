import { useEffect, useState } from 'react'

/**
 * UI labels only. Menu item names stay in English on purpose — owners write
 * them once in menu.ts and we must not half-translate a food menu.
 */
export type Lang = 'en' | 'hi'

const KEY = 'cafeqr.lang'

const dict = {
  menu: { en: 'Menu', hi: 'मेन्यू' },
  games: { en: 'Games', hi: 'गेम्स' },
  table: { en: 'Table', hi: 'टेबल' },
  search_items: { en: 'Search the menu', hi: 'मेन्यू खोजें' },
  all: { en: 'All', hi: 'सभी' },
  veg_only: { en: 'Veg', hi: 'वेज' },
  nonveg_only: { en: 'Non-veg', hi: 'नॉन-वेज' },
  sold_out: { en: 'Sold out today', hi: 'आज खत्म' },
  no_results: { en: 'Nothing matched that.', hi: 'कुछ नहीं मिला।' },
  clear: { en: 'Clear', hi: 'हटाएँ' },
  wifi: { en: 'Guest Wi-Fi', hi: 'गेस्ट वाई-फ़ाई' },
  password: { en: 'Password', hi: 'पासवर्ड' },
  copied: { en: 'Copied', hi: 'कॉपी हो गया' },
  copy: { en: 'Copy', hi: 'कॉपी' },
  call_staff: { en: 'Call staff', hi: 'स्टाफ़ को बुलाएँ' },
  play: { en: 'Play', hi: 'खेलें' },
  back_to_games: { en: 'Back to games', hi: 'गेम्स पर वापस' },
  play_again: { en: 'Play again', hi: 'फिर खेलें' },
  try_another: { en: 'Another game', hi: 'दूसरा गेम' },
  share_whatsapp: { en: 'Share on WhatsApp', hi: 'WhatsApp पर भेजें' },
  rate_google: { en: 'Enjoyed it? Rate us on Google', hi: 'मज़ा आया? Google पर रेटिंग दें' },
  follow_insta: { en: 'Follow us on Instagram', hi: 'Instagram पर फ़ॉलो करें' },
  your_score: { en: 'Your score', hi: 'आपका स्कोर' },
  sound_on: { en: 'Sound on', hi: 'आवाज़ चालू' },
  sound_off: { en: 'Sound off', hi: 'आवाज़ बंद' },
  start: { en: 'Start', hi: 'शुरू करें' },
  go: { en: 'Go!', hi: 'चलो!' },
  minutes_short: { en: 'min', hi: 'मिनट' },
  rotate_hint: { en: 'Rotate your phone sideways', hi: 'फ़ोन को साइड में घुमाएँ' },
  greet_morning: { en: 'Good morning', hi: 'सुप्रभात' },
  greet_afternoon: { en: 'Good afternoon', hi: 'नमस्कार' },
  greet_evening: { en: 'Good evening', hi: 'शुभ संध्या' },
  greet_night: { en: 'Good evening', hi: 'शुभ रात्रि' },
  welcome_to: { en: 'Welcome to', hi: 'आपका स्वागत है' },
  seated_at: { en: 'You are seated at', hi: 'आपकी टेबल' },
  signature: { en: 'Signature', hi: 'ख़ास' },
  tap_to_skip: { en: 'Tap to continue', hi: 'जारी रखने के लिए टैप करें' },
} as const

export type StringKey = keyof typeof dict

let current: Lang =
  (typeof localStorage !== 'undefined' && (localStorage.getItem(KEY) as Lang | null)) || 'en'

const listeners = new Set<() => void>()

export function getLang(): Lang {
  return current
}

export function setLang(lang: Lang): void {
  current = lang
  try {
    localStorage.setItem(KEY, lang)
  } catch {
    /* private mode */
  }
  document.documentElement.lang = lang
  listeners.forEach((l) => l())
}

export function t(key: StringKey, lang: Lang = current): string {
  return dict[key][lang]
}

/** Re-renders the component whenever the language toggle flips. */
export function useLang(): { lang: Lang; t: (k: StringKey) => string; setLang: (l: Lang) => void } {
  const [lang, setLocal] = useState<Lang>(current)
  useEffect(() => {
    const l = () => setLocal(current)
    listeners.add(l)
    return () => {
      listeners.delete(l)
    }
  }, [])
  return { lang, t: (k: StringKey) => t(k, lang), setLang }
}
