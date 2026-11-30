# Cafe Table-QR Demo — Lakeview Roast

A guest scans the QR code on their table, lands on the cafe's menu, and can flip
to a **Games** tab to play two quick games. Built to be shown live to cafe
owners on their own phones, and re-branded for a new cafe in about 20 minutes.

**Demo cafe is fictional.** "Lakeview Roast, Udaipur" and its logo are made up
for this demo. No real brand's name, logo or trademark is used anywhere.

```bash
npm install
npm run dev          # then open http://localhost:5173/?t=3
```

---

## What it is (and deliberately is not)

| It is | It is not |
| --- | --- |
| A read-only digital menu | A cart, ordering or checkout flow |
| Two games guests can play at the table | A login, account or loyalty system |
| A static site — no server, no database | Anything that stores personal data |

The menu footer says **"Ready to order? Call our staff to your table."** That is
the whole ordering story, on purpose.

No cookies are set. Analytics is off unless you explicitly configure it (see
below), and even then it only sends an event name and a table number.

---

## Stack

Vite · React 18 · TypeScript · Tailwind CSS · `vite-plugin-pwa` (installable +
offline) · `qrcode` for the table codes · Vitest for unit tests.

Initial JS is about **59 KB gzipped**; each game is a separate lazy chunk of
4–6 KB that only downloads when a guest opens it. Every piece of artwork in
the app is inline SVG, so the whole visual identity costs no image bytes.

### The look, and why

The demo has to survive being held up next to whatever template the owner was
shown last week, so it is built around one idea: **this cafe, on this lake, at
this hour.**

- **A jharokha runs through it.** The cusped Rajasthani arch — the shape of
  every palace window in the city — frames the signature dishes, the game
  cards and the section marks. One SVG mask (`.arch` in `index.css`) stretches
  to any box, so the motif costs a few hundred bytes.
- **The sky knows what time it is.** `src/lib/daypart.ts` splits the day into
  dawn / day / dusk / night and repaints the hero behind the Udaipur skyline.
  An owner opening the demo at 7pm gets the Pichola sunset. This is deliberately
  kept off `--c-bg` and `--c-text`, so text contrast can never drift with the
  clock.
- **The menu is set like a printed menu**, not like a settings screen: one
  ruled sheet, dish name, a run of leader dots, price on the right margin.
- **An arrival moment.** The first two seconds after a scan show the lake, the
  greeting and the table number, then dissolve. Once per session, tap to skip,
  and it never mounts at all under `prefers-reduced-motion`.

### Choices worth knowing about

- **No router.** Two tabs and a game stack are plain state — a router would
  have cost more bytes than it saved.
- **Theme via CSS variables.** `cafe.config.ts` holds hex colours; they are
  written onto `:root` at startup, so one config edit re-skins everything,
  including dark mode.
- **Timers run off `Date.now()`, never counted intervals.** A phone that locks
  mid-round, or a tab the browser throttles, resumes on the correct word or
  question instead of drifting behind.
- **Fonts** (Fraunces + DM Sans) load from Google Fonts with `display=swap`, and
  the service worker caches them after the first visit. To go fully self-hosted,
  drop `.woff2` files into `public/fonts/`, `@font-face` them in
  `src/styles/index.css` and delete the `<link>` tags in `index.html`.

### Folder map

```
src/
  config/cafe.config.ts   ← edit me (branding, colours, links, Wi-Fi)
  config/menu.ts          ← edit me (categories and items)
  components/             app shell, menu, games hub, results screen
  components/CafeHero     the lake hero, shared by both tabs
  components/LakeHorizon  the Udaipur skyline, pure SVG
  components/Arrival      the two-second welcome after a scan
  games/word/             Guess the Word  (words.ts, roundMachine.ts)
  games/quiz/             Udaipur City Quiz (questions.ts, scoring.ts)
  lib/daypart.ts          time of day -> sky palette + greeting
  lib/                    theme, table parser, analytics, sound, hooks, i18n
scripts/qr.mjs            table QR codes + printable table tents
scripts/make-icons.mjs    regenerates the PWA PNG icons
```

---

## Re-brand for a new cafe in 20 minutes

You only ever touch **two files**. Nothing in `components/` or `games/` needs to
change.

### 1. `src/config/cafe.config.ts` — about 5 minutes

