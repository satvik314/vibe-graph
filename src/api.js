// ─────────────────────────────────────────────────────────────────────────────
// api.js — browser → Anthropic, no backend. The user's key stays in
// localStorage; requests go straight to api.anthropic.com. Model ids churn,
// so every call walks a fallback cascade and maps errors to human advice.
// ─────────────────────────────────────────────────────────────────────────────

const API_URL = 'https://api.anthropic.com/v1/messages'

export const MODELS = [
  { id: 'claude-sonnet-5', label: 'Claude Sonnet 5 — best mix' },
  { id: 'claude-haiku-4-5-20251001', label: 'Claude Haiku 4.5 — fastest' },
  { id: 'claude-opus-5', label: 'Claude Opus 5 — deepest' },
]

// Sibling ids to try when a model 404s for this key/region.
const FALLBACKS = {
  'claude-sonnet-5': ['claude-sonnet-5', 'claude-sonnet-4-5', 'claude-haiku-4-5-20251001'],
  'claude-haiku-4-5-20251001': ['claude-haiku-4-5-20251001', 'claude-haiku-4-5', 'claude-sonnet-5'],
  'claude-opus-5': ['claude-opus-5', 'claude-opus-4-1', 'claude-sonnet-5'],
}

const chainFor = (model) => {
  const chain = FALLBACKS[model] || [model, 'claude-sonnet-5', 'claude-haiku-4-5-20251001']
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
    res = await fetch(API_URL, {
      method: 'POST',
      signal,
      headers: {
        'content-type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
        'anthropic-dangerous-direct-browser-access': 'true',
      },
      body: JSON.stringify({
        model,
        max_tokens: maxTokens,
        temperature,
        system,
        messages: [{ role: 'user', content: user }],
      }),
    })
  } catch (err) {
    if (err?.name === 'AbortError') throw new ApiError('Request timed out — try again.')
    throw new ApiError(
      "Couldn't reach Claude — check your connection (and that nothing is blocking api.anthropic.com)."
    )
  }

  if (res.ok) {
    const data = await res.json().catch(() => null)
    const text = (data?.content || [])
      .filter((p) => p?.type === 'text')
      .map((p) => p.text)
      .join('')
      .trim()
    if (!text) throw new ApiError('Claude replied with an empty message — run it again.', { retryable: true })
    return text
  }

  const body = await res.json().catch(() => null)
  const errType = body?.error?.type || ''
  const errMsg = body?.error?.message || ''

  if (res.status === 401)
    throw new ApiError('That API key was rejected — double-check it in the sidebar (it should start with sk-ant-).')
  if (res.status === 404 || errType === 'not_found_error')
    throw new ApiError(`Model "${model}" isn't available on this key.`, { nextModel: true })
  if (res.status === 403)
    throw new ApiError(`This key can't access "${model}" — trying a sibling model.`, { nextModel: true })
  if (res.status === 429)
    throw new ApiError('Rate limited — give it a few seconds, then run again.')
  if (res.status === 529 || errType === 'overloaded_error')
    throw new ApiError('Claude is overloaded right now.', { retryable: true })
  if (res.status === 400 && /model/i.test(errMsg))
    throw new ApiError(`Model "${model}" was refused: ${errMsg}`, { nextModel: true })
  throw new ApiError(errMsg || `Claude returned an unexpected ${res.status} error.`)
}

export async function callClaude({ apiKey, model, system, user, maxTokens = 700, temperature = 0.9 }) {
  if (!apiKey) throw new Error('Add your Anthropic API key in the sidebar first.')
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
      'None of the fallback models responded for this key — pick a different model in the sidebar.'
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
