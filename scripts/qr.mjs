#!/usr/bin/env node
/**
 * Print-ready table QR codes.
 *
 *   npm run qr -- --url https://lakeview-roast.vercel.app --tables 1-12
 *   npm run qr -- --url https://example.com --tables 1,2,5,8-10 --out qr-output
 *
 * Writes, for each table n:
 *   qr-output/table-<n>.svg      vector, for a printer
 *   qr-output/table-<n>.png      raster, for WhatsApp / a quick print
 *   qr-output/table-tent-<n>.html  A6 table tent, open and press Ctrl+P
 *   qr-output/table-tents.html     every tent in one file, one per page
 *
 * Each code points at <url>/?t=<n>, which the app reads to show "Table n".
 */
import { mkdir, writeFile } from 'node:fs/promises'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import QRCode from 'qrcode'

const here = dirname(fileURLToPath(import.meta.url))
const projectRoot = resolve(here, '..')

/* ── arguments ──────────────────────────────────────────────────────── */

function parseArgs(argv) {
  const args = {}
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i]
    if (!a.startsWith('--')) continue
    const key = a.slice(2)
    const next = argv[i + 1]
    if (next === undefined || next.startsWith('--')) {
      args[key] = true
    } else {
      args[key] = next
      i++
    }
  }
  return args
}

/** '1-12', '3', '1,2,5,8-10' -> [1,2,...]. Throws on anything else. */
export function parseTables(spec) {
  if (spec == null || spec === true || String(spec).trim() === '') {
    throw new Error('--tables is required, e.g. --tables 1-12')
  }
  const out = []
  for (const part of String(spec).split(',')) {
    const chunk = part.trim()
    if (chunk === '') continue
    const range = chunk.match(/^(\d{1,3})\s*-\s*(\d{1,3})$/)
    if (range) {
      const from = Number(range[1])
      const to = Number(range[2])
      if (from < 1 || to < from) throw new Error(`Bad table range: "${chunk}"`)
      for (let n = from; n <= to; n++) out.push(n)
      continue
    }
    if (!/^\d{1,3}$/.test(chunk)) throw new Error(`Bad table number: "${chunk}"`)
    const n = Number(chunk)
    if (n < 1) throw new Error(`Table numbers start at 1, got "${chunk}"`)
    out.push(n)
  }
  const unique = [...new Set(out)].sort((a, b) => a - b)
  if (unique.length === 0) throw new Error('No tables to generate')
  return unique
}

/** Joins the site URL and the ?t= parameter without doubling slashes. */
export function tableUrl(base, n) {
  const url = new URL(String(base))
  url.searchParams.set('t', String(n))
  return url.toString()
}

/* ── the table tent ─────────────────────────────────────────────────── */

const escapeHtml = (s) =>
  String(s).replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
  )

