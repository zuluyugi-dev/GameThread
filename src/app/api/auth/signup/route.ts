import { randomUUID } from "node:crypto"
import { NextRequest, NextResponse } from "next/server"
import {
  createAtlasSession,
  hashPassword,
  publicAtlasUser,
  setAtlasSessionCookie,
} from "@/lib/atlas-auth"
import { getAppDatabase, type AtlasUserRecord } from "@/lib/mongodb"
import { authRateLimit } from "@/lib/auth-rate-limit"
import { readAuthBody } from "@/lib/auth-request"
import { createInitialSession } from "@/lib/auth-recovery"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

export async function POST(request: NextRequest) {
  let body: { username?: unknown; email?: unknown; password?: unknown; consent?: unknown }
  try {
    body = await readAuthBody(request)
  } catch {
    return NextResponse.json({ message: "Please check the form and try again." }, { status: 400 })
  }

  const username = typeof body.username === "string" ? body.username.trim() : ""
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : ""
  const password = typeof body.password === "string" ? body.password : ""
  if (body.consent !== true) {
    return NextResponse.json({ message: "Consent is required to store this demo account." }, { status: 400 })
  }
  if (!/^[a-zA-Z0-9_-]{3,32}$/.test(username)) {
    return NextResponse.json({ message: "Use 3–32 letters, numbers, underscores, or hyphens for your username." }, { status: 400 })
  }
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ message: "Enter a valid email address." }, { status: 400 })
  }
  if (password.length < 8 || password.length > 128) {
    return NextResponse.json({ message: "Use a password between 8 and 128 characters." }, { status: 400 })
  }

  try {
    const database = await getAppDatabase()
    const retryAfter = await authRateLimit(database, request, "signup", email)
    if (retryAfter) return NextResponse.json({ message: "Too many attempts. Please try again later." }, { status: 429, headers: { "Retry-After": String(retryAfter), "Cache-Control": "no-store" } })
    const users = database.collection<AtlasUserRecord>("users")
    const emailLower = email
    const usernameLower = username.toLowerCase()
    const existing = await users.findOne({ $or: [{ emailLower }, { usernameLower }] })
    if (existing) {
      return NextResponse.json({ message: "That email or username already has an account." }, { status: 409 })
    }

    const user: AtlasUserRecord = {
      id: randomUUID(),
      username,
      usernameLower,
      email,
      emailLower,
      passwordHash: await hashPassword(password),
      role: "User",
      tier: "Free",
      status: "Active",
      createdAt: new Date(),
      savedGames: [],
    }

    try {
      await users.insertOne(user)
    } catch (error) {
      if (typeof error === "object" && error !== null && "code" in error && error.code === 11000) {
        return NextResponse.json({ message: "That email or username already has an account." }, { status: 409 })
      }
      throw error
    }

    const session = await createInitialSession(() => createAtlasSession(user.id, false))
    if (!session.ok) {
      console.error("Account created, but session creation failed")
      return NextResponse.json({ message: "Your account was created, but sign-in could not finish. Please log in when the account service is available." }, { status: 503, headers: { "Cache-Control": "no-store" } })
    }
    const response = NextResponse.json({ user: publicAtlasUser(user) }, { headers: { "Cache-Control": "no-store" } })
    setAtlasSessionCookie(response, session.token, false)
    return response
  } catch {
    console.error("Account creation failed due to an account-service error")
    return NextResponse.json(
      { message: "Account storage is temporarily unavailable. Please try again shortly." },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    )
  }
}
