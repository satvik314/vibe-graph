# Example · Portfolio site

The everyday one. Someone needs a personal site by Friday, has no design vocabulary,
and does not want the purple-gradient page every AI builder defaults to.

**Level 1** · single live page · built with **Claude Artifacts / Gemini Canvas**

---

## The input

**🎯 Topic** — *Making: Portfolio site*

> A portfolio site for a data scientist turned AI consultant — warm, credible, a
> little playful.

**📝 Notes**

> Audience is founders at seed-stage startups who need to trust me in 30 seconds.
> I care more about showing judgement than listing tools. No stock photos of people
> pointing at whiteboards.

---

## The ideas

Four directions from one topic — deliberately spread, not three shades of one thing.

| Idea | The hook |
|---|---|
| **The Annotated Career** | Each project sits as a printed page with handwritten margin notes explaining the decision behind it. Scrolling scrubs a thin ink line down the left gutter. |
| **Confidence Interval** | A full-bleed hero where the name is set huge and a scatter plot resolves from noise into a fitted curve. Case studies open as full-screen takeovers. |
| **Before / After Ledger** | Every project is a two-column ledger — the metric on arrival, the metric on exit — with a divider that animates as you scroll. |
| **Consulting Menu** | The whole page is a restaurant menu: engagements priced as courses, past results as tasting notes. Hovering a dish reveals the outcome metric. |

---

## The prompt · *The Annotated Career*, straight

Paste this into Claude Artifacts or Gemini Canvas as-is.

```
**Concept:** A one-page portfolio for a data scientist who now consults on AI, built
for seed-stage founders who need to trust someone before the first call — every
project shown with the reasoning left visible in the margin.

**Content:**
- Hero: the name at display size with the caption "I turn messy data into decisions
  you can defend."
- About; Selected work — four projects, each stating its outcome as a number (churn
  down 18%, 40 hours a week of manual triage removed); Experience; Skills; contact
  links for email, LinkedIn and GitHub.
- Every project card carries one handwritten margin note: the judgement call that
  made it work.
- A sticky nav that underlines the section currently in view.

**Design:**
- Printed lab-notebook aesthetic — ruled paper #FBF7EC, ink #1C2733, one red pencil
  accent #C2453D.
- Inter for body text, Caveat for the margin notes, 1.7 line height.
- A thin ink line draws itself down the left gutter as you scroll, marking your place.

**Constraint:**
- One self-contained HTML file — HTML, CSS and JS inline, frameworks only as CDN
  links, working when double-clicked with no server. Responsive down to 390px.
- No lorem ipsum, no stock photography, no build step.
```

## The same idea, bolder

Ask for a second take and the *idea* stays fixed while the execution gets braver —
more motion, one unexpected signature detail. This is the same margin-notes concept
with the volume up, not a different concept.

```
**Concept:** The annotated portfolio, pushed — a marked-up manuscript where the margin
argues with the page, for founders who want to watch someone think.

**Content:**
- Hero: the name filling the viewport at 180px, with "I turn messy data into decisions
  you can defend." scrawled beneath it at an angle.
- Selected work — four projects, each stating its outcome as a number; on every one the
  margin note is set larger than the project blurb it annotates.
- About, experience, skills and contact links collapsed into one ruled index card at
  the end.
- A sticky nav that underlines the section in view.

**Design:**
- Marked-up manuscript: ruled paper #FBF7EC, ink #1C2733, red pencil #C2453D used
  loudly — struck-through words, circled numbers, one arrow crossing the page.
- Inter for body, Caveat at 1.6rem for every margin note.
- The red pencil draws each margin note on as it enters the viewport, one stroke at
  120ms per line; the hero caption underlines itself on load.

**Constraint:**
- One self-contained HTML file — inline HTML, CSS and JS, CDN links only, working when
  double-clicked with no server. Responsive to 390px.
- No lorem ipsum, no stock photography, no build step, never more than one arrow per
  screen.
```

---

## What to notice

- **Content carries a written-out headline.** "I turn messy data into decisions you
  can defend" is a decision. "A compelling hero section" is a wish, and the builder
  will resolve it as *Welcome to My Portfolio*.
- **Design names real hex codes and real fonts.** Without them you get the model's
  house style, which is the same house style everyone else is shipping this week.
- **Constraint spends its budget on "don't".** The one-file rule is what makes the
  output runnable; the no-lorem-ipsum rule is what makes it presentable.
- **The notes overrode everything.** "No stock photos of people pointing at
  whiteboards" survived into the Constraint block of both takes.
