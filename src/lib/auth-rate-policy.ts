import { createHash } from "node:crypto"
import { isIP } from "node:net"

export const AUTH_WINDOW_MS = 15 * 60 * 1000

/** Only use a network identity supplied by the deployment platform we trust. */
export function authNetworkKey(isVercel: boolean, forwardedFor: string | null): string {
  const address = forwardedFor?.split(",")[0]?.trim() ?? ""
  return isVercel && isIP(address) ? address : "unattributed"
}

export function authBucket(scope: string, subject: string, now: number) {
  const window = Math.floor(now / AUTH_WINDOW_MS)
  const digest = createHash("sha256").update(`${scope}\0${subject}`).digest("hex")
  return { id: `${scope}:${digest}:${window}`, expiresAt: new Date((window + 2) * AUTH_WINDOW_MS), retryAfter: Math.max(1, Math.ceil(((window + 1) * AUTH_WINDOW_MS - now) / 1000)) }
}

export async function checkAuthBucket(
  increment: (id: string, expiresAt: Date) => Promise<number>,
  scope: string,
  subject: string,
  limit: number,
  now: number,
) {
  const bucket = authBucket(scope, subject, now)
  const count = await increment(bucket.id, bucket.expiresAt)
  if (!Number.isSafeInteger(count) || count < 1) throw new Error("Invalid authentication counter")
  return count > limit ? bucket.retryAfter : 0
}
