/**
 * ─────────────────────────────────────────────────────────────────────────────
 *  FILE 1 OF 2 THAT YOU EDIT WHEN RE-BRANDING FOR A NEW CAFE.
 *  The other one is src/config/menu.ts
 *
 *  Everything cafe-specific lives here. No component needs to change.
 *  See README.md → "Re-brand for a new cafe in 20 minutes".
 * ─────────────────────────────────────────────────────────────────────────────
 */

export type CafeTheme = {
  /** Main brand colour: buttons, active tab, headings accents. Hex. */
  primary: string
  /** Secondary highlight: badges, rings, confetti. Hex. */
  accent: string
  /** Page background. Hex. */
  background: string
  /** Body text. Hex. */
  text: string
  /** Optional fine-tuning. Sensible values are derived if you leave these out. */
  card?: string
  muted?: string
  line?: string
  /** Optional dark-mode overrides (dark mode follows the phone's system setting). */
  dark?: Partial<Omit<CafeTheme, 'dark'>>
}

export type WifiCard = {
  /** Network name shown on the menu. */
  ssid: string
  /** Password shown on the menu. Leave out the whole `wifi` block to hide the card. */
  password: string
}

export type CafeConfig = {
  name: string
  tagline: string
  /** Path inside /public, e.g. '/logo.svg'. Square artwork works best. */
  logo: string
  /** Shown on the share message and the table tent. No trailing slash. */
  siteUrl: string
  /** "Rate us on Google" link. Paste the cafe's Google review URL. */
  googleReviewUrl: string
  /** Instagram handle without the @. */
  instagram: string
  /** Shown as a tap-to-call link in the menu footer. */
  phone: string
  /** Optional Wi-Fi card on the menu. Omit the key to hide it. */
  wifi?: WifiCard
  theme: CafeTheme
  /** Currency symbol in front of every price. */
  currency: string
  /** Footer note under the menu. Keep the "call our staff" nudge — there is no ordering. */
  orderNote: string
}

export const cafe: CafeConfig = {
  name: 'Lakeview Roast',
  tagline: 'Coffee by the lake · Udaipur',
  logo: '/logo.svg',
  siteUrl: 'https://lakeview-roast-demo.vercel.app',
  googleReviewUrl: 'https://search.google.com/local/writereview?placeid=REPLACE_WITH_PLACE_ID',
  instagram: 'lakeviewroast',
  phone: '+919000000000',
  wifi: {
    ssid: 'LakeviewRoast_Guest',
    password: 'pichola2024',
  },
  currency: '₹',
  orderNote: 'Ready to order? Call our staff to your table.',
  theme: {
    primary: '#8b4a2a',
    accent: '#c68c38',
    background: '#fdf8f1',
    text: '#1f1b16',
    card: '#ffffff',
    muted: '#786d60',
    line: '#e8ded0',
    dark: {
      primary: '#d98b5c',
      accent: '#e0ad5c',
      background: '#1a1613',
      text: '#f6efe6',
      card: '#241f1a',
      muted: '#a79a8a',
      line: '#3a322a',
    },
  },
}
