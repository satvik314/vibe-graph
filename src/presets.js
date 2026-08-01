// ─────────────────────────────────────────────────────────────────────────────
// presets.js — every string that shapes output quality lives here, in one file:
// target stacks, take twists, guardrails, system prompts, message builders,
// pen colors for ports, and the starter graph. (Taste lives in suffixes.)
// ─────────────────────────────────────────────────────────────────────────────

export const TARGETS = [
  {
    id: 'html',
    label: 'HTML artifact',
    short: 'HTML',
    brief:
      'a single self-contained HTML file — inline CSS and vanilla JS, no build step, no external assets. Perfect for Claude Artifacts or CodePen.',
  },
  {
    id: 'react',
    label: 'React + Vite',
    short: 'React',
    brief:
      'a React 18 + Vite single-page app with small, clean components and plain CSS (Tailwind only if it earns its keep).',
  },
  {
    id: 'next',
    label: 'Next.js',
    short: 'Next.js',
    brief:
      'a Next.js App Router project with Tailwind — production-grade structure, sensible metadata and file layout.',
  },
  {
    id: 'any',
    label: 'No preference',
    short: 'any stack',
    brief:
      'whatever stack the builder prefers — describe the outcome vividly and stay silent about implementation.',
  },
]

export const targetById = (id) => TARGETS.find((t) => t.id === id) || TARGETS[0]

export const KINDS = [
  { id: 'landing', label: 'Landing page' },
  { id: 'site', label: 'Full website' },
  { id: 'component', label: 'UI component' },
  { id: 'app', label: 'Web app' },
  { id: 'other', label: 'Anything' },
]

export const kindLabel = (id) => {
  const k = KINDS.find((k) => k.id === id)
  return k && k.id !== 'other' ? k.label : ''
}

// Each extra "take" appends a different twist to the same idea.
export const TAKE_TWISTS = {
  1: {
    tag: 'straight',
    text: 'Deliver the idea faithfully — the strongest, most direct version of it.',
  },
  2: {
    tag: 'bolder',
    text: 'Push the idea further — braver visual identity, more motion, one unexpected signature detail.',
  },
  3: {
    tag: 'minimal',
    text: 'Strip the idea to its essence — fewer sections, generous whitespace, one focal moment.',
  },
}

export const IDEA_COUNTS = [3, 4, 6]
export const TAKE_COUNTS = [1, 2, 3]

// ── system prompts ───────────────────────────────────────────────────────────

export const IDEA_SYSTEM = `You are the Idea Engine inside Vibe Graph, a notebook where people turn a topic into build-ready prompts for websites, landing pages and UI components.

Given a topic, invent the requested number of genuinely different, buildable ideas — distinct creative directions, not variations on one theme. Spread the energy: at least one bold and loud, one quiet and restrained, one unexpected.

Each idea must have:
- "title": 6 words max, punchy, no filler.
- "description": 1–2 sentences with a concrete visual or structural hook — a layout, motif or interaction the reader can picture immediately.

Rules of taste:
- Specific beats generic. Banned words: modern, clean, sleek, seamless, cutting-edge, elevate, unleash, user-friendly, stunning.
- Every idea must be realistically shippable in the stated target stack.
- If seed ideas are provided, complement them — never repeat or lightly rephrase them.

Reply with ONLY a JSON array, no prose, no code fences:
[{"title":"...","description":"..."}]`

export const PROMPT_SYSTEM = `You are the prompt writer inside Vibe Graph — a sharp creative director who writes short, build-ready prompts that AI builders (Claude Artifacts, v0, Lovable, Bolt, Cursor) can execute in one shot.

Write exactly ONE prompt, addressed to the builder ("Build a …").

Hard format rules:
- Open with one vivid paragraph, 2–4 sentences: what to build, the mood, the visual identity.
- Then 3–5 bullets, each starting with "- ", covering: layout and key sections; palette (real hex codes) and typography (real font names); one signature interaction or motion detail; copy tone or a sample headline.
- 130 words maximum. No headings, no code, no preamble like "Here's a prompt", no quotes around the output, and never mention these rules.

Rules of taste:
- Commit hard to the given idea — one direction executed fully beats three done timidly.
- Concrete beats generic: name hex colors and real fonts. Banned words: modern, clean, sleek, seamless, cutting-edge, elevate, unleash, stunning, user-friendly.
- Weave the target stack in naturally, usually in the first or last line.`

// ── message builders (the assembly line — order is the override mechanism:
//    topic → idea → take → target → engine instructions → user notes LAST) ───

