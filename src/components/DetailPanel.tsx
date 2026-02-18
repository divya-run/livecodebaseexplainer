'use client'

import { GraphNode } from '@/lib/types'

const TYPE_COLORS: Record<string, string> = {
  entry: '#39D353', module: '#58A6FF', service: '#F0883E',
  config: '#7D8590', util: '#BC8CFF', ui: '#FF7EB6',
}

export default function DetailPanel({ node, onClose }: { node: GraphNode; onClose: () => void }) {
  const color = TYPE_COLORS[node.type] || '#58A6FF'

  return (
    <div
      className="animate-fade-in"
      style={{
        position: 'absolute', right: 16, top: 16, bottom: 16,
        width: 320, zIndex: 10,
        background: 'var(--surface)',
        border: '1px solid var(--border-bright)',
        borderRadius: 12,
        padding: 24,
        overflow: 'auto',
        display: 'flex',
        flexDirection: 'column',
        gap: 16,
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <div style={{ fontSize: 9, textTransform: 'uppercase', letterSpacing: '0.1em', color, marginBottom: 6, fontFamily: 'IBM Plex Mono' }}>
            {node.type}
          </div>
          <h2 style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700, fontSize: 20, margin: 0, color: 'var(--text)' }}>
            {node.label}
          </h2>
        </div>
        <button
          onClick={onClose}
          style={{ background: 'transparent', border: '1px solid var(--border)', color: 'var(--text-dim)', width: 28, height: 28, borderRadius: 6, cursor: 'pointer', fontSize: 14, flexShrink: 0 }}
        >
          ✕
        </button>
      </div>

      <div style={{ padding: '12px', background: `${color}11`, border: `1px solid ${color}33`, borderRadius: 8 }}>
        <p style={{ margin: 0, fontSize: 13, color: 'var(--text)', lineHeight: 1.6, fontFamily: 'IBM Plex Mono' }}>
          {node.description}
        </p>
      </div>

      <div>
        <div style={{ fontSize: 10, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--text-dim)', marginBottom: 8, fontFamily: 'IBM Plex Mono' }}>
          Details
        </div>
        <p style={{ margin: 0, fontSize: 12, color: 'var(--text)', lineHeight: 1.7, fontFamily: 'IBM Plex Mono' }}>
          {node.details}
        </p>
      </div>

      <div style={{ marginTop: 'auto', paddingTop: 12, borderTop: '1px solid var(--border)' }}>
        <div style={{ fontSize: 10, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--text-dim)', marginBottom: 6, fontFamily: 'IBM Plex Mono' }}>
          Path
        </div>
        <code style={{ fontSize: 11, color: color, fontFamily: 'IBM Plex Mono', wordBreak: 'break-all' }}>
          {node.path}
        </code>
      </div>

      {node.language && (
        <div>
          <div style={{ fontSize: 10, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--text-dim)', marginBottom: 6, fontFamily: 'IBM Plex Mono' }}>
            Language
          </div>
          <span style={{ fontSize: 12, color: 'var(--text)', fontFamily: 'IBM Plex Mono', textTransform: 'capitalize' }}>
            {node.language}
          </span>
        </div>
      )}

      <div>
        <span style={{
          fontSize: 10, textTransform: 'uppercase', letterSpacing: '0.1em',
          padding: '4px 10px', borderRadius: 4,
          background: node.importance === 'high' ? `${color}22` : 'rgba(255,255,255,0.04)',
          color: node.importance === 'high' ? color : 'var(--text-dim)',
          fontFamily: 'IBM Plex Mono',
          border: `1px solid ${node.importance === 'high' ? `${color}44` : 'var(--border)'}`,
        }}>
          {node.importance} importance
        </span>
      </div>
    </div>
  )
}
