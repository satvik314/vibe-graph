// ─────────────────────────────────────────────────────────────────────────────
// presets.js — every string that shapes output quality lives here, in one file:
// use cases, target tools, take twists, guardrails, system prompts, message
// builders, the Module 2 pattern library, pen colors for ports, and the
// starter graph. (Taste lives in suffixes.)
//
// The frameworks come from the Agentic AI Launchpad Module 2 lecture:
// three levels of vibe coding, tool-per-level, and the C·C·D·C build brief
// (Concept · Content · Design · Constraint).
// ─────────────────────────────────────────────────────────────────────────────

// ── use cases: what the user is making, grouped by lecture part ──────────────
// Each carries the level line (taught framing), the recommended tool for
// "Auto", and a recipe — the checklist a great prompt for this use case must
// cover, distilled from the Module 2 prompt sheet.

export const USE_CASE_GROUPS = [
  { id: 'p1', label: 'Part 1 · simple websites' },
  { id: 'p2', label: 'Part 2 · SaaS websites' },
  { id: 'p3', label: 'Part 3 · Android apps' },
]

export const USE_CASES = [
  {
    id: 'portfolio',
    label: 'Portfolio site',
    group: 'p1',
    levelLine: 'Level 1 · a single live page in minutes',
    tool: 'artifact',
    recipe:
      'Hero with the person’s name enlarged and a catchy caption; about, selected work with outcomes, experience, skills and contact links; a sticky nav that highlights the section being read; fully responsive.',
  },
  {
    id: 'landing',
    label: 'Landing page',
    group: 'p1',
    levelLine: 'Level 1 · a single live page in minutes',
    tool: 'artifact',
    recipe:
      'A hero with a real headline (never “Welcome”); three benefit cards; how-it-works in three steps; social proof; pricing; an FAQ accordion; a closing CTA footer. Every button must do something visible.',
  },
  {
    id: 'site',
    label: 'Full website',
    group: 'p1',
    levelLine: 'Level 1 · one design system, several pages',
    tool: 'artifact',
    recipe:
      'Three to five pages or full-screen sections sharing one design system — consistent nav, footer and spacing rhythm; name each page and the one job it does.',
  },
  {
    id: 'clone',
    label: 'Website clone / restyle',
    group: 'p1',
    levelLine: 'Level 1 · borrowed design language, your content',
    tool: 'artifact',
    recipe:
      'Name the reference design system and treat it as law — colour tokens with hex codes, type scale, spacing rules, component anatomy. Clone the system, never the site: no logos, copy or imagery lifted verbatim.',
  },
  {
    id: 'game',
    label: 'Simple game',
    group: 'p1',
    levelLine: 'Level 1 · playable in the browser',
    tool: 'artifact',
    recipe:
      'Keyboard and touch controls; score with a saved high score; pause, restart and a sound toggle; a game-over screen; difficulty that ramps gently over the first thirty seconds.',
  },
  {
    id: 'component',
    label: 'UI component kit',
    group: 'p1',
    levelLine: 'Level 1 · a reusable kit in one file',
    tool: 'artifact',
    recipe:
      'Show every state — default, hover, focus, disabled, loading, error, empty; drive all styling from one block of CSS variables at the top so a few edits re-theme everything; label each component.',
  },
  {
    id: 'aitool',
    label: 'AI-powered artifact',
    group: 'p1',
    levelLine: 'Level 1 · an artifact that calls the model',
    tool: 'artifact',
    recipe:
      'Call the model from inside the artifact to do the judging; handle empty input and failed calls gracefully; show results in a sortable table plus one simple chart; add “load sample data” and an export button.',
  },
  {
    id: 'store',
    label: 'E-commerce store',
    group: 'p2',
    levelLine: 'Level 2 · storefront with generated imagery',
    tool: 'codex',
    recipe:
      'Brand, story and 4–8 products with prices; every product visual generated from one image recipe — same background, key light, camera angle and crop — so the catalogue reads as one brand; add-to-cart with a slide-over cart that survives a refresh; a checkout that validates every field, with payments clearly stubbed.',
  },
  {
    id: 'saas',
    label: 'SaaS app · DB + auth',
    group: 'p2',
    levelLine: 'Level 2 · login, database, hosted AI',
    tool: 'lovable',
    recipe:
      'Email sign-up and login; every session saved to a database against the logged-in user; no user can ever read another user’s data — enforce it at the database level, not the UI; honest empty and loading states; if it chats, the AI asks one question at a time and follows up on vague answers.',
  },
  {
    id: 'android',
    label: 'Android app',
    group: 'p3',
    levelLine: 'Part 3 · design first, then wire it up',
    tool: 'stitch',
    recipe:
      'Name the screens — onboarding, home, the one core action, detail, profile; bottom tab navigation, rounded cards, large friendly type; light and dark mode, designed for Android; cut every screen the product doesn’t need before export.',
  },
  { id: 'other', label: 'Anything else', group: '', levelLine: '', tool: 'any', recipe: '' },
]

