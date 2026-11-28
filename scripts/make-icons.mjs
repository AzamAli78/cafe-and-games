/**
 * Generates the PWA PNG icons (public/pwa-192.png, public/pwa-512.png).
 *
 * Run it after you change the logo or theme:   node scripts/make-icons.mjs
 * It rasterises a small set of shapes by hand so the project needs no image
 * library and no binary assets in git history.
 */
import { deflateSync } from 'node:zlib'
import { writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const here = dirname(fileURLToPath(import.meta.url))
const out = join(here, '..', 'public')

const hex = (h) => {
  const n = parseInt(h.replace('#', ''), 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}

const BG_TOP = hex('#8b4a2a')
const BG_BOT = hex('#5e2f18')
const SUN_TOP = hex('#f2c56b')
const SUN_BOT = hex('#c68c38')
const CREAM = hex('#fdf8f1')

const lerp = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t))

/** Smooth 1px-ish edge so the shapes do not look jagged at 192px. */
const cov = (d) => Math.max(0, Math.min(1, 0.5 - d))

function render(size) {
  const px = new Uint8Array(size * size * 4)
  const s = size / 96 // design grid is the 96x96 logo.svg

  const put = (x, y, rgb, a) => {
    if (a <= 0) return
    const i = (y * size + x) * 4
    const prevA = px[i + 3] / 255
    const outA = a + prevA * (1 - a)
    for (let c = 0; c < 3; c++) {
      const prev = px[i + c]
      px[i + c] = Math.round((rgb[c] * a + prev * prevA * (1 - a)) / (outA || 1))
    }
    px[i + 3] = Math.round(outA * 255)
  }

  // Rounded-square background with a vertical gradient.
  const r = 26 * s
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const dx = Math.max(r - x, x - (size - r), 0)
      const dy = Math.max(r - y, y - (size - r), 0)
      const d = Math.hypot(dx, dy) - r
      put(x, y, lerp(BG_TOP, BG_BOT, y / size), cov(d))
    }
  }

  // Sun / lake-moon disc.
  const cx = 48 * s
  const cy = 38 * s
  const rad = 15 * s
  for (let y = Math.floor(cy - rad - 2); y <= cy + rad + 2; y++) {
    for (let x = Math.floor(cx - rad - 2); x <= cx + rad + 2; x++) {
      if (x < 0 || y < 0 || x >= size || y >= size) continue
      const d = Math.hypot(x - cx, y - cy) - rad
      const t = (y - (cy - rad)) / (2 * rad)
      put(x, y, lerp(SUN_TOP, SUN_BOT, Math.max(0, Math.min(1, t))), cov(d))
    }
  }

  // Cup bowl: rectangle top, rounded bottom.
  const left = 24 * s
  const right = 64 * s
  const top = 60 * s
  const bowlR = (right - left) / 2
  const bowlCy = top + 10 * s
  for (let y = Math.floor(top - 2); y <= bowlCy + bowlR + 2; y++) {
    for (let x = Math.floor(left - 2); x <= right + 2; x++) {
      if (x < 0 || y < 0 || x >= size || y >= size) continue
      let d
      if (y <= bowlCy) {
        d = Math.max(left - x, x - right, top - y)
      } else {
        d = Math.hypot(x - (left + bowlR), y - bowlCy) - bowlR
      }
      put(x, y, CREAM, cov(d))
    }
  }

  // Handle: ring segment on the right.
  const hcx = 69 * s
  const hcy = 71 * s
  const hr = 7.5 * s
  const hw = 2.2 * s
  for (let y = Math.floor(hcy - hr - 3); y <= hcy + hr + 3; y++) {
    for (let x = Math.floor(hcx - 1); x <= hcx + hr + 3; x++) {
      if (x < 0 || y < 0 || x >= size || y >= size) continue
      const d = Math.abs(Math.hypot(x - hcx, y - hcy) - hr) - hw
      if (x < hcx) continue
      put(x, y, CREAM, cov(d))
    }
  }

  return px
}

function png(size, px) {
  const raw = Buffer.alloc((size * 4 + 1) * size)
  for (let y = 0; y < size; y++) {
    raw[y * (size * 4 + 1)] = 0 // filter: none
    Buffer.from(px.buffer, y * size * 4, size * 4).copy(raw, y * (size * 4 + 1) + 1)
  }

  const crcTable = (() => {
    const t = new Int32Array(256)
    for (let n = 0; n < 256; n++) {
      let c = n
      for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
      t[n] = c
    }
    return t
  })()
  const crc = (buf) => {
    let c = -1
    for (const b of buf) c = crcTable[(c ^ b) & 0xff] ^ (c >>> 8)
    return (c ^ -1) >>> 0
  }
  const chunk = (type, data) => {
    const len = Buffer.alloc(4)
    len.writeUInt32BE(data.length)
    const body = Buffer.concat([Buffer.from(type, 'ascii'), data])
    const c = Buffer.alloc(4)
    c.writeUInt32BE(crc(body))
    return Buffer.concat([len, body, c])
  }

  const ihdr = Buffer.alloc(13)
  ihdr.writeUInt32BE(size, 0)
  ihdr.writeUInt32BE(size, 4)
  ihdr[8] = 8 // bit depth
  ihdr[9] = 6 // RGBA
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ])
}

for (const size of [192, 512]) {
  const file = join(out, `pwa-${size}.png`)
  writeFileSync(file, png(size, render(size)))
  console.log(`wrote public/pwa-${size}.png`)
}
