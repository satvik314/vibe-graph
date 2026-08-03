import { useState } from 'react'
import { useStudio } from './StudioContext'
import { MODELS } from './api'
import { SHEET_PROMPTS } from './presets'
import { excerpt } from './util'

const PALETTE = [
  { type: 'topic', icon: '🎯', name: 'Topic', hint: 'what you want to build' },
  { type: 'context', icon: '📝', name: 'Notes', hint: 'extra context, attach .txt/.md' },
  { type: 'idea', icon: '💡', name: 'Idea', hint: 'write your own angle' },
  { type: 'ideaEngine', icon: '🧠', name: 'Idea Engine', hint: 'topic → ideas' },
  { type: 'promptGen', icon: '✨', name: 'Prompt Generator', hint: 'ideas → prompts' },
]

export default function Sidebar() {
  const studio = useStudio()
  const [open, setOpen] = useState(() => localStorage.getItem('vibegraph.sidebar') !== 'closed')
  const isCustomModel = !MODELS.some((m) => m.id === studio.model)
  const [customOn, setCustomOn] = useState(isCustomModel)

  const toggle = () => {
    const next = !open
    setOpen(next)
    localStorage.setItem('vibegraph.sidebar', next ? 'open' : 'closed')
  }

  if (!open)
    return (
      <aside className="sidebar rail">
        <button className="rail-btn" title="Open sidebar" onClick={toggle}>
          »
        </button>
        <span className="rail-emoji" title="Vibe Graph">📓</span>
      </aside>
    )

  return (
    <aside className="sidebar">
      <div className="side-head">
        <span className="side-title">notebook</span>
        <button className="rail-btn" title="Collapse sidebar" onClick={toggle}>
          «
        </button>
      </div>

      <section>
        <h3>Gemini API</h3>
        <input
          type="password"
          className="keyinput"
          placeholder="AIza…"
          value={studio.apiKey}
          onChange={(e) => studio.setApiKey(e.target.value.trim())}
        />
        <select
          value={customOn ? 'custom' : studio.model}
          onChange={(e) => {
            if (e.target.value === 'custom') setCustomOn(true)
            else {
              setCustomOn(false)
              studio.setModel(e.target.value)
            }
          }}
        >
          {MODELS.map((m) => (
            <option key={m.id} value={m.id}>
              {m.label}
            </option>
          ))}
          <option value="custom">Custom model id…</option>
        </select>
        {customOn ? (
          <input
            className="keyinput"
            placeholder="paste any model id"
            value={studio.model}
            onChange={(e) => studio.setModel(e.target.value.trim())}
          />
        ) : null}
        <p className="fine">
          Your key lives in this browser only; calls go straight to Google. Get a free one at{' '}
          <a href="https://aistudio.google.com/apikey" target="_blank" rel="noreferrer">
            aistudio.google.com/apikey
          </a>
          .
        </p>
      </section>

      <section>
        <h3>Add nodes</h3>
        <div className="palette">
          {PALETTE.map((p) => (
            <button
              key={p.type}
              className="pal-item"
              title={`${p.hint} — click to add, or drag onto the canvas`}
              draggable
              onDragStart={(e) => {
                e.dataTransfer.setData('application/vibegraph', p.type)
                e.dataTransfer.effectAllowed = 'move'
              }}
              onClick={() => studio.addNode(p.type)}
            >
              <span className="pal-icon">{p.icon}</span>
              <span>
                <b>{p.name}</b>
                <small>{p.hint}</small>
              </span>
            </button>
          ))}
        </div>
      </section>

      <section>
        <h3>Module 2 patterns</h3>
        <p className="fine">
          Process prompts from the lecture sheet — classify, explore, review, debug. Click to read,
          ⧉ to copy alongside any build.
        </p>
        <ul className="starlist">
          {SHEET_PROMPTS.map((s) => (
            <li key={s.id}>
              <button
                className="star-label"
                title="Read it big"
                onClick={() => studio.openPreviewText(s.text, s.label)}
              >
                {s.label}
              </button>
              <button className="mini" title="Copy" onClick={() => studio.copyText(s.text)}>
                ⧉
              </button>
            </li>
          ))}
        </ul>
      </section>

      <section className="grow">
        <h3>Starred prompts</h3>
        {studio.starred.length === 0 ? (
          <p className="fine">Star ☆ a prompt you love and it lives here, across sessions.</p>
        ) : (
          <ul className="starlist">
            {studio.starred.map((s) => (
              <li key={s.id}>
                <button
                  className="star-label"
                  title="Read it big"
                  onClick={() => studio.openPreviewText(s.text, s.label)}
                >
                  {excerpt(s.label, 34)}
                </button>
                <button className="mini" title="Copy" onClick={() => studio.copyText(s.text)}>
                  ⧉
                </button>
                <button className="mini" title="Remove" onClick={() => studio.unstar(s.id)}>
                  ×
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </aside>
  )
}
