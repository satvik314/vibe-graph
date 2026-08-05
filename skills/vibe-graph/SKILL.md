---
name: vibe-graph
description: Turn a vague build idea into short, build-ready vibe-coding prompts in the C·C·D·C shape (Concept · Content · Design · Constraint) for AI builders like Claude Artifacts, Gemini Canvas, ChatGPT Codex, Lovable, v0, Bolt, Google Stitch and Cursor. Use this skill whenever someone wants to build a website, landing page, portfolio, game, UI kit, e-commerce store, SaaS app or Android app with an AI builder and needs the prompt written — trigger on "write me a prompt to build X", "prompt for Lovable/v0/Artifacts", "help me vibe-code X", "what should I paste into Claude to build X", "give me directions for this app idea", or when someone pastes a one-line app idea and expects something they can build from. Do NOT use for writing application code directly, for debugging an existing app, or for non-build prompts.
---

# Vibe Graph — build-ready prompts in the C·C·D·C shape

Most people describe what they want to build in one vague line, paste it into an AI
builder, and get back something generic. The fix is not a longer prompt — it is a
**shaped** prompt. This skill turns a one-line idea into a brief the builder can
execute in one shot.

Work in three moves: **classify the level → spread the ideas → write the brief.**

## 1. Classify the level, then pick the tool

Never ask "which framework?" Ask what tier of thing this is, because the tier decides
the tool, and the tool decides what the prompt is allowed to promise.

| Level | What it is | Reach for |
|---|---|---|
| **Level 1** | A single live page or self-contained toy — portfolio, landing page, small game, UI kit, an artifact that calls a model | Claude Artifacts or Gemini Canvas — one file, no build step |
| **Level 2** | Something functional — storefronts, dashboards, CRUD, logins | ChatGPT Codex + Sites for image-heavy stores; Lovable when it needs a real database and auth; v0 or Bolt for React + Tailwind apps |
| **Level 3** | Real users, real money, real data at rest | A coding agent on your machine (Cursor, Claude Code) with a proper framework and a git commit after every working feature |
| **Mobile** | An Android app | Google Stitch to design each named screen, then export to AI Studio to wire it up |

If the user has not said which tool they are using, pick from this table and say why in
one line. Do not silently assume.

**The level rule that saves people the most time:** if it is someone's first version,
push it down a level. A Level 1 page that ships today beats a Level 3 app that stalls.

## 2. Spread the ideas (when the direction is not already fixed)

If the user has a topic but no committed direction, generate **3–6 genuinely different
ideas before writing any prompt** — different structure, tone and audience, not three
shades of the same thing. Deliberately spread the energy: at least one bold and loud,
one quiet and restrained, one unexpected.

Each idea gets:
- **title** — 6 words maximum, no filler
- **description** — 1–2 sentences carrying a concrete visual or structural hook the
  reader can picture immediately: a layout, a motif, an interaction

Then let the user pick. Ideas are cheap; a half-committed prompt is expensive.

## 3. Write the brief — C·C·D·C

Every prompt is four labelled blocks, in this order, addressed to the builder. **180
words maximum.** The shape is the whole point: it forces the four decisions people
skip, and it keeps the builder from filling gaps with defaults.

```
**Concept:** one or two sentences — what to build and who it is for, committed to one idea.

**Content:** 2–4 bullets naming the real sections, features and data. Include one
written-out headline or line of copy. Never lorem ipsum, never "some testimonials".

**Design:** 2–3 bullets — a named aesthetic with real references, a palette with real
hex codes, real font names, and one signature motion or interaction detail.

**Constraint:** 1–2 bullets — the target tool and stack, plus what NOT to do.
```

Why each block earns its place:

- **Concept** stops the builder hedging across three interpretations.
- **Content** is where most prompts die. "A hero section" produces "Welcome to My
  Website". A written-out headline produces a page with a voice.
- **Design** without hex codes and font names gets you the model's house style —
  the same purple gradient everyone else is shipping.
- **Constraint** is what makes the output *runnable* rather than merely plausible.
  It is also where you spend your "don't" budget.

### Rules of taste — enforce these

- **Banned words**, in your prompts and in the output you ask for: *modern, clean,
  sleek, seamless, cutting-edge, elevate, unleash, user-friendly, stunning.* They
  are placeholders where a decision should be. Name the actual reference instead —
  "Swiss railway signage", "printed lab notebook", "90s Winamp".
- **Specific beats generous.** One direction executed fully beats three done timidly.
- **Real numbers, real names, real hex codes.** `#1C2733` is a decision; "dark navy"
  is a wish.
- **No preamble.** The brief starts at `**Concept:**` — no "Here's a prompt for you!",
  no quotes wrapping the output, no restating these rules.

### Use-case checklists — fold every item in naturally

These are requirements, not suggestions. Pick the row that matches and make sure the
brief covers all of it.

- **Portfolio** — hero with the name enlarged and a catchy caption; about; selected
  work with outcomes; experience; skills; contact links; a sticky nav that highlights
  the section being read; fully responsive.
- **Landing page** — a hero with a real headline (never "Welcome"); three benefit
  cards; how-it-works in three steps; social proof; pricing; an FAQ accordion; a
  closing CTA footer. Every button must do something visible.
