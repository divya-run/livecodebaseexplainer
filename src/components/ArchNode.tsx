'use client'

import { Handle, Position } from '@xyflow/react'
import { GraphNode } from '@/lib/types'

const TYPE_COLORS: Record<string, { border: string; bg: string; glow: string; badge: string }> = {
  entry:   { border: '#39D353', bg: 'rgba(57,211,83,0.08)',   glow: 'node-glow-green',  badge: '#39D353' },
  module:  { border: '#58A6FF', bg: 'rgba(88,166,255,0.08)',  glow: 'node-glow-blue',   badge: '#58A6FF' },
  service: { border: '#F0883E', bg: 'rgba(240,136,62,0.08)',  glow: 'node-glow-orange', badge: '#F0883E' },
  config:  { border: '#7D8590', bg: 'rgba(125,133,144,0.06)', glow: '',                 badge: '#7D8590' },
  util:    { border: '#BC8CFF', bg: 'rgba(188,140,255,0.08)', glow: 'node-glow-purple', badge: '#BC8CFF' },
  ui:      { border: '#FF7EB6', bg: 'rgba(255,126,182,0.08)', glow: '',                 badge: '#FF7EB6' },
}

const TYPE_ICONS: Record<string, string> = {
  entry: '⬡',
  module: '◈',
  service: '⬢',
  config: '◉',
  util: '◇',
  ui: '▣',
}

export default function ArchNode({ data, selected }: { data: GraphNode & { onClick: (node: GraphNode) => void }; selected?: boolean }) {
  const colors = TYPE_COLORS[data.type] || TYPE_COLORS.module
  const icon = TYPE_ICONS[data.type] || '◈'
  const isHighImportance = data.importance === 'high'

  return (
    <div
      onClick={() => data.onClick(data)}
      className={isHighImportance ? colors.glow : ''}
      style={{
        background: colors.bg,
        border: `1px solid ${selected ? colors.border : isHighImportance ? colors.border : '#1C2333'}`,
        borderRadius: 10,
        padding: '12px 16px',
        minWidth: 160,
        maxWidth: 220,
        cursor: 'pointer',
        transition: 'all 0.2s',
        position: 'relative',
        backdropFilter: 'blur(8px)',
      }}
    >
      <Handle type="target" position={Position.Top} style={{ background: colors.border, border: 'none', width: 6, height: 6 }} />

      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
        <span style={{ color: colors.badge, fontSize: 14 }}>{icon}</span>
        <span style={{
          fontSize: 9,
          fontFamily: 'IBM Plex Mono, monospace',
          textTransform: 'uppercase',
          letterSpacing: '0.1em',
          color: colors.badge,
          background: `${colors.badge}22`,
          padding: '2px 6px',
          borderRadius: 4,
        }}>
          {data.type}
        </span>
        {isHighImportance && (
          <span style={{ marginLeft: 'auto', color: colors.badge, fontSize: 8 }}>●</span>
        )}
      </div>

      <div style={{
        fontFamily: 'Syne, sans-serif',
        fontWeight: 700,
        fontSize: 13,
        color: 'var(--text)',
        marginBottom: 4,
        lineHeight: 1.3,
      }}>
        {data.label}
      </div>

      <div style={{
        fontSize: 11,
        color: 'var(--text-dim)',
        fontFamily: 'IBM Plex Mono, monospace',
        lineHeight: 1.4,
      }}>
        {data.description}
      </div>

      {data.language && (
        <div style={{
          marginTop: 8,
          fontSize: 9,
          color: '#3D4654',
          fontFamily: 'IBM Plex Mono, monospace',
          textTransform: 'uppercase',
          letterSpacing: '0.08em',
        }}>
          {data.path}
        </div>
      )}

      <Handle type="source" position={Position.Bottom} style={{ background: colors.border, border: 'none', width: 6, height: 6 }} />
    </div>
  )
}