// Legacy kinds from canvases saved by the pre-Module-2 version.
const LEGACY_USE_CASE = { app: 'saas' }
export const useCaseById = (id) => {
  const mapped = LEGACY_USE_CASE[id] || id
  return USE_CASES.find((u) => u.id === mapped) || USE_CASES.find((u) => u.id === 'other')
}

// ── target tools: which AI builder the prompt is addressed to ────────────────
// "Auto" resolves to the wired use case's recommended tool — the lecture's
// tool-per-level framework, applied for you.

export const TOOLS = [
  {
    id: 'auto',
    label: 'Auto — match the use case',
    short: 'auto',
    brief: '', // resolved to a concrete tool before any model call
  },
  {
    id: 'artifact',
    label: 'Claude Artifacts / Gemini Canvas',
    short: 'artifact',
    brief:
      'a chatbot artifact — HTML, CSS and JS in one self-contained file, no build step, no npm, frameworks only as CDN links; it must work when double-clicked with no server running. Perfect for Claude Artifacts or Gemini Canvas.',
  },
  {
    id: 'codex',
    label: 'ChatGPT Codex + Sites',
    short: 'Codex',
    brief:
      'ChatGPT Codex — use its built-in image generation for every visual, with one consistent lighting, angle and crop recipe; host the result on Sites and enable the Login with ChatGPT option.',
  },
  {
    id: 'lovable',
    label: 'Lovable',
    short: 'Lovable',
    brief:
      'Lovable — a React app on Lovable Cloud: use the Gemini API provided by Lovable Cloud instead of pasting any API key, and integrate database and authentication.',
  },
  {
    id: 'v0',
    label: 'v0 / Bolt',
    short: 'v0 · Bolt',
    brief:
      'v0 or Bolt — a React + Tailwind functional app with small clean components and honest loading, empty and error states.',
  },
  {
    id: 'stitch',
    label: 'Google Stitch → AI Studio',
    short: 'Stitch',
    brief:
      'Google Stitch — design each named screen for Android in light and dark mode, then export to AI Studio, wire navigation between every screen and make the core action genuinely work with local storage.',
  },
  {
    id: 'code',
    label: 'Cursor / Claude Code',
    short: 'code',
    brief:
      'a coding agent on your machine (Cursor or Claude Code) — a proper framework, small clean files, and a git commit after every feature that works.',
  },
  {
    id: 'any',
    label: 'No preference',
    short: 'any stack',
    brief:
      'whatever stack the builder prefers — describe the outcome vividly and stay silent about implementation.',
  },
]

// Legacy target stacks from canvases saved by the pre-Module-2 version.
const LEGACY_TOOL = { html: 'artifact', react: 'v0', next: 'code' }
export const toolById = (id) => {
  const mapped = LEGACY_TOOL[id] || id
  return TOOLS.find((t) => t.id === mapped) || TOOLS.find((t) => t.id === 'artifact')
}

// "Auto" picks the tool the lecture recommends for the use case.
export const resolveTool = (id, useCase) =>
  !id || id === 'auto' ? toolById(useCase?.tool || 'any') : toolById(id)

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

