// Inline **bold** → <b>, shared by the prompt card and the read-it-big overlay.
// Inline-only on purpose: the overlay paints ruled paper with a fixed 28px line
// rhythm, so anything that changes line height would desync the ruling.

export const boldParts = (s) =>
  String(s || '')
    .split(/(\*\*[^*]+\*\*)/g)
    .map((part, i) =>
      part.startsWith('**') && part.endsWith('**') ? <b key={i}>{part.slice(2, -2)}</b> : part
    )
