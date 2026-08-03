import { Handle, Position } from '@xyflow/react'
import CardShell from './CardShell'
import { useStudio } from '../StudioContext'
import { useWired } from './useWired'
import { TAKE_COUNTS, TOOLS, toolById, useCaseById, resolveTool } from '../presets'

export default function PromptGenNode({ id, data }) {
  const studio = useStudio()
  const wired = useWired()
  const hasTopic = wired.topics.some((t) => (t.data?.text || '').trim())
  const liveIdeas = wired.ideas.filter(
    (n) => (n.data?.title || '').trim() || (n.data?.description || '').trim()
  )
  const running = data.status === 'running'
  const takes = data.takes || 1
  const jobCount = Math.max(1, liveIdeas.length || 1) * takes
  const toolValue = TOOLS.some((t) => t.id === data.target) ? data.target : toolById(data.target).id
  const autoTool =
    toolValue === 'auto' ? resolveTool('auto', useCaseById(wired.topics[0]?.data?.kind)) : null

  const disabledWhy = !studio.apiKey
    ? 'Add your Gemini API key in the sidebar'
    : !hasTopic
      ? 'Wire a 🎯 Topic and give it some text'
      : ''

  return (
    <CardShell id={id} type="promptGen" icon="✨" title="Prompt Generator">
      <div className="wired-chips">
        <span className={hasTopic ? 'chip ok' : 'chip'}>topic ×{wired.topics.length}</span>
        <span className={liveIdeas.length ? 'chip ok' : 'chip dim'}>
          ideas ×{liveIdeas.length}
        </span>
        <span className={wired.context ? 'chip ok' : 'chip dim'}>
          notes {wired.context ? '✓' : '–'}
        </span>
      </div>
      <div className="row">
        <label>Tool</label>
        <select
          className="nodrag"
          value={toolValue}
          onChange={(e) => studio.patchNodeData(id, { target: e.target.value })}
        >
          {TOOLS.map((t) => (
            <option key={t.id} value={t.id}>
              {t.label}
            </option>
          ))}
        </select>
      </div>
      {autoTool ? <div className="engine-hint">auto → {autoTool.label}</div> : null}
      <div className="row">
        <label>Per idea</label>
        <select
          className="nodrag"
          value={takes}
          onChange={(e) => studio.patchNodeData(id, { takes: Number(e.target.value) })}
        >
          {TAKE_COUNTS.map((n) => (
            <option key={n} value={n}>
              {n === 1 ? '1 prompt' : `${n} prompts`}
            </option>
          ))}
        </select>
      </div>
      <input
        className="nodrag"
        value={data.instructions || ''}
        placeholder="Extra instructions — e.g. include pricing, dark theme…"
        onChange={(e) => studio.patchNodeData(id, { instructions: e.target.value })}
      />
      <button
        className="run nodrag"
        disabled={running || !!disabledWhy}
        title={disabledWhy || 'Turn wired ideas (or the topic alone) into prompts'}
        onClick={() => studio.runPromptGen(id)}
      >
        {running
          ? `Writing ${data.progress?.done ?? 0}/${data.progress?.total ?? jobCount}…`
          : `▶ Write ${jobCount} prompt${jobCount > 1 ? 's' : ''}`}
      </button>
      {data.error ? <div className="node-error">{data.error}</div> : null}
      {!liveIdeas.length ? (
        <div className="engine-hint">no ideas wired — I’ll work straight from the topic</div>
      ) : (
        <div className="engine-hint">takes: 1 straight · 2 bolder · 3 minimal</div>
      )}

      <Handle
        type="target"
        position={Position.Left}
        id="topic"
        className="port-topic"
        style={{ top: '32%' }}
        title="topic in (blue ink)"
      />
      <Handle
        type="target"
        position={Position.Left}
        id="idea"
        className="port-idea"
        style={{ top: '68%' }}
        title="ideas + notes in"
      />
      <Handle
        type="source"
        position={Position.Right}
        id="result"
        className="port-result"
        title="spawns 📜 prompt cards"
      />
    </CardShell>
  )
}
