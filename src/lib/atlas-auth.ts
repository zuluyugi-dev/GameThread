import "server-only"

import {
  createHash,
  randomBytes,
  scrypt as scryptCallback,
  timingSafeEqual,
} from "node:crypto"
import type { NextRequest, NextResponse } from "next/server"
import type { AtlasSessionRecord, AtlasUserRecord } from "./mongodb"
import { getAppDatabase } from "./mongodb"

export const ATLAS_SESSION_COOKIE = "vg_atlas_session"
const SESSION_SECONDS = 7 * 24 * 60 * 60
const REMEMBER_SECONDS = 30 * 24 * 60 * 60

export type PublicAtlasUser = {
  id: string
  username: string
  email: string
  createdAt: string
  savedGames: string[]
}

function scryptAsync(password: string, salt: Buffer): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    scryptCallback(password, salt, 64, (error, key) => {
      if (error) reject(error)
      else resolve(key as Buffer)
    })
  })
}

export async function hashPassword(password: string) {
  const salt = randomBytes(16)
  const derived = await scryptAsync(password, salt)
  return `${salt.toString("hex")}:${derived.toString("hex")}`
}

export async function verifyPassword(password: string, stored: string) {
  const [saltHex, hashHex] = stored.split(":")
  if (!saltHex || !hashHex || !/^[a-f\d]{32}$/i.test(saltHex) || !/^[a-f\d]{128}$/i.test(hashHex)) {
    return false
  }

  const expected = Buffer.from(hashHex, "hex")
  const actual = await scryptAsync(password, Buffer.from(saltHex, "hex"))
  return timingSafeEqual(actual, expected)
}

export function publicAtlasUser(user: AtlasUserRecord): PublicAtlasUser {
  return {
    id: user.id,
    username: user.username,
    email: user.email,
    createdAt: user.createdAt.toISOString(),
    savedGames: user.savedGames ?? [],
  }
}

function hashSessionToken(token: string) {
  return createHash("sha256").update(token).digest("hex")
}

export async function createAtlasSession(userId: string, remember: boolean) {
  const token = randomBytes(32).toString("base64url")
  const now = new Date()
  const lifetime = remember ? REMEMBER_SECONDS : SESSION_SECONDS
  const database = await getAppDatabase()
  await database.collection<AtlasSessionRecord>("sessions").insertOne({
    _id: hashSessionToken(token),
    userId,
    createdAt: now,
    expiresAt: new Date(now.getTime() + lifetime * 1000),
  })

  return { token, lifetime }
}

export async function getAtlasRequestUser(request: NextRequest) {
  const token = request.cookies.get(ATLAS_SESSION_COOKIE)?.value
  if (!token) return null

  const database = await getAppDatabase()
  const session = await database.collection<AtlasSessionRecord>("sessions").findOne({
    _id: hashSessionToken(token),
    expiresAt: { $gt: new Date() },
  })
  if (!session || typeof session.userId !== "string") return null

  const user = await database.collection<AtlasUserRecord>("users").findOne({ id: session.userId })
  return user?.status === "Active" ? user : null
}

export function setAtlasSessionCookie(
  response: NextResponse,
  token: string,
  remember: boolean,
) {
  response.cookies.set(ATLAS_SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    ...(remember ? { maxAge: REMEMBER_SECONDS } : {}),
  })
}

export function clearAtlasSessionCookie(response: NextResponse) {
  response.cookies.set(ATLAS_SESSION_COOKIE, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  })
}

export async function revokeAtlasSession(request: NextRequest) {
  const token = request.cookies.get(ATLAS_SESSION_COOKIE)?.value
  if (!token) return
  const database = await getAppDatabase()
  await database.collection<AtlasSessionRecord>("sessions").deleteOne({ _id: hashSessionToken(token) })
}
