import { NextRequest, NextResponse } from "next/server"
import type { Document } from "mongodb"
import { getAtlasRequestUser } from "@/lib/atlas-auth"
import { getAppDatabase, type AtlasUserRecord } from "@/lib/mongodb"
import { gameCatalog } from "@/lib/game-catalog"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

export async function PATCH(request: NextRequest) {
  try {
    const user = await getAtlasRequestUser(request)
    if (!user) {
      return NextResponse.json({ message: "Please log in to save games." }, { status: 401 })
    }

    let body: { gameId?: unknown; saved?: unknown }
    try {
      body = await request.json()
    } catch {
      return NextResponse.json({ message: "Choose a valid game." }, { status: 400 })
    }

    if (!body || typeof body !== "object" || Array.isArray(body) || typeof body.gameId !== "string" || !gameCatalog.some((game) => game.id === body.gameId) || typeof body.saved !== "boolean") {
      return NextResponse.json({ message: "Choose a valid game." }, { status: 400 })
    }

    const users = (await getAppDatabase()).collection<AtlasUserRecord>("users")
    const update: Document[] = body.saved
      ? [{ $set: { savedGames: { $setUnion: [{ $ifNull: ["$savedGames", []] }, [body.gameId]] } } }]
      : [{ $set: { savedGames: { $filter: { input: { $ifNull: ["$savedGames", []] }, as: "gameId", cond: { $ne: ["$$gameId", body.gameId] } } } } }]
    const filter: Document = body.saved
      ? { id: user.id, $or: [{ savedGames: body.gameId }, { $expr: { $lt: [{ $size: { $ifNull: ["$savedGames", []] } }, 10] } }] }
      : { id: user.id }
    const result = await users.updateOne(filter, update)
    if (!result.matchedCount) {
      return NextResponse.json(
        { message: "Free accounts can save up to 10 games." },
        { status: 409, headers: { "Cache-Control": "no-store" } },
      )
    }
    const updated = await users.findOne({ id: user.id }, { projection: { savedGames: 1 } })
    return NextResponse.json(
      { savedGames: updated?.savedGames ?? [] },
      { headers: { "Cache-Control": "no-store" } },
    )
  } catch {
    return NextResponse.json(
      { message: "Saved games are temporarily unavailable. Please try again shortly." },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    )
  }
}
