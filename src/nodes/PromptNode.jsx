import { Handle, Position } from '@xyflow/react'
import { useStudio } from '../StudioContext'
import { PORT_COLORS, targetById } from '../presets'

// Light renderer: paragraphs + "- " bullets + **bold**. Nothing more —
// prompts are meant to stay a paragraph and a few bullets.
function Rich({ text }) {
  const blocks = []
  let bullets = null
  for (const raw of String(text || '').split(/\r?\n/)) {
    const line = raw.trim()
    if (!line) {
      bullets = null
      continue
    }
    const m = line.match(/^[-•*]\s+(.*)$/)
    if (m) {
      if (!bullets) {
        bullets = []
        blocks.push({ type: 'ul', items: bullets })
      }
      bullets.push(m[1])
    } else {
      bullets = null
      blocks.push({ type: 'p', text: line })
    }
  }
  const bold = (s) =>
    s
      .split(/(\*\*[^*]+\*\*)/g)
      .map((part, i) =>
        part.startsWith('**') && part.endsWith('**') ? <b key={i}>{part.slice(2, -2)}</b> : part
      )
  return (
    <>
      {blocks.map((b, i) =>
        b.type === 'ul' ? (
          <ul key={i}>
            {b.items.map((it, j) => (
              <li key={j}>{bold(it)}</li>
            ))}
          </ul>
        ) : (
          <p key={i}>{bold(b.text)}</p>
        )
      )}
    </>
  )
}

export default function PromptNode({ id, data }) {
  const studio = useStudio()
  const starred = studio.isStarred(data.text)
  const target = targetById(data.target)

  return (
    <div className="card card-prompt">
      <div className="card-head">
        <span className="card-icon">📜</span>
        <span className="card-title">{data.ideaTitle || 'from the topic'}</span>
        {data.take > 1 ? <span className="card-tag">{data.takeTag}</span> : null}
        <span className="card-tag target">{target.short}</span>
        <button className="card-x nodrag" title="Remove card" onClick={() => studio.removeNode(id)}>
          ×
        </button>
      </div>

      {data.status === 'loading' ? (
        <div className="prompt-loading">
          <div className="shimmer" />
          <div className="shimmer w80" />
          <div className="shimmer w60" />
          <span>writing…</span>
        </div>
      ) : data.status === 'error' ? (
        <div className="prompt-error">
          <div className="node-error">{data.error || 'Something went wrong.'}</div>
          <button className="mini nodrag" onClick={() => studio.redoPrompt(id)}>
            ↻ retry
          </button>
        </div>
      ) : (
        <div
          className="prompt-body nowheel nodrag"
          onDoubleClick={() => studio.openPreview(id)}
          title="Double-click to read it big"
        >
          <Rich text={data.text} />
        </div>
      )}

      {data.status === 'done' ? (
        <div className="prompt-actions">
          <button className="mini nodrag" title="Copy prompt" onClick={() => studio.copyText(data.text)}>
            ⧉ copy
          </button>
          <button
            className={`mini nodrag ${starred ? 'starred' : ''}`}
            title={starred ? 'Un-star' : 'Star into your library'}
            onClick={() => studio.toggleStar(data)}
          >
            {starred ? '★' : '☆'} star
          </button>
          <button className="mini nodrag" title="Rewrite with current inputs" onClick={() => studio.redoPrompt(id)}>
            ↻ redo
          </button>
          <button className="mini nodrag" title="Read it big" onClick={() => studio.openPreview(id)}>
            ⤢
          </button>
        </div>
      ) : null}

      <Handle
        type="target"
        position={Position.Left}
        id="result"
        style={{ background: PORT_COLORS.result }}
        title="written by the Prompt Generator"
      />
    </div>
  )
}
