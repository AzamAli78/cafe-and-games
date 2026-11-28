/**
 * The QR on each table points at  https://<site>/?t=5
 * Everything about reading that number lives here.
 */

export const MAX_TABLE = 999

/**
 * Reads the table number out of a query string / full URL / raw value.
 * Returns null when it is missing or not a sane table number, and the header
 * then hides the table chip entirely.
 */
export function parseTableNumber(input: string | null | undefined): number | null {
  if (input == null) return null

  let raw: string | null = null
  const text = String(input)

  if (text.includes('=')) {
    // '?t=5', 't=5', or a whole URL
    const qs = text.includes('?') ? text.slice(text.indexOf('?') + 1) : text
    const params = new URLSearchParams(qs.replace(/^\?/, ''))
    raw = params.get('t') ?? params.get('table')
  } else {
    raw = text
  }

  if (raw == null) return null
  const trimmed = raw.trim()
  if (trimmed === '') return null

  // Digits only. '5a', '-2', '1.5', '٥' are all rejected rather than guessed at.
  if (!/^\d{1,3}$/.test(trimmed)) return null

  const n = Number(trimmed)
  if (!Number.isInteger(n) || n < 1 || n > MAX_TABLE) return null
  return n
}

/** Convenience wrapper for the live page. */
export function currentTableNumber(search = typeof window === 'undefined' ? '' : window.location.search): number | null {
  return parseTableNumber(search)
}