- **Full website** — three to five pages or full-screen sections sharing one design
  system: consistent nav, footer and spacing rhythm. Name each page and the one job
  it does.
- **Clone / restyle** — name the reference design system and treat it as law: colour
  tokens with hex codes, type scale, spacing rules, component anatomy. Clone the
  *system*, never the site — no logos, copy or imagery lifted verbatim.
- **Game** — keyboard and touch controls; score with a saved high score; pause,
  restart, sound toggle; a game-over screen; difficulty ramping gently over the first
  thirty seconds.
- **UI component kit** — every state (default, hover, focus, disabled, loading, error,
  empty); all styling driven from one block of CSS variables at the top so a few edits
  re-theme everything; label each component.
- **AI-powered artifact** — call the model from inside the artifact to do the judging;
  handle empty input and failed calls gracefully; results in a sortable table plus one
  simple chart; add "load sample data" and an export button.
- **E-commerce store** — brand, story, 4–8 products with prices; every product visual
  from one image recipe (same background, key light, camera angle, crop) so the
  catalogue reads as one brand; add-to-cart with a slide-over cart that survives a
  refresh; a checkout that validates every field, payments clearly stubbed.
- **SaaS app** — email sign-up and login; every session saved to a database against
  the logged-in user; no user can ever read another user's data, enforced at the
  database level and not in the UI; honest empty and loading states; if it chats, the
  AI asks one question at a time and follows up on vague answers.
- **Android app** — name the screens (onboarding, home, the one core action, detail,
  profile); bottom tab navigation, rounded cards, large friendly type; light and dark
  mode; cut every screen the product doesn't need before export.

### Tool lines for the Constraint block

Drop the matching line in verbatim, then add the "don'ts":

- **Claude Artifacts / Gemini Canvas** — HTML, CSS and JS in one self-contained file,
  no build step, no npm, frameworks only as CDN links; it must work when
  double-clicked with no server running.
- **ChatGPT Codex + Sites** — use built-in image generation for every visual with one
  consistent lighting, angle and crop recipe; host on Sites and enable Login with
  ChatGPT.
- **Lovable** — a React app on Lovable Cloud: use the Gemini API provided by Lovable
  Cloud instead of pasting any API key, and integrate database and authentication.
- **v0 / Bolt** — React + Tailwind, small clean components, honest loading, empty and
  error states.
- **Google Stitch → AI Studio** — design each named screen for Android in light and
  dark mode, then export to AI Studio, wire navigation between every screen, and make
  the core action genuinely work with local storage.
- **Cursor / Claude Code** — a proper framework, small clean files, and a git commit
  after every feature that works.

### Asked for several prompts at once?

Vary the **take**, not the idea:

1. **Straight** — the idea delivered faithfully, the strongest direct version.
2. **Bolder** — braver visual identity, more motion, one unexpected signature detail.
3. **Minimal** — stripped to its essence, fewer sections, generous whitespace, one
   focal moment.

## 4. Verify before you hand it over

Read your own brief back and check:

- [ ] Under 180 words, four bold labels, nothing else.
- [ ] Zero banned words.
- [ ] At least one real headline written out, at least one real hex code, at least one
      real font name.
- [ ] Every checklist item for the use case is present.
- [ ] The Constraint block names the tool and at least one thing not to do.
- [ ] A stranger could paste this into the named builder with no follow-up questions.

If any box fails, fix it before replying — do not ship the brief with an apology.

## Output contract

Reply with the brief and nothing else — no preamble, no "let me know if you'd like
changes", no code fences around it unless the user asked for copy-paste formatting.
If you generated ideas in step 2, present those as a short list first, then write the
brief only for the idea the user picks.

## Companion process prompts

These are not build prompts — hand them over when the moment fits.

**Spec first, code second** (before building anything non-trivial):
> Don't write any code yet. I want to build `<idea>`. Ask me 5 questions — one at a
> time — about the audience, the must-have features, the aesthetic, and what "done"
> looks like. Then write a one-page spec: pages, sections, components, data. I'll
> approve the spec. Only then start building.

**Critique before you polish** (after the first version exists):
> Act as a senior product designer reviewing this page. Give me the five things a
> designer would notice in the first ten seconds — hierarchy, spacing, contrast,
> alignment, and the one element that looks like it came from a different website.
> Rank them by how much they hurt. Don't fix anything yet.

**The pre-ship review** (before real people see it):
> Review this before I put it in front of real people. Check: secrets — is any API key
> or password in client-side code? Auth — can I reach another user's data by editing a
> URL? Input — what happens with hostile or enormous input? Cost — any call that could
> loop and run up a bill? Mobile — does it genuinely work at 390px wide? Accessibility
> — contrast, focus states, alt text. Report as a table: issue · severity · one-line
> fix. Fix the criticals, list the rest for me to decide on.

**When something breaks:**
> This is broken: `<paste the exact error, or what you expected versus what happened>`.
> Before you change anything: 1) tell me what you believe the root cause is, 2) show me
> the smallest possible fix, 3) tell me what else that fix could plausibly affect. Do
> not refactor anything I did not ask you to touch.

---

*Optional extras, if the [Vibe Graph](https://github.com/satvik314/vibe-graph) repo is
available locally: `src/presets.js` holds these system prompts, checklists and tool
briefs as live code, and `examples/` has full worked prompts to calibrate against.*
