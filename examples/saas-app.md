# Example · SaaS app with database + auth

The ceiling. Same four blocks, but now the Constraint block is carrying real weight —
logins, stored data, and the rule that decides whether this is safe to show anyone.

**Level 2** · login, database, hosted AI · built with **Lovable**

---

## The input

**🎯 Topic** — *Making: SaaS app · DB + auth*

> A reading-habit tracker where people log what they read, and an AI coach asks one
> question a week about what stuck.

**📝 Notes**

> Solo users, no teams, no sharing. The weekly question is the whole product — if that
> feels mechanical, nothing else matters.

---

## The ideas

| Idea | The hook |
|---|---|
| **The Weekly Margin** | The home screen is a single ruled index card holding this week's question; answering it flips the card into your archive. |
| **Reading Weather** | Each week renders as a weather tile — dense fog for skimmed pages, clear sky for a finished book — building a year-long strip. |
| **The Shelf That Talks Back** | A spine-on bookshelf where the coach's question appears as a bookmark sticking out of whichever book you last logged. |

---

## The prompt · *The Weekly Margin*, straight

```
**Concept:** A reading-habit tracker for solo readers who finish nothing and want to
know why, where one honest question a week does the work a streak counter cannot.

**Content:**
- Email sign-up and login; the home screen is one ruled index card holding this week's
  question — "You logged 60 pages of Frankenstein and stopped. What made you put it
  down?" — and answering it flips the card into a dated archive.
- Log a session: title, pages, and a one-line reaction; a shelf view of everything
  logged; a weekly digest of what you actually finished.
- The AI coach asks one question at a time and follows up when an answer is vague,
  never stacking three questions into one message.
- Honest empty and loading states — a first-run card that reads "Nothing logged yet.
  Start with the book on your nightstand."

**Design:**
- Index-card stationery: card stock #FAF6ED, ink #23272F, one library-stamp red
  #B23A34. Rounded 14px corners, soft double-drop shadow.
- Söhne or Inter for the interface, Caveat for answers written on the card.
- The card flips on the Y axis over 420ms when a question is answered.

**Constraint:**
- Lovable on Lovable Cloud — use the Gemini API provided by Lovable Cloud, never a
  pasted API key. Every session is saved to the database against the logged-in user,
  and row-level security must make it impossible to read another user's rows by
  editing an id.
- No streaks, no badges, no teams or sharing in version one.
```

---

## What to notice

- **The privacy rule lives in Constraint, not Content.** "No user can read another
  user's data" enforced *at the database level* is the difference between a demo and
  something you can show a friend. Say it in the prompt or the builder will do it in
  the UI, which is not doing it at all.
- **Never paste an API key into a builder that offers hosted AI.** The Lovable line
  says so explicitly, because the default instinct is to paste one.
- **The "don't" list bans the obvious features.** Streaks and badges are what every
  habit tracker grows by default; version one is better without them, so the prompt
  says so.
- **The one-question-at-a-time rule is a product decision.** The notes said the weekly
  question is the whole product, so it got its own Content bullet rather than being
  left to the model's chat defaults.
