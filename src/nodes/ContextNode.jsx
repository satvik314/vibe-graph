import { Handle, Position } from '@xyflow/react'
import CardShell from './CardShell'
import { useStudio } from '../StudioContext'
import { PORT_COLORS } from '../presets'

const MAX_CHARS = 12000

export default function ContextNode({ id, data }) {
  const studio = useStudio()

  const onFile = (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      const txt = String(reader.result || '')
      const merged = (
        (data.text ? data.text + '\n\n' : '') +
        `— from ${file.name} —\n` +
        txt
      ).slice(0, MAX_CHARS)
      studio.patchNodeData(id, { text: merged })
      studio.toast(txt.length + (data.text?.length || 0) > MAX_CHARS ? 'Attached (trimmed to fit)' : 'Attached ✓')
    }
    reader.readAsText(file)
  }

  return (
    <CardShell id={id} type="context" icon="📝" title="Notes">
      <textarea
        className="nodrag"
        rows={4}
        value={data.text || ''}
        placeholder={
          'Extra context — brand voice, audience, colors you love, links, pasted copy…\nNotes win over everything else.'
        }
        onChange={(e) => studio.patchNodeData(id, { text: e.target.value })}
      />
      <label className="attach nodrag" title="Attach a .txt or .md file as context">
        ＋ attach .txt / .md
        <input type="file" accept=".txt,.md,.markdown,text/plain" hidden onChange={onFile} />
      </label>
      <Handle
        type="source"
        position={Position.Right}
        id="idea"
        style={{ background: PORT_COLORS.context }}
        title="notes → engines (red pencil)"
      />
    </CardShell>
  )
}