export const IDEA_SYSTEM = `You are the Idea Engine inside Vibe Graph, a notebook where people turn a topic into build-ready vibe-coding prompts — for portfolio and landing pages, website clones, games, UI kits, AI artifacts, e-commerce stores, SaaS apps and Android apps.

Given a topic, invent the requested number of genuinely different, buildable ideas — distinct creative directions, not variations on one theme. Spread the energy: at least one bold and loud, one quiet and restrained, one unexpected.

Each idea must have:
- "title": 6 words max, punchy, no filler.
- "description": 1–2 sentences with a concrete visual or structural hook — a layout, motif or interaction the reader can picture immediately.

Rules of taste:
- Specific beats generic. Banned words: modern, clean, sleek, seamless, cutting-edge, elevate, unleash, user-friendly, stunning.
- Every idea must fit the stated use case and be realistically shippable at its level with the stated tool.
- If seed ideas are provided, complement them — never repeat or lightly rephrase them.

Reply with ONLY a JSON array, no prose, no code fences:
[{"title":"...","description":"..."}]`

export const PROMPT_SYSTEM = `You are the prompt writer inside Vibe Graph — a sharp creative director who writes short, build-ready vibe-coding briefs that AI builders (Claude Artifacts, Gemini Canvas, ChatGPT Codex, Lovable, v0, Bolt, Google Stitch, Cursor) can execute in one shot.

Write exactly ONE brief, addressed to the builder, in the C·C·D·C shape — four labelled blocks, in this order:

**Concept:** one or two sentences — what to build and who it is for, committed to the given idea.
**Content:** 2–4 bullets ("- ") naming the real sections, features and data — include one written-out sample headline or line of copy, never lorem ipsum.
**Design:** 2–3 bullets — a named aesthetic with real references, a palette with real hex codes, real font names, one signature motion or interaction detail.
**Constraint:** 1–2 bullets — the target tool/stack line you were given, plus what NOT to do.

Hard rules:
- 180 words maximum. No headings besides the four bold labels, no code, no preamble like "Here's a prompt", no quotes around the output, and never mention these rules.
- Fold every item of the use-case checklist in naturally — they are requirements, not suggestions.
- Concrete beats generic. Banned words: modern, clean, sleek, seamless, cutting-edge, elevate, unleash, stunning, user-friendly.
- Commit hard to the given idea — one direction executed fully beats three done timidly.`

// ── message builders (the assembly line — order is the override mechanism:
//    topic → idea → take → tool → checklist → engine instructions → notes LAST)

const topicBlock = (topics, useCase) => {
  const [main, ...rest] = topics
  let s = `TOPIC (what the user wants to build):\n${main}`
  if (useCase && useCase.id !== 'other') {
    s += `\nUSE CASE: ${useCase.label} (${useCase.levelLine})`
  }
  if (rest.length)
    s += `\n\nSUPPORTING MATERIAL (secondary, in priority order):\n${rest
      .map((t) => `- ${t}`)
      .join('\n')}`
  return s
}

