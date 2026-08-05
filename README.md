<div align="center">

# 📓 Vibe Graph

**A node-based notebook that turns a one-line build idea into short, build-ready prompts for AI builders.**

Sketch the left side of the graph — topic, notes, angles. The app writes the right side:
four-block briefs you paste straight into Claude Artifacts, Gemini Canvas, ChatGPT Codex,
Lovable, v0, Bolt or Google Stitch.

Runs locally with one command. No backend, no accounts, no deploy.
The method also ships as an [agent skill](#install-the-skill) you can install anywhere.

</div>

![The Vibe Graph canvas: a topic and notes on the left, three generated ideas in the middle, three build-ready prompts on the right](assets/canvas-light.png)

---

## The problem this solves

Everyone can describe what they want to build. Almost nobody can *ask* for it well.

So you type "build me a portfolio site", and the builder gives you a purple gradient, a
hero that says **Welcome to My Portfolio**, and three cards of lorem ipsum. The model
didn't fail — your prompt left four decisions unmade, so it made them for you, using the
most average answer available.

Vibe Graph forces those four decisions into every prompt, in a fixed shape:

| Block | The decision it forces |
|---|---|
| **Concept** | What this is, and who it's for — committed to one direction |
| **Content** | The real sections, and one headline written out in full |
| **Design** | A named aesthetic, real hex codes, real fonts, one signature motion |
| **Constraint** | The target tool and stack — plus what *not* to do |

That's **C·C·D·C**. It caps at 180 words on purpose. A wall of text is not a better
prompt; a shaped one is.

---

## What comes out

Type a topic, hit two buttons, and every idea becomes a brief like this — copy button
attached, ready to paste into the tool named in its own Constraint block.

![A generated prompt opened full-size: Concept, Content, Design and Constraint blocks with real hex codes, real fonts, and a written-out headline](assets/prompt-output.png)

Notice what's in there that a normal prompt leaves out: a headline someone actually
wrote (*"I turn messy data into decisions you can defend."*), real hex codes
(`#FBF7EC`, `#1C2733`), named fonts (Inter, Caveat), one motion detail, and a
constraint block that makes the output *runnable* rather than merely plausible.

Full worked examples, including what changes when you ask for the same idea *bolder*:

- **[Portfolio site](examples/portfolio-site.md)** — the everyday one, start here
- **[SaaS app · DB + auth](examples/saas-app.md)** — where the Constraint block does the heavy lifting

---

## Run it

```bash
git clone https://github.com/satvik314/vibe-graph.git
cd vibe-graph
npm install
npm run dev
```

Open the app and paste a Gemini API key in the sidebar — free at
[aistudio.google.com/apikey](https://aistudio.google.com/apikey). Then:

1. **Pick a use case** on the yellow sticky — *Portfolio site*, *Landing page*,
   *E-commerce store*, *SaaS app*, *Android app* — and type what you're making.
2. **▶ Generate ideas** — three to six genuinely different directions, auto-wired onward.
3. **▶ Write prompts** — one C·C·D·C brief per idea, each addressed to the right tool.
4. **⭐ Star** the keepers. They live in the sidebar across sessions.

There is no backend. Your key stays in your browser's `localStorage` and calls go
straight to Google. The canvas persists locally too, so your page survives a refresh.

Prefer working at night? **☾ lights off** flips the whole notebook to a midnight desk —
it follows your system preference by default.

![Vibe Graph in dark mode](assets/canvas-dark.png)

---

## The recipe

How a topic becomes a brief, in the order the pieces are assembled:

1. **Classify the level, don't pick a framework.** Level 1 is a single live page.
   Level 2 is functional — storefronts, dashboards, logins. Level 3 has real users and
   real money. The level picks the tool: artifacts for Level 1, Codex or Lovable for
   Level 2, a coding agent for Level 3, Stitch for Android.
2. **Spread the ideas before committing to one.** The Idea Engine returns 3–6 deliberately
   different directions — one loud, one restrained, one unexpected — because the first
   idea is rarely the best one and comparison is cheap.
3. **Assemble the prompt from ordered fragments.** Topic + use case → idea → take twist →
   tool brief → use-case checklist → your extra instructions → **your notes last**. Order
   is the override mechanism: whatever comes last wins, so notes beat everything.
4. **Enforce the checklist.** Each use case carries requirements the brief must cover —
   SaaS prompts demand row-level privacy at the database, store prompts demand one image
   recipe across the catalogue, Android prompts must name their screens.
5. **Enforce taste.** Banned words — *modern, clean, sleek, seamless, cutting-edge,
   elevate, unleash, user-friendly, stunning* — are rejected at the system-prompt level.
   They're placeholders where a decision should be.
6. **Keep provenance on every card.** Each result remembers its idea, its take and its
   resolved tool, so re-runs update in place instead of duplicating, and ↻ redo stays
   faithful even when the tool was chosen by Auto.

Every string that shapes output quality — use cases, tools, checklists, both system
prompts — lives in one file: [`src/presets.js`](src/presets.js). Change the taste of the
whole app by editing it.

---

## Install the skill

The method travels without the app. Install it once and any assistant writes C·C·D·C
briefs on request — no clone, no API key, no server.

```bash
npx skills add satvik314/vibe-graph
```

<details>
<summary><b>Manual install</b></summary>

**Claude Code** — drop the file into your skills directory:

```bash
mkdir -p ~/.claude/skills/vibe-graph
curl -sL https://raw.githubusercontent.com/satvik314/vibe-graph/main/skills/vibe-graph/SKILL.md \
  -o ~/.claude/skills/vibe-graph/SKILL.md
```

**claude.ai** — download
[`skills/vibe-graph/SKILL.md`](skills/vibe-graph/SKILL.md) and upload it under
**Settings → Capabilities → Skills**.

**Any other assistant** — paste the contents of
[`skills/vibe-graph/SKILL.md`](skills/vibe-graph/SKILL.md) into your custom instructions,
rules file, or system prompt. It's plain markdown and stands alone.

</details>

Then just ask:

> **Write me a prompt to build a portfolio site for a freelance illustrator.**

<details>
<summary><b>No skills support? Paste this instead</b></summary>

```
Write me a vibe-coding prompt in the C·C·D·C shape — four labelled blocks, 180 words max,
addressed to the AI builder that will execute it:

**Concept:** one or two sentences — what to build and who it's for, committed to one idea.
**Content:** 2-4 bullets naming real sections and data, including one headline written
out in full. Never lorem ipsum.
**Design:** 2-3 bullets — a named aesthetic, real hex codes, real font names, one
signature motion detail.
**Constraint:** 1-2 bullets — the target tool and stack, plus what NOT to do.

Banned words: modern, clean, sleek, seamless, cutting-edge, elevate, unleash,
user-friendly, stunning. Be specific instead.

First tell me which level this is (1 = single live page, 2 = functional app with data,
3 = real users and payments) and which tool you'd use, then write the brief.

I want to build: <describe it in two lines>
```

</details>

---

## What people build with it

- A portfolio site by Friday, without knowing the word "flexbox"
- Five different landing pages for the same product, to see which direction survives contact
- A storefront where all eight product shots look like one brand, because one image recipe was specified up front
- A SaaS app where row-level privacy was in the prompt instead of a bug found later
- An Android app designed screen-by-screen in Stitch before a line of code exists

---

## Repo layout

| Path | |
|---|---|
| [`src/presets.js`](src/presets.js) | Use cases, tools, checklists, both system prompts — the taste lives here |
| [`src/api.js`](src/api.js) | Browser → Gemini, with a model fallback cascade and human-readable errors |
| [`src/nodes/`](src/nodes) | The six card types: Topic, Notes, Idea, Idea Engine, Prompt Generator, Prompt |
| [`skills/vibe-graph/`](skills/vibe-graph) | The method as a standalone, installable agent skill |
| [`examples/`](examples) | Full worked runs, input to output |

Built on React 18, Vite and [@xyflow/react](https://reactflow.dev) — plain CSS, no state
library, no backend.

| Command | |
|---|---|
| `npm run dev` | start the dev server |
| `npm run build` | production build to `dist/` |
| `npm run preview` | serve the production build |

---

## Contributing

The most valuable PR is a **new use case** — a row in `USE_CASES` with a checklist sharp
enough that the generated brief covers everything that use case always needs. Second most
valuable: an improvement to [the skill](skills/vibe-graph/SKILL.md) itself, since that's
the part that travels. Bug reports with the topic you typed are welcome too.

## License

[MIT](LICENSE) — take it, fork it, ship it.
