type Params = Record<string, unknown>

// Allowed values for string params; a string key missing here is rejected from the URL.
const STRING_CHOICES: Record<string, readonly string[]> = {
  zero_ref: [
    'top-left',
    'top-center',
    'top-right',
    'middle-left',
    'middle-center',
    'middle-right',
    'bottom-left',
    'bottom-center',
    'bottom-right',
  ],
  direction: ['N', 'S', 'E', 'W'],
  pass_axis: ['X', 'Y'],
  orientation: ['X', 'Y'],
}

/** Overlay query-string values onto defaults, coerced to each default's type. Unknown keys and bad numbers are ignored. */
export function readQuery<T extends object>(defaults: T, search: URLSearchParams): T {
  const out: Params = { ...(defaults as Params) }
  for (const [key, def] of Object.entries(defaults as Params)) {
    const raw = search.get(key)
    if (raw === null) continue
    if (typeof def === 'number') {
      const n = Number(raw)
      if (raw.trim() !== '' && Number.isFinite(n)) out[key] = n
    } else if (typeof def === 'boolean') {
      if (raw === 'true' || raw === 'false') out[key] = raw === 'true'
    } else if (STRING_CHOICES[key]?.includes(raw)) {
      out[key] = raw
    }
  }
  return out as T
}

/** Query string holding only the values that differ from their defaults. */
export function writeQuery(pairs: [values: object, defaults: object][]): string {
  const search = new URLSearchParams()
  for (const [values, defaults] of pairs) {
    for (const [key, v] of Object.entries(values)) {
      if (v !== (defaults as Params)[key] && v !== undefined) search.set(key, String(v))
    }
  }
  const s = search.toString()
  return s ? `?${s}` : ''
}
