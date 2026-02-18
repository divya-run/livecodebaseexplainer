import { NextRequest } from 'next/server'
import Anthropic from '@anthropic-ai/sdk'
import { parseGitHubUrl, fetchRepoTree, fetchFileContent, prioritizeFiles } from '@/lib/github'

export const maxDuration = 120

function send(controller: ReadableStreamDefaultController, data: object) {
  const encoder = new TextEncoder()
  controller.enqueue(encoder.encode(`data: ${JSON.stringify(data)}\n\n`))
}

export async function POST(req: NextRequest) {
  const { repoUrl } = await req.json()

  const parsed = parseGitHubUrl(repoUrl)
  if (!parsed) {
    return new Response(JSON.stringify({ error: 'Invalid GitHub URL' }), { status: 400 })
  }

  const { owner, repo } = parsed
  const token = process.env.GITHUB_TOKEN
  const anthropicKey = process.env.ANTHROPIC_API_KEY

  if (!anthropicKey) {
    return new Response(JSON.stringify({ error: 'ANTHROPIC_API_KEY not set' }), { status: 500 })
  }

  const client = new Anthropic({ apiKey: anthropicKey })

  const stream = new ReadableStream({
    async start(controller) {
      try {
        send(controller, { type: 'log', message: `📡 Connecting to GitHub: ${owner}/${repo}` })

        // Fetch repo tree
        let tree: any[]
        try {
          tree = await fetchRepoTree(owner, repo, token)
        } catch (e: any) {
          send(controller, { type: 'error', message: e.message })
          controller.close()
          return
        }

        send(controller, { type: 'log', message: `🌳 Found ${tree.length} files in the repository` })

        // Pick important files
        const filesToFetch = prioritizeFiles(tree)
        send(controller, { type: 'log', message: `🔍 Selected ${filesToFetch.length} key files to analyze` })

        // Fetch file contents
        const fileContents: Record<string, string> = {}
        for (const filePath of filesToFetch) {
          try {
            send(controller, { type: 'log', message: `📄 Reading: ${filePath}` })
            const content = await fetchFileContent(owner, repo, filePath, token)
            fileContents[filePath] = content.slice(0, 3000) // limit per file
          } catch {
            // skip files that fail
          }
        }

        send(controller, { type: 'log', message: `🧠 Claude is analyzing the architecture...` })

        // Build the prompt
        const filesSummary = Object.entries(fileContents)
          .map(([path, content]) => `### ${path}\n\`\`\`\n${content}\n\`\`\``)
          .join('\n\n')

        const prompt = `You are an expert software architect. Analyze this GitHub repository (${owner}/${repo}) and produce a comprehensive architecture map.

Here are the key files:

${filesSummary}

---

Produce a JSON object that maps the architecture. Return ONLY valid JSON with this exact structure:

{
  "title": "short project name",
  "summary": "2-3 sentence description of what this project does and its architecture pattern",
  "techStack": ["array", "of", "main", "technologies"],
  "nodes": [
    {
      "id": "unique_snake_case_id",
      "label": "Short Name",
      "type": "entry|module|service|config|util|ui",
      "description": "One sentence: what this is",
      "details": "2-3 sentences: what it does, why it exists, key responsibilities",
      "path": "file or directory path",
      "language": "typescript|python|go|etc",
      "importance": "high|medium|low"
    }
  ],
  "edges": [
    {
      "source": "node_id",
      "target": "node_id", 
      "label": "optional: describes the relationship"
    }
  ]
}

Node type guide:
- entry: main entry points (main.ts, index.js, app.py)
- module: core functional modules
- service: external services, APIs, databases
- config: configuration files
- util: utility/helper modules  
- ui: frontend components/pages

Requirements:
- 8-20 nodes that tell a clear architectural story
- edges that show data flow and dependencies
- Focus on the most important architectural relationships
- Make descriptions genuinely useful, not generic
- Return ONLY the JSON object, no markdown, no explanation`

        // Call Claude
        let jsonOutput = ''
        const stream_response = await client.messages.stream({
          model: 'claude-opus-4-6',
          max_tokens: 4000,
          messages: [{ role: 'user', content: prompt }],
        })

        for await (const chunk of stream_response) {
          if (
            chunk.type === 'content_block_delta' &&
            chunk.delta.type === 'text_delta'
          ) {
            jsonOutput += chunk.delta.text
          }
        }

        send(controller, { type: 'log', message: `✨ Parsing architecture map...` })

        // Parse JSON
        let graphData
        try {
          // Strip any markdown fences if present
          const cleaned = jsonOutput.replace(/^```json?\s*/m, '').replace(/\s*```$/m, '').trim()
          graphData = JSON.parse(cleaned)
        } catch (e) {
          send(controller, { type: 'error', message: 'Failed to parse Claude\'s response as JSON. Try again.' })
          controller.close()
          return
        }

        send(controller, { type: 'log', message: `🗺️ Architecture map ready! ${graphData.nodes.length} components found.` })
        send(controller, { type: 'graph', data: graphData })

      } catch (err: any) {
        send(controller, { type: 'error', message: err.message || 'Unknown error' })
      } finally {
        controller.close()
      }
    }
  })

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      'Connection': 'keep-alive',
    },
  })
}