```ts
export const cafe: CafeConfig = {
  name: 'Lakeview Roast',
  tagline: 'Coffee by the lake · Udaipur',
  logo: '/logo.svg',                 // drop a square file in public/
  siteUrl: 'https://your-site.vercel.app',
  googleReviewUrl: 'https://search.google.com/local/writereview?placeid=...',
  instagram: 'lakeviewroast',        // no @
  phone: '+919000000000',
  wifi: { ssid: 'Cafe_Guest', password: 'something' },  // delete the key to hide the card
  currency: '₹',
  orderNote: 'Ready to order? Call our staff to your table.',
  theme: { primary: '#8b4a2a', accent: '#c68c38', background: '#fdf8f1', text: '#1f1b16', dark: { ... } },
}
```

- **Logo:** any square SVG or PNG in `public/`. Then run
  `node scripts/make-icons.mjs` if you want the installed-app icon to match.
- **Colours:** set `primary`, `accent`, `background`, `text`. The rest
  (`card`, `muted`, `line`) are derived if you leave them out. The `dark` block
  overrides any of them when the guest's phone is in dark mode — set at minimum
  a dark `background` and a light `text` there.
- **Google review link:** find the place on Google Maps → Share → or use
  `https://search.google.com/local/writereview?placeid=<PLACE_ID>`.

### 2. `src/config/menu.ts` — about 15 minutes

```ts
{
  name: 'Cappuccino',
  price: 150,                 // plain number, the ₹ comes from the config
  description: 'Double shot under a thick cocoa-dusted cap.',
  veg: true,                  // green dot; false = red dot
  badge: 'Bestseller',        // or "Chef's pick" | 'New' | leave out
  available: false,           // greys the row and shows "Sold out today"
  image: '/menu/cappuccino.svg',  // optional, square crops look best
  signature: true,            // lifts it out of the list into an arch-framed card
}
```

**`signature` is the one to use well.** It pulls a dish out of the ruled list
and gives it a large arch-framed card, so the eye lands somewhere on every
section. One per category, two at the very most — three stars means no stars.
The demo ships with Cappuccino, Hot Chocolate Brownie and Dal Baati Churma
marked.

Categories render in the order you list them, and the chips and scroll-spy pick
that order up automatically. Give each category a lowercase `id` with no spaces.

### 3. Check it

```bash
npm run dev
```

Open `http://localhost:5173/?t=3`, confirm the header shows **Table 3**, then
run through the checklist at the bottom of this file.

---

## Table QR codes

```bash
npm run qr -- --url https://your-site.vercel.app --tables 1-12
```

Other forms: `--tables 7`, `--tables 1,2,5,8-10`, plus `--out <dir>` and
`--size <px>` for the PNGs. Leave `--url` off to use `siteUrl` from
`cafe.config.ts`.

For every table it writes into `qr-output/`:

| File | Use |
| --- | --- |
| `table-5.svg` | vector, hand to a printer |
| `table-5.png` | 1024 px raster, fine for WhatsApp or an office printer |
| `table-tent-5.html` | one A6 table tent |
| `table-tents.html` | every tent in one file, one per page |

Each code points at `https://your-site/?t=5`, which the app reads to show
"Table 5" in the header. A code with no `?t=` still works — the table chip just
hides itself.

**Printing:** open `qr-output/table-tents.html` in a browser → Ctrl+P → paper
size **A6**, margins **None**, and turn **on** "Background graphics" so the
border and cream card print. The codes use error-correction level H, so they
still scan with a coffee ring across a corner.

---

## Deploy to Vercel

1. Push this repo to GitHub.
2. Vercel → **Add New → Project** → import the repo.
3. Leave **Root Directory** at the repo root — the app lives there. Framework
   preset is detected as Vite; build command `npm run build`, output `dist`.
4. Deploy, then copy the live URL into `siteUrl` in `cafe.config.ts` and
   regenerate the QR codes with that URL.

Netlify works the same way — `netlify.toml` already sets the build command and
publish directory.

There is no server and no environment variable you must set.

---

## Analytics (optional, off by default)

Nothing loads and no event fires unless you set `VITE_ANALYTICS_URL`. Create
`.env.local`:

```bash
VITE_ANALYTICS_PROVIDER=umami          # or: plausible
VITE_ANALYTICS_URL=https://analytics.example.com/script.js
VITE_ANALYTICS_SITE_ID=your-site-id    # Umami website id, or Plausible domain
```

Events, each tagged with the table number: `menu_viewed`, `game_started`,
`game_completed`, `share_clicked`, `google_review_clicked`. That is what lets
you later tell an owner "guests at table 7 played 14 rounds last week".

---

## Tests and checks

```bash
npm test          # Vitest, 68 tests
npm run build     # tsc -b + vite build
```

