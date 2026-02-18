'use client'

import { useCallback, useMemo, useState, useEffect } from 'react'
import {
  ReactFlow, Background, Controls, MiniMap,
  useNodesState, useEdgesState, addEdge,
  BackgroundVariant, MarkerType, Node, Edge,
} from '@xyflow/react'
import '@xyflow/react/dist/style.css'
import dagre from 'dagre'
import { GraphData, GraphNode } from '@/lib/types'
import ArchNode from './ArchNode'
import DetailPanel from './DetailPanel'

const nodeTypes = { arch: ArchNode }

function layoutGraph(nodes: Node[], edges: Edge[]): { nodes: Node[]; edges: Edge[] } {
  const g = new dagre.graphlib.Graph()
  g.setDefaultEdgeLabel(() => ({}))
  g.setGraph({ rankdir: 'TB', nodesep: 60, ranksep: 80 })

  nodes.forEach(n => g.setNode(n.id, { width: 220, height: 100 }))
  edges.forEach(e => g.setEdge(e.source, e.target))

  dagre.layout(g)

  return {
    nodes: nodes.map(n => {
      const pos = g.node(n.id)
      return { ...n, position: { x: pos.x - 110, y: pos.y - 50 } }
    }),
    edges,
  }
}

const TYPE_COLORS: Record<string, string> = {
  entry: '#39D353', module: '#58A6FF', service: '#F0883E',
  config: '#7D8590', util: '#BC8CFF', ui: '#FF7EB6',
}

