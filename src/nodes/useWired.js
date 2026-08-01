import { useNodeConnections, useNodesData } from '@xyflow/react'

// Live view of what's plugged into an engine, split by node type
// (the context node shares the `idea` port — filtered here, not at the port).
export function useWired() {
  const conns = useNodeConnections({ handleType: 'target' })
  const sources = useNodesData(conns.map((c) => c.source))
  const nodes = (sources || []).filter(Boolean)
  return {
    topics: nodes.filter((n) => n.type === 'topic'),
    ideas: nodes.filter((n) => n.type === 'idea'),
    context: nodes.find((n) => n.type === 'context') || null,
  }
}
