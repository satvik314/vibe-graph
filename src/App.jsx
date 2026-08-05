import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  ReactFlow,
  Background,
  BackgroundVariant,
  MiniMap,
  Controls,
  applyNodeChanges,
  applyEdgeChanges,
  addEdge,
} from '@xyflow/react'
import '@xyflow/react/dist/style.css'

import { nodeTypes } from './nodes'
import Sidebar from './Sidebar'
import { StudioContext } from './StudioContext'
import { callGemini, parseIdeas } from './api'
import { boldParts } from './rich'
import { mapLimit, uid, autoLabel } from './util'
import {
  IDEA_SYSTEM,
  PROMPT_SYSTEM,
  buildIdeaUser,
  buildPromptUser,
  useCaseById,
  resolveTool,
  TAKE_TWISTS,
  starterGraph,
  mkEdge,
  penClassFor,
  TIDY_COLUMNS,
  TIDY_X,
  FALLBACK_HEIGHTS,
} from './presets'

const LS = {
  canvas: 'vibegraph.canvas.v1',
  key: 'vibegraph.gemini.key',
  model: 'vibegraph.model',
  starred: 'vibegraph.starred',
  theme: 'vibegraph.theme',
}

const DEFAULT_MODEL = 'gemini-3.6-flash'

function loadGraph() {
  try {
    const raw = localStorage.getItem(LS.canvas)
    if (!raw) return starterGraph()
    const { nodes, edges } = JSON.parse(raw)
    if (!Array.isArray(nodes) || !nodes.length || !Array.isArray(edges)) return starterGraph()
    const typeById = new Map(nodes.map((n) => [n.id, n.type]))
    return {
      nodes: nodes.map((n) => {
        if (n.type === 'ideaEngine' || n.type === 'promptGen')
          return { ...n, data: { ...n.data, status: 'idle', progress: null } }
        if (n.type === 'prompt' && n.data?.status === 'loading')
          return { ...n, data: { ...n.data, status: 'error', error: 'Interrupted by a reload — hit ↻.' } }
        return n
      }),
      // re-derive the pen class (also migrates canvases saved with inline colors)
      edges: edges.map(({ style, ...e }) => ({
        ...e,
        className: penClassFor(typeById.get(e.source)),
        animated: false,
      })),
    }
  } catch {
    return starterGraph()
  }
}

const loadStarred = () => {
  try {
    const arr = JSON.parse(localStorage.getItem(LS.starred) || '[]')
    return Array.isArray(arr) ? arr : []
  } catch {
    return []
  }
}

const NEW_NODE_DATA = {
  topic: () => ({ text: '', kind: 'portfolio' }),
  context: () => ({ text: '' }),
  idea: () => ({ title: '', description: '', spawned: false }),
  ideaEngine: () => ({ count: 4, target: 'auto', direction: '', status: 'idle', error: '' }),
  promptGen: () => ({
    takes: 1,
    target: 'auto',
    instructions: '',
    status: 'idle',
    progress: null,
    error: '',
  }),
}

