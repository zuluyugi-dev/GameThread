import "server-only"
import type { Db } from "mongodb"
import type { NextRequest } from "next/server"
import { authNetworkKey, checkAuthBucket } from "./auth-rate-policy"
import type { AuthRateRecord } from "./mongodb"

async function take(db: Db, scope: string, subject: string, limit: number) {
  const counters = db.collection<AuthRateRecord>("auth_rate_limits")
  return checkAuthBucket(async (id, expiresAt) => {
    const increment = () => counters.findOneAndUpdate(
      { _id: id },
      { $inc: { count: 1 }, $setOnInsert: { expiresAt } },
      { upsert: true, returnDocument: "after" },
    )
    let record
    try { record = await increment() } catch (error) {
      // Concurrent creation of a new bucket can race on its unique _id.
      if (typeof error !== "object" || error === null || !("code" in error) || error.code !== 11000) throw error
      record = await increment()
    }
    if (!record) throw new Error("Authentication rate counter unavailable")
    return record.count
  }, scope, subject, limit, Date.now())
}

export async function authRateLimit(db: Db, request: NextRequest, action: "login" | "signup", identity: string) {
  const network = authNetworkKey(process.env.VERCEL === "1", request.headers.get("x-forwarded-for"))
  const networkRetry = await take(db, `${action}-network`, network, action === "login" ? 100 : 20)
  if (networkRetry) return networkRetry
  return action === "login" ? take(db, "login-identity", identity, 10) : 0
}