function tentPage(cafeName, tagline, n, svg, bodyOnly = false) {
  const card = `
    <section class="tent">
      <p class="eyebrow">${escapeHtml(tagline)}</p>
      <h1>${escapeHtml(cafeName)}</h1>
      <div class="qr">${svg}</div>
      <p class="cta">Scan for the menu &amp; play games</p>
      <p class="table">Table ${n}</p>
    </section>`

  if (bodyOnly) return card

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>${escapeHtml(cafeName)} — Table ${n}</title>
<style>${tentCss()}</style>
</head>
<body>${card}</body>
</html>`
}

function tentCss() {
  return `
  @page { size: A6; margin: 0; }
  * { box-sizing: border-box; }
  body {
    margin: 0;
    font-family: Georgia, "Times New Roman", serif;
    background: #f4efe7;
    color: #1f1b16;
  }
  .tent {
    width: 105mm;
    height: 148mm;
    margin: 0 auto;
    padding: 12mm 9mm;
    background: #fdf8f1;
    border: 1.2mm solid #8b4a2a;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    text-align: center;
    page-break-after: always;
    break-after: page;
  }
  .tent:last-child { page-break-after: auto; break-after: auto; }
  .eyebrow {
    margin: 0 0 2mm;
    font-family: "Helvetica Neue", Arial, sans-serif;
    font-size: 9pt;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: #8b4a2a;
  }
  h1 { margin: 0 0 6mm; font-size: 24pt; line-height: 1.1; }
  .qr { width: 52mm; height: 52mm; }
  .qr svg { width: 100%; height: 100%; display: block; }
  .cta {
    margin: 6mm 0 0;
    font-family: "Helvetica Neue", Arial, sans-serif;
    font-size: 11pt;
    font-weight: 600;
  }
  .table {
    margin: 3mm 0 0;
    font-family: "Helvetica Neue", Arial, sans-serif;
    font-size: 10pt;
    color: #786d60;
  }
  @media screen {
    body { padding: 10mm 0; }
    .tent { box-shadow: 0 6px 30px rgba(0,0,0,0.15); margin-bottom: 8mm; }
  }`
}

/* ── the cafe name, read out of the app config ──────────────────────── */

async function readCafeMeta() {
  // cafe.config.ts is TypeScript, so pull the three strings out with a regex
  // rather than dragging a TS loader into a one-shot script.
  const { readFile } = await import('node:fs/promises')
  const src = await readFile(join(projectRoot, 'src/config/cafe.config.ts'), 'utf8')
  const pick = (key, fallback) => {
    const m = src.match(new RegExp(`\\n\\s*${key}:\\s*(['"\`])([\\s\\S]*?)\\1`))
    return m ? m[2] : fallback
  }
  return {
    name: pick('name', 'Our Cafe'),
    tagline: pick('tagline', ''),
    siteUrl: pick('siteUrl', ''),
  }
}

/* ── main ───────────────────────────────────────────────────────────── */

async function main() {
  const args = parseArgs(process.argv.slice(2))

  if (args.help || args.h) {
    console.log(
      [
        'Usage: npm run qr -- --url <site> --tables <spec> [--out qr-output]',
        '',
        '  --url     Site the QR codes point at. Defaults to siteUrl in cafe.config.ts.',
        '  --tables  1-12  |  3  |  1,2,5,8-10',
        '  --out     Output directory (default: qr-output)',
        '  --size    PNG size in pixels (default: 1024)',
      ].join('\n'),
    )
    return
  }

  const meta = await readCafeMeta()
  const base = args.url === true || !args.url ? meta.siteUrl : args.url
  if (!base) {
    throw new Error('No URL. Pass --url https://your-site.com or set siteUrl in cafe.config.ts')
  }
  // Fail fast on a typo'd URL rather than printing 12 broken codes.
  new URL(base)

  const tables = parseTables(args.tables)
  const outDir = resolve(projectRoot, args.out === true || !args.out ? 'qr-output' : args.out)
  const pngSize = Number(args.size) > 0 ? Number(args.size) : 1024

  await mkdir(outDir, { recursive: true })

  const svgOptions = {
    type: 'svg',
    margin: 1,
    // High correction so a scuffed or partly covered table card still scans.
    errorCorrectionLevel: 'H',
    color: { dark: '#1f1b16', light: '#ffffff' },
  }

  const tents = []
  for (const n of tables) {
    const url = tableUrl(base, n)
    const svg = await QRCode.toString(url, svgOptions)
    const png = await QRCode.toBuffer(url, {
      type: 'png',
      margin: 2,
      width: pngSize,
      errorCorrectionLevel: 'H',
      color: { dark: '#1f1b16', light: '#ffffff' },
    })

    await writeFile(join(outDir, `table-${n}.svg`), svg, 'utf8')
    await writeFile(join(outDir, `table-${n}.png`), png)
    await writeFile(
      join(outDir, `table-tent-${n}.html`),
      tentPage(meta.name, meta.tagline, n, svg),
      'utf8',
    )
    tents.push(tentPage(meta.name, meta.tagline, n, svg, true))
    console.log(`table ${String(n).padStart(3)}  ->  ${url}`)
  }

  await writeFile(
    join(outDir, 'table-tents.html'),
    `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>${escapeHtml(meta.name)} — table tents</title>
<style>${tentCss()}</style>
</head>
<body>${tents.join('\n')}</body>
</html>`,
    'utf8',
  )

  console.log(
    `\n${tables.length} table${tables.length === 1 ? '' : 's'} written to ${outDir}` +
      `\nPrint them all at once: open table-tents.html and press Ctrl+P (A6, no margins).`,
  )
}

// Only run when invoked directly, so the parsers above stay unit-testable.
if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  main().catch((err) => {
    console.error(`\nqr: ${err.message}\n`)
    process.exit(1)
  })
}