export default function App() {
  const [{ nodes: n0, edges: e0 }] = useState(loadGraph)
  const [nodes, setNodes] = useState(n0)
  const [edges, setEdges] = useState(e0)
  const [apiKey, setApiKeyState] = useState(() => localStorage.getItem(LS.key) || '')
  const [model, setModelState] = useState(() => {
    const m = localStorage.getItem(LS.model)
    // migrate away from model ids stored by the pre-Gemini version
    return m && !m.startsWith('claude') ? m : DEFAULT_MODEL
  })
  const [starred, setStarred] = useState(loadStarred)
  const [preview, setPreview] = useState(null) // {title, text}
  const [toastMsg, setToastMsg] = useState('')
  const [theme, setTheme] = useState(() => {
    const saved = localStorage.getItem(LS.theme)
    if (saved === 'dark' || saved === 'light') return saved
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
  })

  // Refs assigned during render so callbacks never see stale state.
  const nodesRef = useRef(nodes)
  const edgesRef = useRef(edges)
  const apiKeyRef = useRef(apiKey)
  const modelRef = useRef(model)
  nodesRef.current = nodes
  edgesRef.current = edges
  apiKeyRef.current = apiKey
  modelRef.current = model

  const rfRef = useRef(null)
  const toastTimer = useRef(null)
  const addCount = useRef(0)

  // ── persistence ────────────────────────────────────────────────────────────
  useEffect(() => {
    const t = setTimeout(() => {
      try {
        localStorage.setItem(LS.canvas, JSON.stringify({ nodes, edges }))
      } catch {}
    }, 400)
    return () => clearTimeout(t)
  }, [nodes, edges])

  useEffect(() => {
    try {
      localStorage.setItem(LS.starred, JSON.stringify(starred))
    } catch {}
  }, [starred])

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    localStorage.setItem(LS.theme, theme)
  }, [theme])
  const toggleTheme = useCallback(() => setTheme((t) => (t === 'dark' ? 'light' : 'dark')), [])

  // ── tiny UI helpers ────────────────────────────────────────────────────────
  const toast = useCallback((msg) => {
    setToastMsg(msg)
    clearTimeout(toastTimer.current)
    toastTimer.current = setTimeout(() => setToastMsg(''), 1800)
  }, [])

  const copyText = useCallback(
    async (text) => {
      try {
        await navigator.clipboard.writeText(text || '')
        toast('Copied ✓')
      } catch {
        const ta = document.createElement('textarea')
        ta.value = text || ''
        document.body.appendChild(ta)
        ta.select()
        document.execCommand('copy')
        ta.remove()
        toast('Copied ✓')
      }
    },
    [toast]
  )

  const setApiKey = useCallback((v) => {
    setApiKeyState(v)
    localStorage.setItem(LS.key, v)
  }, [])
  const setModel = useCallback((v) => {
    setModelState(v)
    localStorage.setItem(LS.model, v)
  }, [])

  // ── graph plumbing ─────────────────────────────────────────────────────────
  const onNodesChange = useCallback((chs) => setNodes((ns) => applyNodeChanges(chs, ns)), [])
  const onEdgesChange = useCallback((chs) => setEdges((es) => applyEdgeChanges(chs, es)), [])

  const patchNodeData = useCallback((id, patch) => {
    setNodes((ns) => ns.map((n) => (n.id === id ? { ...n, data: { ...n.data, ...patch } } : n)))
  }, [])

  const removeNode = useCallback((id) => {
    setNodes((ns) => ns.filter((n) => n.id !== id))
    setEdges((es) => es.filter((e) => e.source !== id && e.target !== id))
  }, [])

  const isValidConnection = useCallback((c) => {
    if (!c.sourceHandle || c.sourceHandle !== c.targetHandle) return false
    if (c.source === c.target) return false
    const src = nodesRef.current.find((n) => n.id === c.source)
    const tgt = nodesRef.current.find((n) => n.id === c.target)
    if (!src || !tgt) return false
    if (src.type === 'context') {
      // one Notes card per engine
      const already = edgesRef.current.some(
        (e) =>
          e.target === c.target &&
          e.targetHandle === 'idea' &&
          e.source !== c.source &&
          nodesRef.current.find((n) => n.id === e.source)?.type === 'context'
      )
      if (already) return false
    }
    return true
  }, [])

  const onConnect = useCallback((params) => {
    const src = nodesRef.current.find((n) => n.id === params.source)
    setEdges((es) =>
      addEdge(
        {
          ...params,
          id: `e-${params.source}-${params.target}-${params.sourceHandle}`,
          className: penClassFor(src?.type),
        },
        es
      )
    )
  }, [])

  // ── adding nodes (palette click + drag-drop), with convenience wiring ──────
  const connectIfFree = useCallback((node) => {
    const ns = nodesRef.current
    const es = edgesRef.current
    const firstOf = (t) => ns.find((n) => n.type === t)
    const engineHasContext = (engId) =>
      es.some(
        (e) =>
          e.target === engId &&
          e.targetHandle === 'idea' &&
          ns.find((n) => n.id === e.source)?.type === 'context'
      )
    const want = []
    if (node.type === 'topic') {
      ;['ideaEngine', 'promptGen'].forEach((t) => {
        const g = firstOf(t)
        if (g) want.push(mkEdge(node.id, g.id, 'topic', 'topic'))
      })
    } else if (node.type === 'idea') {
      const g = firstOf('promptGen')
      if (g) want.push(mkEdge(node.id, g.id, 'idea', 'idea'))
    } else if (node.type === 'context') {
      ;['ideaEngine', 'promptGen'].forEach((t) => {
        const g = firstOf(t)
        if (g && !engineHasContext(g.id)) want.push(mkEdge(node.id, g.id, 'idea', 'context'))
      })
    } else if (node.type === 'ideaEngine' || node.type === 'promptGen') {
      const t = firstOf('topic')
      if (t) want.push(mkEdge(t.id, node.id, 'topic', 'topic'))
      const c = firstOf('context')
      if (c) want.push(mkEdge(c.id, node.id, 'idea', 'context'))
      if (node.type === 'promptGen' && !firstOf('promptGen')) {
        ns.filter((n) => n.type === 'idea').forEach((i) =>
          want.push(mkEdge(i.id, node.id, 'idea', 'idea'))
        )
      }
    }
    if (want.length)
      setEdges((es2) => {
        const have = new Set(es2.map((e) => e.id))
        return [...es2, ...want.filter((w) => !have.has(w.id))]
      })
  }, [])

  const addNode = useCallback(
    (type, pos) => {
      const k = addCount.current++
      let position = pos
      if (!position) {
        const rf = rfRef.current
        position = rf
          ? rf.screenToFlowPosition({
              x: window.innerWidth / 2 + (k % 5) * 26,
              y: window.innerHeight / 2 - 80 + (k % 5) * 26,
            })
          : { x: 200 + k * 26, y: 160 + k * 26 }
      }
      const node = { id: uid(type), type, position, data: NEW_NODE_DATA[type]() }
      setNodes((ns) => [...ns, node])
      connectIfFree(node)
    },
    [connectIfFree]
  )

  const onDragOver = useCallback((e) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'move'
  }, [])

  const onDrop = useCallback(
    (e) => {
      e.preventDefault()
      const type = e.dataTransfer.getData('application/vibegraph')
      if (!type || !NEW_NODE_DATA[type]) return
      const pos = rfRef.current?.screenToFlowPosition({ x: e.clientX, y: e.clientY })
      addNode(type, pos)
    },
    [addNode]
  )

  // ── collecting inputs: the engine holds no references, it walks edges ──────
  const collectFor = useCallback((engineId) => {
    const ns = nodesRef.current
    const es = edgesRef.current
    const byId = new Map(ns.map((n) => [n.id, n]))
    const incoming = es.filter((e) => e.target === engineId)
    const srcs = (handle) =>
      incoming
        .filter((e) => e.targetHandle === handle)
        .map((e) => byId.get(e.source))
        .filter(Boolean)
    const topicNodes = srcs('topic')
      .filter((n) => n.type === 'topic')
      .sort((a, b) => a.position.y - b.position.y) // canvas Y = priority
    const topics = topicNodes.map((n) => (n.data.text || '').trim()).filter(Boolean)
    const useCase = useCaseById(topicNodes[0]?.data?.kind)
    const fuel = srcs('idea')
    const ideas = fuel
      .filter(
        (n) =>
          n.type === 'idea' && ((n.data.title || '').trim() || (n.data.description || '').trim())
      )
      .sort((a, b) => a.position.y - b.position.y)
      .map((n) => ({
        id: n.id,
        title: (n.data.title || '').trim(),
        description: (n.data.description || '').trim(),
      }))
    const contextNode = fuel
      .filter((n) => n.type === 'context' && (n.data.text || '').trim())
      .sort((a, b) => a.position.y - b.position.y)[0]
    return { topics, useCase, ideas, context: contextNode ? contextNode.data.text.trim() : '' }
  }, [])

  // ── Idea Engine: one call → N idea cards, auto-wired onward ────────────────
  const runIdeaEngine = useCallback(
    async (engineId) => {
      const engine = nodesRef.current.find((n) => n.id === engineId)
      if (!engine || engine.data.status === 'running') return
      const { topics, useCase, ideas: seeds, context } = collectFor(engineId)
      if (!apiKeyRef.current)
        return patchNodeData(engineId, { error: 'Add your Gemini API key in the sidebar.' })
      if (!topics.length)
        return patchNodeData(engineId, { error: 'Wire a 🎯 Topic and give it some text.' })

      const count = engine.data.count || 4
      const tool = resolveTool(engine.data.target, useCase)
      patchNodeData(engineId, { status: 'running', error: '' })
      try {
        const text = await callGemini({
          apiKey: apiKeyRef.current,
          model: modelRef.current,
          system: IDEA_SYSTEM,
          user: buildIdeaUser({
            topics,
            useCase,
            count,
            tool,
            direction: (engine.data.direction || '').trim(),
            seeds,
            context,
          }),
          maxTokens: 4096,
          temperature: 1,
        })
        const ideas = parseIdeas(text, count)

        // Derive ids/positions synchronously, outside setState.
        const prefix = `idea-${engineId}-i`
        const ideaIds = ideas.map((_, i) => `${prefix}${i}`)
        const spacing = 190
        const startY = engine.position.y + 20 - ((ideas.length - 1) * spacing) / 2
        const positions = ideas.map((_, i) => ({
          x: engine.position.x + 345,
          y: startY + i * spacing,
        }))
        const surplus = nodesRef.current
          .filter((n) => n.id.startsWith(prefix))
          .filter((n) => Number(n.id.slice(prefix.length)) >= ideas.length)
          .map((n) => n.id)
        const surplusSet = new Set(surplus)
        const promptGen = nodesRef.current.find((n) => n.type === 'promptGen')

        setNodes((ns) => {
          const existing = new Set(ns.map((n) => n.id))
          let out = ns
            .filter((n) => !surplusSet.has(n.id))
            .map((n) => {
              const idx = ideaIds.indexOf(n.id)
              if (idx === -1) return n
              return {
                ...n,
                data: {
                  ...n.data,
                  title: ideas[idx].title,
                  description: ideas[idx].description,
                  spawned: true,
                },
              }
            })
          ideas.forEach((idea, i) => {
            if (!existing.has(ideaIds[i]))
              out = [
                ...out,
                {
                  id: ideaIds[i],
                  type: 'idea',
                  position: positions[i],
                  data: { title: idea.title, description: idea.description, spawned: true },
                },
              ]
          })
          return out
        })
        setEdges((es) => {
          let out = es.filter((e) => !surplusSet.has(e.source) && !surplusSet.has(e.target))
          const want = []
          ideaIds.forEach((iid) => {
            want.push(mkEdge(engineId, iid, 'result', 'ideaEngine'))
            if (promptGen) want.push(mkEdge(iid, promptGen.id, 'idea', 'idea'))
          })
          const have = new Set(out.map((e) => e.id))
          return [...out, ...want.filter((w) => !have.has(w.id))]
        })
        patchNodeData(engineId, { status: 'idle' })
      } catch (err) {
        patchNodeData(engineId, { status: 'idle', error: err.message })
      }
    },
    [collectFor, patchNodeData]
  )

  // ── Prompt Generator: jobs = ideas × takes (or topic alone) ────────────────
  const runPromptGen = useCallback(
    async (engineId) => {
      const engine = nodesRef.current.find((n) => n.id === engineId)
      if (!engine || engine.data.status === 'running') return
      const { topics, useCase, ideas, context } = collectFor(engineId)
      if (!apiKeyRef.current)
        return patchNodeData(engineId, { error: 'Add your Gemini API key in the sidebar.' })
      if (!topics.length)
        return patchNodeData(engineId, { error: 'Wire a 🎯 Topic and give it some text.' })

      const takes = engine.data.takes || 1
      const tool = resolveTool(engine.data.target, useCase)
      const instructions = (engine.data.instructions || '').trim()
      const families = ideas.length ? ideas : [{ id: 'direct', title: '', description: '' }]
      const jobs = []
      families.forEach((idea) => {
        for (let t = 1; t <= takes; t++) jobs.push({ idea, take: t })
      })

      const resultIdOf = (job) => `res-${engineId}-${job.idea.id}-t${job.take}`
      const spacing = 390
      const startY = engine.position.y + 20 - ((jobs.length - 1) * spacing) / 2
      const baseData = (job) => ({
        engineId,
        ideaId: job.idea.id,
        ideaTitle: job.idea.title,
        ideaDescription: job.idea.description,
        take: job.take,
        takeTag: (TAKE_TWISTS[job.take] || TAKE_TWISTS[1]).tag,
        target: tool.id, // the resolved tool, so redo stays faithful even on Auto
        status: 'loading',
        error: '',
        text: '',
      })

      setNodes((ns) => {
        const existing = new Set(ns.map((n) => n.id))
        let out = ns.map((n) => {
          const job = jobs.find((j) => resultIdOf(j) === n.id)
          return job ? { ...n, data: baseData(job) } : n
        })
        jobs.forEach((job, i) => {
          const rid = resultIdOf(job)
          if (!existing.has(rid))
            out = [
              ...out,
              {
                id: rid,
                type: 'prompt',
                position: { x: engine.position.x + 360, y: startY + i * spacing },
                data: baseData(job),
              },
            ]
        })
        return out
      })
      setEdges((es) => {
        const wantIds = new Set(jobs.map((j) => `e-${engineId}-${resultIdOf(j)}-result`))
        const out = es.map((e) => (wantIds.has(e.id) ? { ...e, animated: true } : e))
        const have = new Set(out.map((e) => e.id))
        jobs.forEach((j) => {
          const w = mkEdge(engineId, resultIdOf(j), 'result', 'promptGen', { animated: true })
          if (!have.has(w.id)) out.push(w)
        })
        return out
      })
      patchNodeData(engineId, { status: 'running', error: '', progress: { done: 0, total: jobs.length } })

      let done = 0
      await mapLimit(jobs, 2, async (job) => {
        const rid = resultIdOf(job)
        try {
          const text = await callGemini({
            apiKey: apiKeyRef.current,
            model: modelRef.current,
            system: PROMPT_SYSTEM,
            user: buildPromptUser({
              topics,
              useCase,
              idea: job.idea.id === 'direct' ? null : job.idea,
              take: job.take,
              tool,
              instructions,
              context,
            }),
            maxTokens: 2048,
            temperature: 0.9,
          })
          patchNodeData(rid, { status: 'done', text })
        } catch (err) {
          patchNodeData(rid, { status: 'error', error: err.message })
        }
        done++
        patchNodeData(engineId, { progress: { done, total: jobs.length } })
        setEdges((es) =>
          es.map((e) => (e.id === `e-${engineId}-${rid}-result` ? { ...e, animated: false } : e))
        )
      })
      patchNodeData(engineId, { status: 'idle', progress: null })
    },
    [collectFor, patchNodeData]
  )

  // ── redo one card: current inputs, same idea + take ────────────────────────
  const redoPrompt = useCallback(
    async (resultId) => {
      const node = nodesRef.current.find((n) => n.id === resultId)
      if (!node || node.data.status === 'loading') return
      const engine = nodesRef.current.find((n) => n.id === node.data.engineId)
      if (!engine) return toast('The Prompt Generator that wrote this card is gone — add one and re-run.')
      const { topics, useCase, context } = collectFor(engine.id)
      if (!topics.length) return toast('Wire a 🎯 Topic with text into the Prompt Generator first.')

      const liveIdea = nodesRef.current.find((n) => n.id === node.data.ideaId)
      const idea =
        node.data.ideaId === 'direct'
          ? null
          : liveIdea
            ? {
                title: (liveIdea.data.title || '').trim(),
                description: (liveIdea.data.description || '').trim(),
              }
            : { title: node.data.ideaTitle, description: node.data.ideaDescription }

      const edgeId = `e-${engine.id}-${resultId}-result`
      patchNodeData(resultId, { status: 'loading', error: '' })
      setEdges((es) => es.map((e) => (e.id === edgeId ? { ...e, animated: true } : e)))
      try {
        const text = await callGemini({
          apiKey: apiKeyRef.current,
          model: modelRef.current,
          system: PROMPT_SYSTEM,
          user: buildPromptUser({
            topics,
            useCase,
            idea,
            take: node.data.take,
            tool: resolveTool(node.data.target, useCase),
            instructions: (engine.data.instructions || '').trim(),
            context,
          }),
          maxTokens: 2048,
          temperature: 0.9,
        })
        patchNodeData(resultId, { status: 'done', text })
      } catch (err) {
        patchNodeData(resultId, { status: 'error', error: err.message })
      }
      setEdges((es) => es.map((e) => (e.id === edgeId ? { ...e, animated: false } : e)))
    },
    [collectFor, patchNodeData, toast]
  )

  // ── starring: identified by prompt text, persisted ─────────────────────────
  const isStarred = useCallback((text) => starred.some((s) => s.text === text), [starred])
  const toggleStar = useCallback(
    (data) => {
      const text = data.text || ''
      if (!text) return
      setStarred((st) => {
        const hit = st.find((s) => s.text === text)
        if (hit) return st.filter((s) => s.text !== text)
        return [
          {
            id: uid('star'),
            text,
            label: data.ideaTitle || autoLabel(text),
            target: data.target,
            ts: Date.now(),
          },
          ...st,
        ]
      })
    },
    []
  )
  const unstar = useCallback((id) => setStarred((st) => st.filter((s) => s.id !== id)), [])

  // ── preview overlay ────────────────────────────────────────────────────────
  const openPreview = useCallback((id) => {
    const n = nodesRef.current.find((x) => x.id === id)
    if (n) setPreview({ title: n.data.ideaTitle || 'Prompt', text: n.data.text || '' })
  }, [])
  const openPreviewText = useCallback((text, title) => setPreview({ title: title || 'Prompt', text }), [])
  useEffect(() => {
    if (!preview) return
    const onKey = (e) => e.key === 'Escape' && setPreview(null)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [preview])

  // ── tidy up: typed columns, measured heights, preserved Y-order ────────────
  const tidyUp = useCallback(() => {
    const ns = nodesRef.current
    const cols = TIDY_COLUMNS.map(() => [])
    ns.forEach((n) => {
      const c = TIDY_COLUMNS.findIndex((col) => col.includes(n.type))
      if (c >= 0) cols[c].push(n)
    })
    cols.forEach((arr, ci) =>
      arr.sort((a, b) => {
        if (ci === TIDY_COLUMNS.length - 1) {
          const ea = a.data?.engineId || ''
          const eb = b.data?.engineId || ''
          if (ea !== eb) return ea < eb ? -1 : 1 // group prompts under their engine
        }
        return a.position.y - b.position.y
      })
    )
    const pos = new Map()
    cols.forEach((arr, ci) => {
      let y = 60
      arr.forEach((n) => {
        pos.set(n.id, { x: TIDY_X[ci], y })
        y += (n.measured?.height ?? FALLBACK_HEIGHTS[n.type] ?? 220) + 28
      })
    })
    setNodes((ns2) => (ns2.map((n) => (pos.has(n.id) ? { ...n, position: pos.get(n.id) } : n))))
    setTimeout(() => rfRef.current?.fitView({ padding: 0.12, duration: 500 }), 60)
  }, [])

  const reset = useCallback(() => {
    if (!window.confirm('Tear out this page and start a fresh one? (Starred prompts are kept.)')) return
    const s = starterGraph()
    setNodes(s.nodes)
    setEdges(s.edges)
    localStorage.removeItem(LS.canvas)
    setTimeout(() => rfRef.current?.fitView({ padding: 0.15, duration: 400 }), 60)
  }, [])

  // ── context value for dumb node components ─────────────────────────────────
  const studio = useMemo(
    () => ({
      apiKey,
      setApiKey,
      model,
      setModel,
      starred,
      isStarred,
      toggleStar,
      unstar,
      patchNodeData,
      removeNode,
      addNode,
      runIdeaEngine,
      runPromptGen,
      redoPrompt,
      copyText,
      openPreview,
      openPreviewText,
      toast,
    }),
    [
      apiKey,
      setApiKey,
      model,
      setModel,
      starred,
      isStarred,
      toggleStar,
      unstar,
      patchNodeData,
      removeNode,
      addNode,
      runIdeaEngine,
      runPromptGen,
      redoPrompt,
      copyText,
      openPreview,
      openPreviewText,
      toast,
    ]
  )

  const MINI_COLORS = {
    light: {
      topic: '#fde68a',
      context: '#fecdd3',
      idea: '#ddd6fe',
      ideaEngine: '#d9c8a7',
      promptGen: '#d9c8a7',
      prompt: '#ffffff',
    },
    dark: {
      topic: '#6f5e28',
      context: '#77464f',
      idea: '#594d85',
      ideaEngine: '#806a42',
      promptGen: '#806a42',
      prompt: '#4a4130',
    },
  }
  const miniColor = (n) => MINI_COLORS[theme][n.type] || (theme === 'dark' ? '#3a3222' : '#eee')

  return (
    <StudioContext.Provider value={studio}>
      <div className="app">
        <header className="topbar">
          <div className="brand">
            <span className="brand-emoji">📓</span>
            <div>
              <h1>Vibe Graph</h1>
              <p>topic → ideas → build-ready prompts</p>
            </div>
          </div>
          <div className="topbar-actions">
            <button
              onClick={toggleTheme}
              title={theme === 'dark' ? 'Back to daylight paper' : 'Midnight notebook'}
            >
              {theme === 'dark' ? '☀ lights on' : '☾ lights off'}
            </button>
            <button onClick={tidyUp} title="Re-lay the notebook into tidy columns">
              ⇤ tidy up
            </button>
            <button onClick={reset} title="Fresh page (starred prompts are kept)">
              ↺ new page
            </button>
          </div>
        </header>

        <div className="main">
          <Sidebar />
          <div className="canvas">
            <ReactFlow
              nodes={nodes}
              edges={edges}
              nodeTypes={nodeTypes}
              onNodesChange={onNodesChange}
              onEdgesChange={onEdgesChange}
              onConnect={onConnect}
              isValidConnection={isValidConnection}
              onInit={(inst) => (rfRef.current = inst)}
              onDrop={onDrop}
              onDragOver={onDragOver}
              colorMode="light"
              fitView
              fitViewOptions={{ padding: 0.15 }}
              minZoom={0.15}
              deleteKeyCode={['Backspace', 'Delete']}
            >
              <Background
                variant={BackgroundVariant.Lines}
                gap={26}
                color={theme === 'dark' ? '#2b2418' : '#ece1c9'}
              />
              <MiniMap
                nodeColor={miniColor}
                maskColor={theme === 'dark' ? 'rgba(23, 19, 14, 0.8)' : 'rgba(247, 240, 225, 0.78)'}
                pannable
                zoomable
              />
              <Controls showInteractive={false} />
            </ReactFlow>
          </div>
        </div>

        <footer className="hint">
          wire 🎯 topic → 🧠 idea engine, hit run · 💡 ideas flow into ✨ prompt generator → 📜
          copy-paste prompts · drag nodes in from the sidebar · backspace deletes
        </footer>

        {preview ? (
          <div className="overlay" onClick={() => setPreview(null)}>
            <div className="overlay-card" onClick={(e) => e.stopPropagation()}>
              <div className="overlay-head">
                <span className="card-icon">📜</span>
                <span className="card-title">{preview.title}</span>
                <button className="mini" onClick={() => copyText(preview.text)}>
                  ⧉ copy
                </button>
                <button className="card-x" onClick={() => setPreview(null)}>
                  ×
                </button>
              </div>
              <pre className="overlay-text">{boldParts(preview.text)}</pre>
            </div>
          </div>
        ) : null}

        {toastMsg ? <div className="toast">{toastMsg}</div> : null}
      </div>
    </StudioContext.Provider>
  )
}
