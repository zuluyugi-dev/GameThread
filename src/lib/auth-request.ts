import type { NextRequest } from "next/server"

const MAX_AUTH_BODY_BYTES = 8192

export async function readAuthBody(request: NextRequest): Promise<Record<string, unknown>> {
  const declared = request.headers.get("content-length")
  if (declared && (!/^\d+$/.test(declared) || Number(declared) > MAX_AUTH_BODY_BYTES)) throw new Error("Invalid body")
  if (!request.body) throw new Error("Invalid body")
  const reader = request.body.getReader()
  const chunks: Uint8Array[] = []
  let length = 0
  try {
    while (true) {
      const { value, done } = await reader.read()
      if (done) break
      length += value.byteLength
      if (length > MAX_AUTH_BODY_BYTES) { await reader.cancel(); throw new Error("Invalid body") }
      chunks.push(value)
    }
  } finally { reader.releaseLock() }
  const bytes = new Uint8Array(length)
  let offset = 0
  for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.byteLength }
  const parsed: unknown = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes))
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new Error("Invalid body")
  return parsed as Record<string, unknown>
}