Covered: the word-round timing and state machine (including a throttled tab
catching up), quiz scoring and option shuffling, the theme resolver, the
time-of-day sky (every hour maps to a daypart, every daypart to a distinct
sky), and the table-number parser — round-tripped against the URLs the QR script actually
writes.

---

## Manual test checklist on a real phone

Open the site on an actual phone, not just a desktop window.

**Setup**

- [ ] Scan a printed QR from `qr-output/` — the welcome screen names the right
      table, then dissolves into the menu on its own.
- [ ] The greeting matches the clock: morning / afternoon / evening, and the
      sky behind the skyline changes with it. Worth checking once after dark —
      that is the version owners react to.
- [ ] Scan the same code again in the same session — the welcome does not
      replay, you go straight to the menu.
- [ ] Open the plain URL with no `?t=` — the table chip is gone, nothing breaks.

**Menu**

- [ ] Category chips scroll sideways and highlight as you scroll the list.
- [ ] Tapping a chip jumps to that section and the chip centres itself.
- [ ] Search filters as you type; "Veg" and "Non-veg" toggle off when tapped
      again.
- [ ] Sold-out items are greyed with "Sold out today".
- [ ] Wi-Fi **Copy** puts the password on the clipboard.
- [ ] "Call staff" opens the dialler with the right number.
- [ ] Scroll down — the cafe name and logo slide away and the search box plus
      chips stay pinned; scroll up a little and the branding comes straight back.
- [ ] Nothing overflows sideways — no horizontal scrollbar anywhere.
- [ ] Tap the search box — the page does **not** zoom in (iOS Safari).

**Guess the Word**

- [ ] Pick a category → instructions → **Start** → 3-2-1-Go! with a beep each.
- [ ] Each word holds for 10 seconds, the ring empties, and the last 3 seconds
      tick and buzz.
- [ ] Hold the phone to your forehead at arm's length — the word is readable
      from about 1.5 m, in both portrait and landscape.
- [ ] The screen does **not** dim or lock during a round (Wake Lock).
- [ ] Lock the phone mid-round, wait 15 s, unlock — it resumes on the right word
      rather than lagging behind.
- [ ] Recap lists all 5 words, tapping toggles them, the score matches.
- [ ] Optional: turn on **Tilt to score** before Start, accept the iOS motion
      prompt, tilt down for correct / up to skip.

**Udaipur City Quiz**

- [ ] 10 questions, 4 options, answer order differs between runs.
- [ ] The 20-second bar runs down; letting it hit zero marks the question wrong
      and still shows the fun fact.
- [ ] The gear icon turns the timer off and the choice survives a reload.

**Results and sharing**

- [ ] Score, title and ring look right; a high score fires confetti.
- [ ] **Share on WhatsApp** opens WhatsApp with the score and the site URL
      pre-filled (it does not send anything on its own).
- [ ] "Rate us on Google" and the Instagram link open the right pages.
- [ ] **Play again** and **Another game** both work.

**Across the app**

- [ ] Sound toggle off → every game is still fully playable.
- [ ] Phone in dark mode → text stays readable, nothing washes out.
- [ ] Phone with "Reduce Motion" on → the welcome screen is skipped entirely,
      no confetti, no animation, everything still usable.
- [ ] Add to Home Screen, then switch the phone to aeroplane mode and reopen —
      the menu and both games still load (PWA offline).
- [ ] Try it on both Chrome (Android) and Safari (iOS).

---

## Known limits

- **The welcome screen shows once per session.** That is deliberate: a guest
  re-opening the tab mid-meal should land on the food. To demo it again, close
  the tab and scan afresh, or open a private window.
- **The sky follows the phone's clock**, not sunrise tables for Udaipur. A
  phone set to the wrong timezone will show the wrong sky; nothing else breaks.

- **Orientation lock** is refused by iOS Safari and by Android outside
  fullscreen, so the word game shows a "rotate your phone sideways" hint instead
  of forcing it. This is the expected behaviour, not a bug.
- **Vibration** does nothing on iOS — Safari has no Vibration API. Sound and the
  visual countdown carry the same signal.
- **Quiz facts** are in `src/games/quiz/questions.ts`. Every question has been
  checked against published sources, and the entries that were once uncertain
  carry a comment saying what the sources actually support. Claims that sources
  hedge are hedged here too. Still read the file once before showing an owner —
  it is 38 questions and you know the city better than the sources do.
- **Hindi toggle** covers UI labels only. Menu item names stay in English by
  design — a half-translated food menu reads worse than an English one.