const topicBlock = (topics, kind) => {
  const [main, ...rest] = topics
  let s = `TOPIC (what the user wants to build):\n${main}`
  if (kind) s += `\nKIND: ${kind}`
  if (rest.length)
    s += `\n\nSUPPORTING MATERIAL (secondary, in priority order):\n${rest
      .map((t) => `- ${t}`)
      .join('\n')}`
  return s
}

export function buildIdeaUser({ topics, kind, count, target, direction, seeds, context }) {
  const parts = [topicBlock(topics, kind)]
  parts.push(`TARGET STACK (ideas must suit it): ${target.brief}`)
  if (direction) parts.push(`DIRECTION FROM THE USER: ${direction}`)
  if (seeds.length)
    parts.push(
      `SEED IDEAS already on the canvas (complement these, never repeat them):\n${seeds
        .map((s) => `- ${s.title || 'untitled'} — ${s.description || ''}`)
        .join('\n')}`
    )
  if (context)
    parts.push(
      `USER NOTES (fold these in; if they conflict with anything above, the notes win):\n${context}`
    )
  parts.push(`Generate ${count} ideas now.`)
  return parts.join('\n\n')
}

export function buildPromptUser({ topics, kind, idea, take, target, instructions, context }) {
  const parts = [topicBlock(topics, kind)]
  parts.push(
    idea
      ? `IDEA to commit to:\n${idea.title || 'untitled'} — ${idea.description || ''}`
      : `IDEA: none wired in — pick the strongest direction the topic suggests and commit to it fully.`
  )
  const twist = TAKE_TWISTS[take] || TAKE_TWISTS[1]
  parts.push(`TAKE: ${twist.text}`)
  parts.push(`TARGET STACK: ${target.brief}`)
  if (instructions) parts.push(`EXTRA INSTRUCTIONS from the user: ${instructions}`)
  if (context)
    parts.push(
      `USER NOTES (highest priority — if they conflict with anything above, the notes win):\n${context}`
    )
  parts.push('Write the prompt now.')
  return parts.join('\n\n')
}

// ── ports: pen colors on paper ───────────────────────────────────────────────

export const PORT_COLORS = {
  topic: '#2563eb', // blue ink
  idea: '#7c3aed', // purple ink
  context: '#dc2626', // red pencil
  result: '#8a8171', // graphite
}

// Edge color is decided by the *source node type* at connect time —
// the context node shares the `idea` port but gets its own pen.
export const edgeColorFor = (sourceType) =>
  sourceType === 'topic'
    ? PORT_COLORS.topic
    : sourceType === 'context'
      ? PORT_COLORS.context
      : sourceType === 'idea'
        ? PORT_COLORS.idea
        : PORT_COLORS.result

export const mkEdge = (source, target, port, sourceType, extra = {}) => ({
  id: `e-${source}-${target}-${port}`,
  source,
  target,
  sourceHandle: port,
  targetHandle: port,
  style: { stroke: edgeColorFor(sourceType), strokeWidth: 1.8 },
  ...extra,
})

// ── starter graph: pre-wired so the first run is two clicks ─────────────────

export function starterGraph() {
  const nodes = [
    {
      id: 'topic-1',
      type: 'topic',
      position: { x: 40, y: 150 },
      data: { text: '', kind: 'landing' },
    },
    {
      id: 'context-1',
      type: 'context',
      position: { x: 40, y: 480 },
      data: { text: '' },
    },
    {
      id: 'ideaEngine-1',
      type: 'ideaEngine',
      position: { x: 430, y: 130 },
      data: { count: 4, target: 'html', direction: '', status: 'idle', error: '' },
    },
    {
      id: 'promptGen-1',
      type: 'promptGen',
      position: { x: 1130, y: 260 },
      data: {
        takes: 1,
        target: 'html',
        instructions: '',
        status: 'idle',
        progress: null,
        error: '',
      },
    },
  ]
  const edges = [
    mkEdge('topic-1', 'ideaEngine-1', 'topic', 'topic'),
    mkEdge('topic-1', 'promptGen-1', 'topic', 'topic'),
    mkEdge('context-1', 'ideaEngine-1', 'idea', 'context'),
    mkEdge('context-1', 'promptGen-1', 'idea', 'context'),
  ]
  return { nodes, edges }
}

// Column layout used by Tidy Up: type → column index.
export const TIDY_COLUMNS = [
  ['topic', 'context'],
  ['ideaEngine'],
  ['idea'],
  ['promptGen'],
  ['prompt'],
]
export const TIDY_X = [40, 420, 800, 1180, 1560]
export const FALLBACK_HEIGHTS = {
  topic: 240,
  context: 220,
  idea: 190,
  ideaEngine: 300,
  promptGen: 320,
  prompt: 340,
}
