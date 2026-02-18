'use client'

import { useState, useRef } from 'react'

const DEMO_REPOS = [
  'https://github.com/vercel/next.js',
  'https://github.com/fastapi/fastapi',
  'https://github.com/pallets/flask',
  'https://github.com/expressjs/express',
  'https://github.com/redwoodjs/redwood',
]

export default function InputScreen({ onExplore }: { onExplore: (url: string) => void }) {
  const [value, setValue] = useState('')
  const [focused, setFocused] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (value.trim()) onExplore(value.trim())
  }

  return (
    <main style={{ height: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '2rem', position: 'relative', overflow: 'hidden' }}>
      {/* Background grid */}
      <div style={{
        position: 'absolute', inset: 0, zIndex: 0,
        backgroundImage: `
          linear-gradient(rgba(57,211,83,0.03) 1px, transparent 1px),
          linear-gradient(90deg, rgba(57,211,83,0.03) 1px, transparent 1px)
        `,
        backgroundSize: '40px 40px',
      }} />

      {/* Glow orbs */}
      <div style={{ position: 'absolute', top: '20%', left: '30%', width: 400, height: 400, borderRadius: '50%', background: 'radial-gradient(circle, rgba(57,211,83,0.06) 0%, transparent 70%)', zIndex: 0 }} />
      <div style={{ position: 'absolute', bottom: '20%', right: '25%', width: 300, height: 300, borderRadius: '50%', background: 'radial-gradient(circle, rgba(88,166,255,0.06) 0%, transparent 70%)', zIndex: 0 }} />

      <div style={{ position: 'relative', zIndex: 1, width: '100%', maxWidth: 680, textAlign: 'center' }}>
        {/* Badge */}
        <div style={{
          display: 'inline-flex', alignItems: 'center', gap: 8,
          background: 'rgba(57,211,83,0.08)', border: '1px solid rgba(57,211,83,0.25)',
          borderRadius: 100, padding: '6px 16px', marginBottom: 32,
          fontSize: 11, color: 'var(--accent)', letterSpacing: '0.1em', textTransform: 'uppercase',
        }}>
          <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--accent)', display: 'inline-block', boxShadow: '0 0 8px var(--accent)', animation: 'pulse-glow 2s ease infinite' }} />
          Powered by Claude
        </div>

        {/* Title */}
        <h1 style={{
          fontFamily: 'Syne, sans-serif',
          fontSize: 'clamp(2.5rem, 6vw, 4.5rem)',
          fontWeight: 800,
          lineHeight: 1.05,
          marginBottom: 20,
          color: 'var(--text)',
          letterSpacing: '-0.03em',
        }}>
          Understand any
          <br />
          <span style={{ color: 'var(--accent)' }}>codebase</span>
          {' '}instantly
        </h1>

        <p style={{ color: 'var(--text-dim)', fontSize: '1rem', lineHeight: 1.7, marginBottom: 48, fontFamily: 'IBM Plex Mono, monospace' }}>
          Drop a GitHub repo. Claude reads the files, traces the dependencies,
          <br />and builds an interactive architecture map in real time.
        </p>

        {/* Input form */}
        <form onSubmit={handleSubmit} style={{ marginBottom: 24 }}>
          <div style={{
            display: 'flex',
            background: 'var(--surface)',
            border: `1px solid ${focused ? 'var(--accent)' : 'var(--border-bright)'}`,
            borderRadius: 12,
            overflow: 'hidden',
            transition: 'border-color 0.2s, box-shadow 0.2s',
            boxShadow: focused ? '0 0 0 3px rgba(57,211,83,0.1)' : 'none',
          }}>
            <span style={{ padding: '0 16px', display: 'flex', alignItems: 'center', color: 'var(--text-dim)', fontSize: 13, borderRight: '1px solid var(--border)', whiteSpace: 'nowrap' }}>
              github.com/
            </span>
            <input
              ref={inputRef}
              type="text"
              value={value}
              onChange={e => setValue(e.target.value)}
              onFocus={() => setFocused(true)}
              onBlur={() => setFocused(false)}
              placeholder="owner/repo"
              style={{
                flex: 1, padding: '16px', background: 'transparent',
                border: 'none', outline: 'none', color: 'var(--text)',
                fontFamily: 'IBM Plex Mono, monospace', fontSize: 15,
              }}
            />
            <button
              type="submit"
              disabled={!value.trim()}
              style={{
                padding: '16px 24px',
                background: value.trim() ? 'var(--accent)' : 'var(--border)',
                color: value.trim() ? '#000' : 'var(--text-dim)',
                border: 'none', cursor: value.trim() ? 'pointer' : 'default',
                fontFamily: 'IBM Plex Mono, monospace',
                fontWeight: 600, fontSize: 13,
                transition: 'all 0.2s',
                whiteSpace: 'nowrap',
              }}
            >
              Explore →
            </button>
          </div>
        </form>

        {/* Demo repos */}
        <div>
          <p style={{ color: 'var(--text-dim)', fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 12 }}>Try these</p>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
            {DEMO_REPOS.map(url => {
              const name = url.replace('https://github.com/', '')
              return (
                <button
                  key={url}
                  onClick={() => { setValue(url); onExplore(url) }}
                  style={{
                    padding: '6px 14px',
                    background: 'rgba(255,255,255,0.03)',
                    border: '1px solid var(--border)',
                    borderRadius: 6,
                    color: 'var(--text-dim)',
                    fontSize: 12,
                    fontFamily: 'IBM Plex Mono, monospace',
                    cursor: 'pointer',
                    transition: 'all 0.15s',
                  }}
                  onMouseEnter={e => {
                    (e.target as HTMLButtonElement).style.borderColor = 'var(--border-bright)'
                    ;(e.target as HTMLButtonElement).style.color = 'var(--text)'
                  }}
                  onMouseLeave={e => {
                    (e.target as HTMLButtonElement).style.borderColor = 'var(--border)'
                    ;(e.target as HTMLButtonElement).style.color = 'var(--text-dim)'
                  }}
                >
                  {name}
                </button>
              )
            })}
          </div>
        </div>
      </div>
    </main>
  )
}
