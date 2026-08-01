import { Handle, Position } from '@xyflow/react'
import CardShell from './CardShell'
import { useStudio } from '../StudioContext'
import { PORT_COLORS } from '../presets'

export default function IdeaNode({ id, data }) {
  const studio = useStudio()
  return (
    <CardShell id={id} type="idea" icon="💡" title="Idea" tag={data.spawned ? 'generated' : null}>
      <input
        className="nodrag idea-title"
        value={data.title || ''}
        placeholder="Name the idea"
        onChange={(e) => studio.patchNodeData(id, { title: e.target.value })}
      />
      <textarea
        className="nodrag"
        rows={3}
        value={data.description || ''}
        placeholder="One or two sentences — the angle, the hook."
        onChange={(e) => studio.patchNodeData(id, { description: e.target.value })}
      />
      {data.spawned ? (
        <Handle
          type="target"
          position={Position.Left}
          id="result"
          style={{ background: PORT_COLORS.result }}
          title="spawned by the Idea Engine"
        />
      ) : null}
      <Handle
        type="source"
        position={Position.Right}
        id="idea"
        style={{ background: PORT_COLORS.idea }}
        title="idea → Prompt Generator (purple ink)"
      />
    </CardShell>
  )
}
