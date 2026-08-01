import { useStudio } from '../StudioContext'

// Shared card chrome: handwritten header, optional tag, a ✕ to remove.
export default function CardShell({ id, type, icon, title, tag, children, removable = true }) {
  const studio = useStudio()
  return (
    <div className={`card card-${type}`}>
      <div className="card-head">
        <span className="card-icon">{icon}</span>
        <span className="card-title">{title}</span>
        {tag ? <span className="card-tag">{tag}</span> : null}
        {removable ? (
          <button
            className="card-x nodrag"
            title="Remove node"
            onClick={() => studio.removeNode(id)}
          >
            ×
          </button>
        ) : null}
      </div>
      {children}
    </div>
  )
}