export default function GraphView({
  graphData, log, loading, repoUrl, error, onReset, onExplore,
}: {
  graphData: GraphData | null
  log: string[]
  loading: boolean
  repoUrl: string
  error: string
  onReset: () => void
  onExplore: (url: string) => void
}) {
  const [nodes, setNodes, onNodesChange] = useNodesState([])
  const [edges, setEdges, onEdgesChange] = useEdgesState([])
  const [selectedNode, setSelectedNode] = useState<GraphNode | null>(null)
  const [newUrl, setNewUrl] = useState('')
  const [inputFocused, setInputFocused] = useState(false)

  const handleNodeClick = useCallback((node: GraphNode) => {
    setSelectedNode(prev => prev?.id === node.id ? null : node)
  }, [])

  useEffect(() => {
    if (!graphData) return

    const rawNodes: Node[] = graphData.nodes.map(n => ({
      id: n.id,
      type: 'arch',
      position: { x: 0, y: 0 },
      data: { ...n, onClick: handleNodeClick },
    }))

    const rawEdges: Edge[] = graphData.edges.map((e, i) => ({
      id: `e-${i}`,
      source: e.source,
      target: e.target,
      label: e.label,
      type: 'smoothstep',
      animated: false,
      style: { stroke: '#2D3F55', strokeWidth: 1.5 },
      labelStyle: { fill: '#7D8590', fontSize: 10, fontFamily: 'IBM Plex Mono' },
      labelBgStyle: { fill: '#0D1117', fillOpacity: 0.9 },
      markerEnd: {
        type: MarkerType.ArrowClosed,
        color: '#2D3F55',
        width: 16,
        height: 16,
      },
    }))

    const { nodes: laidOut, edges: laidOutEdges } = layoutGraph(rawNodes, rawEdges)
    setNodes(laidOut)
    setEdges(laidOutEdges)
    setSelectedNode(null)
  }, [graphData, handleNodeClick])

  const repoName = repoUrl.replace('https://github.com/', '').replace(/\/$/, '')

  return (
    <div style={{ height: '100vh', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      {/* Top bar */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: 12,
        padding: '10px 16px',
        background: 'var(--surface)',
        borderBottom: '1px solid var(--border)',
        flexShrink: 0, zIndex: 20,
      }}>
        <button
          onClick={onReset}
          style={{
            background: 'transparent', border: '1px solid var(--border)',
            color: 'var(--text-dim)', padding: '6px 12px', borderRadius: 6,
            fontFamily: 'IBM Plex Mono, monospace', fontSize: 11, cursor: 'pointer',
            letterSpacing: '0.05em',
          }}
        >
          ← back
        </button>

        <div style={{
          display: 'flex', alignItems: 'center', gap: 8,
          background: 'rgba(57,211,83,0.06)', border: '1px solid rgba(57,211,83,0.15)',
          borderRadius: 6, padding: '6px 12px',
          fontSize: 12, fontFamily: 'IBM Plex Mono', color: 'var(--text)',
        }}>
          <span style={{ color: 'var(--text-dim)' }}>github.com/</span>
          <span style={{ color: 'var(--accent)' }}>{repoName}</span>
        </div>

        {graphData && (
          <div style={{ display: 'flex', gap: 6, marginLeft: 8 }}>
            {graphData.techStack.slice(0, 5).map(tech => (
              <span key={tech} style={{
                fontSize: 10, padding: '3px 8px',
                background: 'rgba(255,255,255,0.04)', border: '1px solid var(--border)',
                borderRadius: 4, color: 'var(--text-dim)', fontFamily: 'IBM Plex Mono',
              }}>
                {tech}
              </span>
            ))}
          </div>
        )}

        {/* Inline explore form */}
        <form
          onSubmit={e => { e.preventDefault(); if (newUrl.trim()) { setNewUrl(''); onExplore(newUrl.trim()) } }}
          style={{ marginLeft: 'auto', display: 'flex', gap: 8 }}
        >
          <input
            value={newUrl}
            onChange={e => setNewUrl(e.target.value)}
            onFocus={() => setInputFocused(true)}
            onBlur={() => setInputFocused(false)}
            placeholder="Try another repo..."
            style={{
              background: 'var(--bg)', border: `1px solid ${inputFocused ? 'var(--accent)' : 'var(--border)'}`,
              borderRadius: 6, padding: '6px 12px', color: 'var(--text)',
              fontFamily: 'IBM Plex Mono', fontSize: 12, outline: 'none', width: 220,
              transition: 'border-color 0.2s',
            }}
          />
          <button
            type="submit"
            disabled={!newUrl.trim()}
            style={{
              background: newUrl.trim() ? 'var(--accent)' : 'var(--border)',
              color: newUrl.trim() ? '#000' : 'var(--text-dim)',
              border: 'none', borderRadius: 6, padding: '6px 14px',
              fontFamily: 'IBM Plex Mono', fontSize: 12, cursor: 'pointer', fontWeight: 600,
            }}
          >
            Go
          </button>
        </form>
      </div>

      {/* Main area */}
      <div style={{ flex: 1, position: 'relative', overflow: 'hidden' }}>
        {/* Loading / log overlay */}
        {loading && (
          <div style={{
            position: 'absolute', inset: 0, zIndex: 15,
            display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
            background: 'rgba(8,12,16,0.92)', backdropFilter: 'blur(4px)',
          }}>
            <div style={{ width: 440, textAlign: 'left' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 32 }}>
                <div style={{
                  width: 10, height: 10, borderRadius: '50%',
                  background: 'var(--accent)',
                  boxShadow: '0 0 12px var(--accent)',
                  animation: 'pulse-glow 1.5s ease infinite',
                }} />
                <span style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700, fontSize: 18, color: 'var(--text)' }}>
                  Analyzing {repoName}
                </span>
              </div>

              <div style={{
                background: 'var(--surface)', border: '1px solid var(--border)',
                borderRadius: 10, padding: 16, fontFamily: 'IBM Plex Mono', fontSize: 12,
                maxHeight: 280, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 6,
              }}>
                {log.map((line, i) => (
                  <div
                    key={i}
                    className="animate-fade-in"
                    style={{
                      color: i === log.length - 1 ? 'var(--text)' : 'var(--text-dim)',
                      animationDelay: '0ms',
                    }}
                  >
                    {line}
                  </div>
                ))}
                {log.length === 0 && <span style={{ color: 'var(--text-dim)' }}>Initializing...</span>}
              </div>
            </div>
          </div>
        )}

        {/* Error state */}
        {error && !loading && (
          <div style={{
            position: 'absolute', inset: 0, zIndex: 15,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <div style={{
              background: 'var(--surface)', border: '1px solid rgba(240,136,62,0.4)',
              borderRadius: 12, padding: 32, maxWidth: 400, textAlign: 'center',
            }}>
              <div style={{ fontSize: 32, marginBottom: 16 }}>⚠</div>
              <h3 style={{ fontFamily: 'Syne, sans-serif', color: '#F0883E', marginBottom: 12 }}>Analysis Failed</h3>
              <p style={{ color: 'var(--text-dim)', fontSize: 13, fontFamily: 'IBM Plex Mono', lineHeight: 1.6, marginBottom: 20 }}>
                {error}
              </p>
              <button onClick={onReset} style={{
                background: 'var(--accent)', color: '#000', border: 'none',
                padding: '10px 24px', borderRadius: 8, fontFamily: 'IBM Plex Mono',
                fontWeight: 600, cursor: 'pointer',
              }}>
                Try Again
              </button>
            </div>
          </div>
        )}

        {/* Graph */}
        {graphData && (
          <>
            {/* Summary bar */}
            <div style={{
              position: 'absolute', left: 16, top: 16, zIndex: 10,
              background: 'var(--surface)', border: '1px solid var(--border)',
              borderRadius: 10, padding: '12px 16px', maxWidth: 340,
            }}>
              <h2 style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700, fontSize: 16, margin: '0 0 6px', color: 'var(--text)' }}>
                {graphData.title}
              </h2>
              <p style={{ margin: 0, fontSize: 11, color: 'var(--text-dim)', fontFamily: 'IBM Plex Mono', lineHeight: 1.5 }}>
                {graphData.summary}
              </p>
              <div style={{ marginTop: 10, display: 'flex', gap: 12, fontSize: 10, color: 'var(--text-dim)', fontFamily: 'IBM Plex Mono' }}>
                <span><span style={{ color: 'var(--accent)' }}>{graphData.nodes.length}</span> components</span>
                <span><span style={{ color: 'var(--accent)' }}>{graphData.edges.length}</span> connections</span>
              </div>
            </div>

            {/* Legend */}
            <div style={{
              position: 'absolute', left: 16, bottom: 16, zIndex: 10,
              background: 'var(--surface)', border: '1px solid var(--border)',
              borderRadius: 10, padding: '10px 14px',
              display: 'flex', flexDirection: 'column', gap: 6,
            }}>
              {Object.entries(TYPE_COLORS).map(([type, color]) => (
                <div key={type} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 10, fontFamily: 'IBM Plex Mono' }}>
                  <div style={{ width: 8, height: 8, borderRadius: 2, background: color }} />
                  <span style={{ color: 'var(--text-dim)', textTransform: 'capitalize' }}>{type}</span>
                </div>
              ))}
            </div>
          </>
        )}

        {/* React Flow */}
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          nodeTypes={nodeTypes}
          fitView
          fitViewOptions={{ padding: 0.3 }}
          minZoom={0.2}
          maxZoom={2}
          proOptions={{ hideAttribution: true }}
          style={{ background: 'var(--bg)' }}
        >
          <Background
            variant={BackgroundVariant.Dots}
            gap={24}
            size={1}
            color="#1C2333"
          />
          <Controls showInteractive={false} />
          <MiniMap
            nodeColor={(n) => {
              const type = (n.data as any)?.type || 'module'
              return TYPE_COLORS[type] || '#58A6FF'
            }}
            maskColor="rgba(8,12,16,0.85)"
          />
        </ReactFlow>

        {/* Detail panel */}
        {selectedNode && (
          <DetailPanel node={selectedNode} onClose={() => setSelectedNode(null)} />
        )}
      </div>
    </div>
  )
}
