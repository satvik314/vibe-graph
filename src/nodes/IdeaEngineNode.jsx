import { Handle, Position } from '@xyflow/react'
import CardShell from './CardShell'
import { useStudio } from '../StudioContext'
import { useWired } from './useWired'
import { IDEA_COUNTS, PORT_COLORS, TARGETS } from '../presets'

export default function IdeaEngineNode({ id, data }) {
  const studio = useStudio()
  const wired = useWired()
  const hasTopic = wired.topics.some((t) => (t.data?.text || '').trim())
  const running = data.status === 'running'

  const disabledWhy = !studio.apiKey
    ? 'Add your Anthropic API key in the sidebar'
    : !hasTopic
      ? 'Wire a 🎯 Topic and give it some text'
      : ''

  return (
    <CardShell id={id} type="ideaEngine" icon="🧠" title="Idea Engine">
      <div className="wired-chips">
        <span className={hasTopic ? 'chip ok' : 'chip'}>topic ×{wired.topics.length}</span>
        {wired.ideas.length ? <span className="chip">seeds ×{wired.ideas.length}</span> : null}
        <span className={wired.context ? 'chip ok' : 'chip dim'}>
          notes {wired.context ? '✓' : '–'}
        </span>
      </div>
      <div className="row">
        <label>Ideas</label>
        <select
          className="nodrag"
          value={data.count || 4}
          onChange={(e) => studio.patchNodeData(id, { count: Number(e.target.value) })}
        >
          {IDEA_COUNTS.map((n) => (
            <option key={n} value={n}>
              {n}
            </option>
          ))}
        </select>
      </div>
      <div className="row">
        <label>Target</label>
        <select
          className="nodrag"
          value={data.target || 'html'}
          onChange={(e) => studio.patchNodeData(id, { target: e.target.value })}
        >
          {TARGETS.map((t) => (
            <option key={t.id} value={t.id}>
              {t.label}
            </option>
          ))}
        </select>
      </div>
      <input
        className="nodrag"
        value={data.direction || ''}
        placeholder="Optional angle — e.g. dark & cinematic, for students…"
        onChange={(e) => studio.patchNodeData(id, { direction: e.target.value })}
      />
      <button
        className="run nodrag"
        disabled={running || !!disabledWhy}
        title={disabledWhy || 'Generate ideas from the wired topic'}
        onClick={() => studio.runIdeaEngine(id)}
      >
        {running ? 'Dreaming up ideas…' : '▶ Generate ideas'}
      </button>
      {data.error ? <div className="node-error">{data.error}</div> : null}
      <div className="engine-hint">re-running refreshes this engine’s generated ideas</div>

      <Handle
        type="target"
        position={Position.Left}
        id="topic"
        style={{ top: '32%', background: PORT_COLORS.topic }}
        title="topic in (blue ink)"
      />
      <Handle
        type="target"
        position={Position.Left}
        id="idea"
        style={{ top: '68%', background: PORT_COLORS.idea }}
        title="notes + seed ideas in"
      />
      <Handle
        type="source"
        position={Position.Right}
        id="result"
        style={{ background: PORT_COLORS.result }}
        title="spawns 💡 idea cards"
      />
    </CardShell>
  )
}
