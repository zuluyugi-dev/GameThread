import { NextRequest, NextResponse } from "next/server"
import { getAtlasRequestUser, publicAtlasUser } from "@/lib/atlas-auth"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

export async function GET(request: NextRequest) {
  try {
    const user = await getAtlasRequestUser(request)
    return NextResponse.json(
      { user: user ? publicAtlasUser(user) : null },
      { headers: { "Cache-Control": "no-store" } },
    )
  } catch {
    return NextResponse.json(
      { user: null, message: "Account service is temporarily unavailable." },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    )
  }
}
