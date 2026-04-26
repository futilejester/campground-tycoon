const OLLAMA_URL = 'http://localhost:11434/api/generate'
const MODEL = 'llama3.2:1b'
const DEFAULT_TIMEOUT_MS = 60000

interface OllamaResponse {
  response: string
}

/**
 * Extract the first balanced JSON object from a string.
 * Models sometimes wrap JSON in markdown fences, prose, or both.
 */
function extractFirstJson(raw: string): unknown | null {
  const start = raw.indexOf('{')
  if (start === -1) return null
  let depth = 0
  let inString = false
  let escape = false
  for (let i = start; i < raw.length; i++) {
    const ch = raw[i]
    if (escape) { escape = false; continue }
    if (ch === '\\') { escape = true; continue }
    if (ch === '"') { inString = !inString; continue }
    if (inString) continue
    if (ch === '{') depth++
    else if (ch === '}') {
      depth--
      if (depth === 0) {
        const candidate = raw.slice(start, i + 1)
        try { return JSON.parse(candidate) } catch { return null }
      }
    }
  }
  return null
}

interface GenerateOptions {
  prompt: string
  system?: string
  timeoutMs?: number
}

export async function generateJson<T = unknown>(opts: GenerateOptions): Promise<T | null> {
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), opts.timeoutMs ?? DEFAULT_TIMEOUT_MS)

  try {
    const res = await fetch(OLLAMA_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: MODEL,
        prompt: opts.prompt,
        system: opts.system,
        stream: false,
        format: 'json',
        options: { temperature: 0.8 },
      }),
      signal: controller.signal,
    })
    if (!res.ok) return null
    const data: OllamaResponse = await res.json()
    const parsed = extractFirstJson(data.response)
    return (parsed as T) ?? null
  } catch {
    return null
  } finally {
    clearTimeout(timeout)
  }
}

/**
 * Lightweight check: is Ollama reachable and does it have our model?
 * Used by the status indicator in the UI.
 */
export async function checkOllamaStatus(): Promise<{ ok: boolean; hasModel: boolean }> {
  try {
    const res = await fetch('http://localhost:11434/api/tags', {
      signal: AbortSignal.timeout(2000),
    })
    if (!res.ok) return { ok: false, hasModel: false }
    const data: { models?: { name: string }[] } = await res.json()
    const hasModel = !!data.models?.some((m) => m.name.startsWith('llama3.2'))
    return { ok: true, hasModel }
  } catch {
    return { ok: false, hasModel: false }
  }
}

/**
 * Send a tiny request to load the model into memory ahead of time.
 * Doesn't block; runs in the background.
 */
export function warmupOllama(): void {
  fetch(OLLAMA_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: MODEL,
      prompt: 'ok',
      stream: false,
      options: { num_predict: 1 },
    }),
  }).catch(() => {})
}