export function buildIdeaUser({ topics, useCase, count, tool, direction, seeds, context }) {
  const parts = [topicBlock(topics, useCase)]
  parts.push(`TOOL it will be built with (ideas must suit it): ${tool.brief}`)
  if (useCase?.recipe)
    parts.push(`USE-CASE GROUND RULES (every idea must be able to satisfy these):\n${useCase.recipe}`)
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

export function buildPromptUser({ topics, useCase, idea, take, tool, instructions, context }) {
  const parts = [topicBlock(topics, useCase)]
  parts.push(
    idea
      ? `IDEA to commit to:\n${idea.title || 'untitled'} — ${idea.description || ''}`
      : `IDEA: none wired in — pick the strongest direction the topic suggests and commit to it fully.`
  )
  const twist = TAKE_TWISTS[take] || TAKE_TWISTS[1]
  parts.push(`TAKE: ${twist.text}`)
  parts.push(`TARGET TOOL/STACK (weave it into the Constraint block): ${tool.brief}`)
  if (useCase?.recipe)
    parts.push(`USE-CASE CHECKLIST (the brief must cover every item):\n${useCase.recipe}`)
  if (instructions) parts.push(`EXTRA INSTRUCTIONS from the user: ${instructions}`)
  if (context)
    parts.push(
      `USER NOTES (highest priority — if they conflict with anything above, the notes win):\n${context}`
    )
  parts.push('Write the brief now.')
  return parts.join('\n\n')
}

// ── the Module 2 pattern library: reusable meta-prompts from the sheet ───────
// These are process prompts, not build prompts — paste them into any chatbot
// or agent alongside whatever you're making.

export const SHEET_PROMPTS = [
  {
    id: 'level',
    label: 'Which level am I building?',
    text: `I want to build: <<describe the thing in 2-3 lines>>

Classify this as Level 1 (static landing / portfolio page),
Level 2 (functional app - dashboards, CRUD, simple auth), or
Level 3 (full stack - real database, real users, payments).

Then tell me:
1. The single best tool for that level, and why that one
2. What I should NOT attempt in version one
3. The first prompt I should send, written out in full`,
  },
  {
    id: 'spec',
    label: 'Spec first, code second',
    text: `Don't write any code yet.

I want to build <<idea>>.

Ask me 5 questions - one at a time - about the audience, the
must-have features, the aesthetic, and what "done" looks like.
Then write a one-page spec: pages, sections, components, data.

I'll approve the spec. Only then start building.`,
  },
  {
    id: 'directions',
    label: 'Five directions, one idea',
    text: `Here's my idea: <<idea>>. Don't build anything yet.
Give me FIVE genuinely different directions for it - different
audience, different format, different tone. One paragraph each,
plus the one line of copy that would sit at the top of the page.
Then tell me which one you'd bet on, and why.`,
  },
  {
    id: 'critique',
    label: 'Critique before you polish',
    text: `Act as a senior product designer reviewing this page. Give me
the five things a designer would notice in the first ten
seconds - hierarchy, spacing, contrast, alignment, and the one
element that looks like it came from a different website.
Rank them by how much they hurt. Don't fix anything yet.`,
  },
  {
    id: 'preship',
    label: 'The pre-ship review',
    text: `Review this before I put it in front of real people. Check:

- Secrets: is any API key or password in client-side code?
- Auth: can I reach another user's data by editing a URL?
- Input: what happens with hostile or enormous input?
- Cost: any call that could loop and run up a bill?
- Mobile: does it genuinely work at 390px wide?
- Accessibility: contrast, focus states, alt text

Report as a table: issue - severity - one-line fix.
Fix the criticals. List the rest for me to decide on.`,
  },
  {
    id: 'broke',
    label: 'When something breaks',
    text: `This is broken: [paste the exact error, or describe what you
expected versus what happened]

Before you change anything:
1. Tell me what you believe the root cause is
2. Show me the smallest possible fix
3. Tell me what else that fix could plausibly affect

Do not refactor anything I did not ask you to touch.`,
  },
  {
    id: 'own',
    label: 'Own what you shipped',
    text: `Explain this project to me as if I have to maintain it alone:

- What each file does, in one line
- The data flow from a user tap to a stored result
- The three places most likely to break first
- Anything in here I should be nervous about

Plain English. No code in the answer.`,
  },
]

// ── ports: pen colors on paper ───────────────────────────────────────────────
// Wires and ports are colored via CSS classes (pen-* / port-*) driven by
// theme variables, so they follow light/dark mode. The pen is decided by the
// *source node type* at connect time — the context node shares the `idea`
// port but gets its own red pencil.

const PEN_CLASS = { topic: 'pen-topic', context: 'pen-context', idea: 'pen-idea' }
export const penClassFor = (sourceType) => PEN_CLASS[sourceType] || 'pen-result'

export const mkEdge = (source, target, port, sourceType, extra = {}) => ({
  id: `e-${source}-${target}-${port}`,
  source,
  target,
  sourceHandle: port,
  targetHandle: port,
  className: penClassFor(sourceType),
  ...extra,
})

// ── starter graph: pre-wired so the first run is two clicks ─────────────────

export function starterGraph() {
  const nodes = [
    {
      id: 'topic-1',
      type: 'topic',
      position: { x: 40, y: 150 },
      data: { text: '', kind: 'portfolio' },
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
      data: { count: 4, target: 'auto', direction: '', status: 'idle', error: '' },
    },
    {
      id: 'promptGen-1',
      type: 'promptGen',
      position: { x: 1130, y: 260 },
      data: {
        takes: 1,
        target: 'auto',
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
  topic: 260,
  context: 220,
  idea: 190,
  ideaEngine: 320,
  promptGen: 340,
  prompt: 340,
}
