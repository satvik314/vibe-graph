// Small shared helpers.

export async function mapLimit(items, limit, fn) {
  const results = new Array(items.length)
  let next = 0
  const workers = Array.from({ length: Math.max(1, Math.min(limit, items.length)) }, async () => {
    while (next < items.length) {
      const idx = next++
      results[idx] = await fn(items[idx], idx)
    }
  })
  await Promise.all(workers)
  return results
}

export const uid = (prefix) =>
  `${prefix}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`

export const excerpt = (text, n = 46) => {
  const s = String(text || '').replace(/\s+/g, ' ').trim()
  return s.length > n ? s.slice(0, n - 1).trimEnd() + '…' : s
}

// Derive a short label for a starred prompt from its first clause.
export const autoLabel = (text) => {
  const first = String(text || '')
    .split(/[\n.]/)[0]
    .replace(/^build\s+(a|an|the)\s+/i, '')
  return excerpt(first, 40) || 'Untitled prompt'
}
