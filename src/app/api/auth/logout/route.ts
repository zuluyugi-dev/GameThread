import { NextRequest, NextResponse } from "next/server"
import { clearAtlasSessionCookie, revokeAtlasSession } from "@/lib/atlas-auth"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

export async function POST(request: NextRequest) {
  let revoked = true
  try {
    await revokeAtlasSession(request)
  } catch {
    revoked = false
    console.error("Account session revocation failed")
  }

  const response = NextResponse.json(revoked ? { ok: true } : { ok: false, message: "Signed out in this browser, but the account service could not revoke the session." }, { status: revoked ? 200 : 503, headers: { "Cache-Control": "no-store" } })
  clearAtlasSessionCookie(response)
  return response
}
