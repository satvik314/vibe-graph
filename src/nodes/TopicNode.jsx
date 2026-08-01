import { Handle, Position } from '@xyflow/react'
import CardShell from './CardShell'
import { useStudio } from '../StudioContext'
import { KINDS, PORT_COLORS } from '../presets'

export default function TopicNode({ id, data }) {
  const studio = useStudio()
  return (
    <CardShell id={id} type="topic" icon="🎯" title="Topic">
      <div className="row">
        <label>Making</label>
        <select
          className="nodrag"
          value={data.kind || 'landing'}
          onChange={(e) => studio.patchNodeData(id, { kind: e.target.value })}
        >
          {KINDS.map((k) => (
            <option key={k.id} value={k.id}>
              {k.label}
            </option>
          ))}
        </select>
      </div>
      <textarea
        className="nodrag"
        rows={4}
        value={data.text || ''}
        placeholder={
          'What do you want to build?\ne.g. A landing page for my AI bootcamp for busy engineers — warm, credible, a little playful.'
        }
        onChange={(e) => studio.patchNodeData(id, { text: e.target.value })}
      />
      <Handle
        type="source"
        position={Position.Right}
        id="topic"
        style={{ background: PORT_COLORS.topic }}
        title="topic → engines (blue ink)"
      />
    </CardShell>
  )
}
