'use client'

import { useState } from 'react'
import GraphView from '@/components/GraphView'
import InputScreen from '@/components/InputScreen'
import { GraphData } from '@/lib/types'

export default function Home() {
  const [graphData, setGraphData] = useState<GraphData | null>(null)
  const [repoUrl, setRepoUrl] = useState('')
  const [loading, setLoading] = useState(false)
  const [log, setLog] = useState<string[]>([])
  const [error, setError] = useState('')

  const handleExplore = async (url: string) => {
    setRepoUrl(url)
    setLoading(true)
    setError('')
    setLog([])
    setGraphData(null)

    try {
      const res = await fetch('/api/explore', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ repoUrl: url }),
      })

      if (!res.ok) {
        const err = await res.json()
        throw new Error(err.error || 'Failed to analyze repository')
      }

      const reader = res.body!.getReader()
      const decoder = new TextDecoder()

      let buffer = ''
      while (true) {
        const { done, value } = await reader.read()
        if (done) break

        buffer += decoder.decode(value, { stream: true })
        const lines = buffer.split('\n')
        buffer = lines.pop() || ''

        for (const line of lines) {
          if (!line.startsWith('data: ')) continue
          const data = line.slice(6).trim()
          if (data === '[DONE]') continue

          try {
            const event = JSON.parse(data)
            if (event.type === 'log') {
              setLog(prev => [...prev, event.message])
            } else if (event.type === 'graph') {
              setGraphData(event.data)
              setLoading(false)
            } else if (event.type === 'error') {
              throw new Error(event.message)
            }
          } catch (e) {
            // skip malformed lines
          }
        }
      }
    } catch (err: any) {
      setError(err.message)
      setLoading(false)
    }
  }

  const handleReset = () => {
    setGraphData(null)
    setRepoUrl('')
    setLog([])
    setError('')
    setLoading(false)
  }

  if (!loading && !graphData && !error) {
    return <InputScreen onExplore={handleExplore} />
  }

  return (
    <GraphView
      graphData={graphData}
      log={log}
      loading={loading}
      repoUrl={repoUrl}
      error={error}
      onReset={handleReset}
      onExplore={handleExplore}
    />
  )
}
