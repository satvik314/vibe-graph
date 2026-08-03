import { Handle, Position } from '@xyflow/react'
import CardShell from './CardShell'
import { useStudio } from '../StudioContext'
import { USE_CASES, USE_CASE_GROUPS, useCaseById, toolById } from '../presets'

export default function TopicNode({ id, data }) {
  const studio = useStudio()
  const uc = useCaseById(data.kind)
  return (
    <CardShell id={id} type="topic" icon="🎯" title="Topic">
      <div className="row">
        <label>Making</label>
        <select
          className="nodrag"
          value={uc.id}
          onChange={(e) => studio.patchNodeData(id, { kind: e.target.value })}
        >
          {USE_CASE_GROUPS.map((g) => (
            <optgroup key={g.id} label={g.label}>
              {USE_CASES.filter((u) => u.group === g.id).map((u) => (
                <option key={u.id} value={u.id}>
                  {u.label}
                </option>
              ))}
            </optgroup>
          ))}
          {USE_CASES.filter((u) => !u.group).map((u) => (
            <option key={u.id} value={u.id}>
              {u.label}
            </option>
          ))}
        </select>
      </div>
      <textarea
        className="nodrag"
        rows={4}
        value={data.text || ''}
        placeholder={
          'What do you want to build?\ne.g. A portfolio site for a data scientist turned AI consultant — warm, credible, a little playful.'
        }
        onChange={(e) => studio.patchNodeData(id, { text: e.target.value })}
      />
      {uc.levelLine ? (
        <div className="engine-hint">
          {uc.levelLine} · {toolById(uc.tool).label}
        </div>
      ) : null}
      <Handle
        type="source"
        position={Position.Right}
        id="topic"
        className="port-topic"
        title="topic → engines (blue ink)"
      />
    </CardShell>
  )
}
