export function parseGitHubUrl(url: string): { owner: string; repo: string } | null {
  try {
    const u = new URL(url.trim())
    if (u.hostname !== 'github.com') return null
    const parts = u.pathname.split('/').filter(Boolean)
    if (parts.length < 2) return null
    return { owner: parts[0], repo: parts[1].replace('.git', '') }
  } catch {
    return null
  }
}

export async function fetchRepoTree(owner: string, repo: string, token?: string): Promise<any[]> {
  const headers: Record<string, string> = { Accept: 'application/vnd.github.v3+json' }
  if (token) headers['Authorization'] = `token ${token}`

  const res = await fetch(
    `https://api.github.com/repos/${owner}/${repo}/git/trees/HEAD?recursive=1`,
    { headers }
  )
  if (!res.ok) throw new Error(`GitHub API error: ${res.status} ${res.statusText}`)
  const data = await res.json()
  return data.tree || []
}

export async function fetchFileContent(owner: string, repo: string, path: string, token?: string): Promise<string> {
  const headers: Record<string, string> = { Accept: 'application/vnd.github.v3+json' }
  if (token) headers['Authorization'] = `token ${token}`

  const res = await fetch(
    `https://api.github.com/repos/${owner}/${repo}/contents/${path}`,
    { headers }
  )
  if (!res.ok) throw new Error(`Could not fetch ${path}: ${res.status}`)
  const data = await res.json()
  if (data.encoding === 'base64') {
    return Buffer.from(data.content, 'base64').toString('utf-8')
  }
  return data.content || ''
}

// Files that are good signal for architecture understanding
const IMPORTANT_PATTERNS = [
  /^package\.json$/,
  /^composer\.json$/,
  /^Cargo\.toml$/,
  /^go\.mod$/,
  /^requirements\.txt$/,
  /^pyproject\.toml$/,
  /^README\.md$/i,
  /^main\.(ts|js|py|go|rs|rb)$/,
  /^index\.(ts|js)$/,
  /^app\.(ts|js|tsx|jsx|py)$/,
  /^server\.(ts|js)$/,
  /^(src|lib|app)\/(index|main|app)\.(ts|js|tsx|jsx|py)$/,
  /^src\/app\/layout\.(tsx|jsx)$/,
  /^src\/app\/page\.(tsx|jsx)$/,
  /\/(routes|router|routing)\.(ts|js|py)$/,
  /\/schema\.(ts|js|py|graphql|prisma)$/,
  /prisma\/schema\.prisma$/,
  /\.env\.example$/,
  /docker-compose\.yml$/,
  /Dockerfile$/,
]

const SKIP_PATTERNS = [
  /node_modules/,
  /\.git\//,
  /dist\//,
  /build\//,
  /\.next\//,
  /coverage\//,
  /\.(png|jpg|jpeg|gif|svg|ico|woff|woff2|ttf|eot|pdf|zip)$/i,
  /package-lock\.json$/,
  /yarn\.lock$/,
  /pnpm-lock\.yaml$/,
]

export function prioritizeFiles(tree: any[]): string[] {
  const allFiles = tree.filter(f => f.type === 'blob').map(f => f.path)

  const important: string[] = []
  const rest: string[] = []

  for (const file of allFiles) {
    if (SKIP_PATTERNS.some(p => p.test(file))) continue
    if (IMPORTANT_PATTERNS.some(p => p.test(file))) {
      important.push(file)
    } else {
      rest.push(file)
    }
  }

  // Take important files + top-level source files
  const topLevel = rest.filter(f => f.split('/').length <= 3).slice(0, 20)
  return [...important, ...topLevel].slice(0, 35)
}
