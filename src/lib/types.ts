export type NodeType = 'entry' | 'module' | 'service' | 'config' | 'util' | 'ui'

export interface GraphNode {
  id: string
  label: string
  type: NodeType
  description: string
  details: string
  path: string
  language?: string
  importance: 'high' | 'medium' | 'low'
}

export interface GraphEdge {
  source: string
  target: string
  label?: string
}

export interface GraphData {
  title: string
  summary: string
  nodes: GraphNode[]
  edges: GraphEdge[]
  techStack: string[]
}
