import { NextRequest, NextResponse } from "next/server"
import {
  createAtlasSession,
  publicAtlasUser,
  setAtlasSessionCookie,
  verifyPassword,
} from "@/lib/atlas-auth"
import { getAppDatabase, type AtlasUserRecord } from "@/lib/mongodb"
import { authRateLimit } from "@/lib/auth-rate-limit"
import { readAuthBody } from "@/lib/auth-request"

import { isSupportAgent } from "@/lib/support-access"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

export async function POST(request: NextRequest) {
  let body: { identity?: unknown; password?: unknown; remember?: unknown; staff?: unknown }
  try {
    body = await readAuthBody(request)
  } catch {
    return NextResponse.json({ message: "Email, username, or password is incorrect." }, { status: 401 })
  }

  const identity = typeof body.identity === "string" ? body.identity.trim().toLowerCase() : ""
  const password = typeof body.password === "string" ? body.password : ""
  if (!identity || !password || identity.length > 254 || password.length > 128) {
    return NextResponse.json({ message: "Email, username, or password is incorrect." }, { status: 401 })
  }

  try {
    const database = await getAppDatabase()
    const retryAfter = await authRateLimit(database, request, "login", identity)
    if (retryAfter) return NextResponse.json({ message: "Too many attempts. Please try again later." }, { status: 429, headers: { "Retry-After": String(retryAfter), "Cache-Control": "no-store" } })
    const user = await database.collection<AtlasUserRecord>("users").findOne({
      $or: [{ emailLower: identity }, { usernameLower: identity }],
    })
    if (!user || user.status !== "Active" || !(await verifyPassword(password, user.passwordHash))) {
      return NextResponse.json(
        { message: "Email, username, or password is incorrect." },
        { status: 401, headers: { "Cache-Control": "no-store" } },
      )
    }

    if (body.staff === true && !isSupportAgent(user.id)) {
      return NextResponse.json({ message: "This account does not have staff inbox access." }, { status: 403 })
    }

    const remember = body.remember === true
    const { token } = await createAtlasSession(user.id, remember)
    const response = NextResponse.json({ user: publicAtlasUser(user) }, { headers: { "Cache-Control": "no-store" } })
    setAtlasSessionCookie(response, token, remember)
    return response
  } catch {
    console.error("Account sign-in failed due to an account-service error")
    return NextResponse.json(
      { message: "Account sign-in is temporarily unavailable. Please try again shortly." },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    )
  }
}
