// ─────────────────────────────────────────────────────────────────────────────
// api.js — browser → Gemini, no backend. The user's key stays in
// localStorage; requests go straight to generativelanguage.googleapis.com.
// Model ids churn, so every call walks a fallback cascade and maps errors
// to human advice.
// ─────────────────────────────────────────────────────────────────────────────

const API_ROOT = 'https://generativelanguage.googleapis.com/v1beta/models'

export const MODELS = [
  { id: 'gemini-3.6-flash', label: 'Gemini 3.6 Flash — fast + sharp' },
  { id: 'gemini-2.5-flash', label: 'Gemini 2.5 Flash — steady' },
  { id: 'gemini-2.5-pro', label: 'Gemini 2.5 Pro — deepest' },
]

// Sibling ids to try when a model 404s for this key. The *-latest aliases
// always point somewhere current, so the app survives model churn.
const FALLBACKS = {
  'gemini-3.6-flash': ['gemini-3.6-flash', 'gemini-flash-latest', 'gemini-2.5-flash'],
  'gemini-2.5-flash': ['gemini-2.5-flash', 'gemini-flash-latest'],
  'gemini-2.5-pro': ['gemini-2.5-pro', 'gemini-pro-latest', 'gemini-2.5-flash'],
}

const chainFor = (model) => {
  const chain = FALLBACKS[model] || [model, 'gemini-flash-latest', 'gemini-2.5-flash']
  return [...new Set(chain)]
}

class ApiError extends Error {
  constructor(message, { retryable = false, nextModel = false } = {}) {
    super(message)
    this.retryable = retryable
    this.nextModel = nextModel
  }
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

async function callOnce({ apiKey, model, system, user, maxTokens, temperature, signal }) {
  let res
  try {
    res = await fetch(`${API_ROOT}/${encodeURIComponent(model)}:generateContent`, {
      method: 'POST',
      signal,
      headers: {
        'content-type': 'application/json',
        'x-goog-api-key': apiKey,
      },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: system }] },
        contents: [{ role: 'user', parts: [{ text: user }] }],
        generationConfig: {
          maxOutputTokens: maxTokens,
          temperature,
        },
      }),
    })
  } catch (err) {
    if (err?.name === 'AbortError') throw new ApiError('Request timed out — try again.')
    throw new ApiError(
      "Couldn't reach Gemini — check your connection (and that nothing is blocking generativelanguage.googleapis.com)."
    )
  }

  if (res.ok) {
    const data = await res.json().catch(() => null)
    const cand = data?.candidates?.[0]
    // Thinking models interleave "thought" parts with the answer — keep only the answer.
    const text = (cand?.content?.parts || [])
      .filter((p) => typeof p?.text === 'string' && !p.thought)
      .map((p) => p.text)
      .join('')
      .trim()
    if (text) return text
    if (data?.promptFeedback?.blockReason)
      throw new ApiError(
        `Gemini blocked this request (${data.promptFeedback.blockReason}) — soften the wording and run again.`
      )
    if (cand?.finishReason === 'MAX_TOKENS')
      throw new ApiError('Gemini ran out of room mid-thought — run it again.', { retryable: true })
    throw new ApiError('Gemini replied with an empty message — run it again.', { retryable: true })
  }

  const body = await res.json().catch(() => null)
  const status = body?.error?.status || ''
  const errMsg = body?.error?.message || ''

  if (res.status === 400 && /api[ _]?key/i.test(errMsg))
    throw new ApiError(
      'That API key was rejected — double-check it in the sidebar (it should start with AIza).'
    )
  if (res.status === 404 || status === 'NOT_FOUND')
    throw new ApiError(`Model "${model}" isn't available on this key.`, { nextModel: true })
  if (res.status === 401 || res.status === 403 || status === 'PERMISSION_DENIED')
    throw new ApiError(`This key can't use "${model}".`, { nextModel: true })
  if (res.status === 429 || status === 'RESOURCE_EXHAUSTED')
    throw new ApiError('Rate limited — give it a few seconds, then run again.')
  if (res.status >= 500 || status === 'UNAVAILABLE')
    throw new ApiError('Gemini is overloaded right now.', { retryable: true })
  if (res.status === 400)
    throw new ApiError(`Gemini refused the request: ${errMsg}`, {
      nextModel: /model/i.test(errMsg),
    })
  throw new ApiError(errMsg || `Gemini returned an unexpected ${res.status} error.`)
}

export async function callGemini({ apiKey, model, system, user, maxTokens = 2048, temperature = 0.9 }) {
  if (!apiKey) throw new Error('Add your Gemini API key in the sidebar first.')
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 90_000)
  try {
    let lastErr = null
    for (const m of chainFor(model)) {
      for (let attempt = 0; attempt < 2; attempt++) {
        try {
          return await callOnce({
            apiKey,
            model: m,
            system,
            user,
            maxTokens,
            temperature,
            signal: controller.signal,
          })
        } catch (err) {
          lastErr = err
          if (err.nextModel) break // try next sibling
          if (err.retryable && attempt === 0) {
            await sleep(1200)
            continue // one retry on overload/empty
          }
          throw err
        }
      }
      if (lastErr && !lastErr.nextModel) throw lastErr
    }
    throw new Error(
      'None of the fallback models worked — check your key at aistudio.google.com/apikey, or pick a different model in the sidebar.'
    )
  } finally {
    clearTimeout(timer)
  }
}

// Defensive JSON parsing: strip fences, slice to the outermost array.
export function parseIdeas(text, count) {
  let s = text.trim()
  s = s.replace(/^```(?:json)?/i, '').replace(/```$/, '').trim()
  const start = s.indexOf('[')
  const end = s.lastIndexOf(']')
  if (start === -1 || end === -1 || end <= start)
    throw new Error('The model returned something unparseable — run it again.')
  let arr
  try {
    arr = JSON.parse(s.slice(start, end + 1))
  } catch {
    throw new Error('The model returned broken JSON — run it again.')
  }
  if (!Array.isArray(arr)) throw new Error('The model returned no idea list — run it again.')
  const ideas = arr
    .map((x) => ({
      title: String(x?.title ?? '').trim(),
      description: String(x?.description ?? '').trim(),
    }))
    .filter((x) => x.title || x.description)
  if (!ideas.length) throw new Error('The model returned zero usable ideas — run it again.')
  return ideas.slice(0, count)
}
