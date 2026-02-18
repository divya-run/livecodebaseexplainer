# Codebase Explainer 🗺️

> Drop any GitHub repo URL. Claude reads the files, traces the dependencies, and builds an interactive architecture map in real time.

Built with **Next.js 15** + **Claude claude-opus-4-6** + **React Flow** + **Dagre** for auto-layout.

---

## Demo

1. Enter any public GitHub repo URL
2. Watch as Claude reads key files live (you see each file being fetched)
3. Claude analyzes the architecture and generates a node graph
4. Click any node to see a detailed explanation
5. Navigate the graph — zoom, pan, explore

---

## Quick Start

### 1. Clone & install

```bash
git clone <your-repo>
cd codebase-explainer
npm install
```

### 2. Set environment variables

```bash
cp .env.local.example .env.local
# Edit .env.local and add your keys
```

You need:
- `ANTHROPIC_API_KEY` — from [console.anthropic.com](https://console.anthropic.com)
- `GITHUB_TOKEN` *(optional but recommended)* — a GitHub personal access token with no special scopes (just for rate limit purposes). Without it, GitHub limits you to 60 API requests/hour. Create one at [github.com/settings/tokens](https://github.com/settings/tokens).

### 3. Run

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## Great Demo Repos

These are architecturally interesting and demonstrate different patterns:

| Repo | Why it's interesting |
|------|---------------------|
| `https://github.com/fastapi/fastapi` | Clean Python, well-structured |
| `https://github.com/pallets/flask` | Classic web framework, clear layers |
| `https://github.com/expressjs/express` | Node.js middleware architecture |
| `https://github.com/redwoodjs/redwood` | Full-stack opinionated framework |
| `https://github.com/tiangolo/full-stack-fastapi-template` | Production full-stack template |

---

## Architecture

```
src/
├── app/
│   ├── page.tsx              # Main orchestrator — state management, SSE consumer
│   ├── layout.tsx            # Root layout + fonts
│   ├── globals.css           # Design tokens, custom styling
│   └── api/
│       └── explore/
│           └── route.ts      # The brain: fetches files, calls Claude, streams back
├── components/
│   ├── InputScreen.tsx       # Landing page with repo input
│   ├── GraphView.tsx         # React Flow graph + loading overlay
│   ├── ArchNode.tsx          # Custom node renderer
│   └── DetailPanel.tsx       # Slide-in details when clicking a node
└── lib/
    ├── types.ts              # Shared TypeScript types
    └── github.ts             # GitHub API utils, file prioritization logic
```

### How exploration works

1. Parse the GitHub URL → extract `owner/repo`
2. Fetch the repo's full file tree via GitHub API
3. Score and filter files by importance (entry points, configs, key modules first)
4. Fetch up to 35 file contents (truncated to 3000 chars each)
5. Send everything to Claude claude-opus-4-6 with a prompt asking for a structured JSON architecture map
6. Claude returns `{ nodes, edges, summary, techStack }`
7. Auto-layout the graph with Dagre (top-down DAG)
8. Render in React Flow, interactive with click-to-expand

### Streaming

The API route uses SSE (Server-Sent Events) to stream log messages back in real time, so users see each file being fetched as it happens — making the "Claude is exploring" effect visible and dramatic.

---

## Customization ideas

- **Add syntax highlighting** in the detail panel (show the actual file content)
- **Add search** — filter nodes by name or type
- **Export** — save the architecture diagram as PNG/SVG
- **Diff mode** — compare two branches or commits
- **Multi-level drill-down** — click into a module to expand its internal structure

---

## Built for

Claude Code's 1st Birthday Party, San Francisco, 2026 🎂

Made with Claude claude-opus-4-6 + Claude Code.
