import { ObjectId } from "mongodb"
import { NextRequest, NextResponse } from "next/server"
import { getAtlasRequestUser } from "@/lib/atlas-auth"
import { getAppDatabase, type AtlasUserRecord } from "@/lib/mongodb"

import { isSupportAgent } from "@/lib/support-access"

export async function GET(request: NextRequest) {
  try {
    const user = await getAtlasRequestUser(request)
    if (!user) return NextResponse.json([], { status: 401 })
    const agent = isSupportAgent(user.id)
    const db = await getAppDatabase()
    if (request.nextUrl.searchParams.has("staff") && !agent) return NextResponse.json({}, { status: 403 })
    const tickets = await db.collection("support_tickets").find(
      agent ? {} : { userId: user.id }, { projection: { subject: 1, topic: 1, kind: 1, message: 1, status: 1, reply: 1, ...(agent ? { userId: 1 } : {}) } }
    ).sort({ _id: -1 }).limit(30).toArray()
    const senders = agent && tickets.length ? await db.collection<AtlasUserRecord>("users").find(
      { id: { $in: tickets.map(ticket => ticket.userId) } }, { projection: { id: 1, email: 1 } }
    ).toArray() : []
    const emails = new Map(senders.map(sender => [sender.id, sender.email]))
    const visible = tickets.map(({ userId, ...ticket }) => agent ? { ...ticket, senderEmail: emails.get(userId) ?? null } : ticket)
    return NextResponse.json({tickets:visible,agent}, { headers: { "Cache-Control": "no-store" } })
  } catch { return NextResponse.json([], {status: 503}) }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getAtlasRequestUser(request)
    if (!user) return NextResponse.json({message:"Log in to send a request."}, {status:401})
    const body = await request.json().catch(() => null)
    const subject = typeof body?.subject === "string" ? body.subject.trim() : ""
    const message = typeof body?.message === "string" ? body.message.trim() : ""
    if (!subject || !message || subject.length > 100 || message.length > 2000)
      return NextResponse.json({message:"Enter a subject and a message within the length limits."}, {status:400})
    const topic = body?.topic ?? "General support"
    if (topic !== "Moderator" && topic !== "Administrator" && topic !== "General support") {
      return NextResponse.json({message:"Choose who should review your request."}, {status:400})
    }
    const kind = body?.kind ?? "Question"
    if (kind !== "Question" && kind !== "Report") {
      return NextResponse.json({message:"Choose question or report."}, {status:400})
    }
    const ticket = {userId:user.id, subject, topic, kind, message, status:"Open", createdAt:new Date()}
    const result = await (await getAppDatabase()).collection("support_tickets").insertOne(ticket)
    return NextResponse.json({_id:result.insertedId, subject, topic, kind, message, status:ticket.status}, {status:201})
  } catch { return NextResponse.json({message:"Support is temporarily unavailable. Please try again."}, {status:503}) }
}

export async function PATCH(request: NextRequest) {
  try {
    const user = await getAtlasRequestUser(request)
    if (!user || !isSupportAgent(user.id)) return NextResponse.json({}, {status:403})
    const body = await request.json().catch(() => null)
    const reply = typeof body?.reply === "string" ? body.reply.trim() : ""
    if (!reply || reply.length > 2000 || typeof body?.id !== "string" || !ObjectId.isValid(body.id))
      return NextResponse.json({}, {status:400})
    const result = await (await getAppDatabase()).collection("support_tickets").updateOne(
      {_id:new ObjectId(body.id)}, {$set:{reply,status:"Answered",answeredAt:new Date(),answeredBy:user.id}}
    )
    return NextResponse.json({}, {status:result.matchedCount ? 200 : 404})
  } catch { return NextResponse.json({}, {status:503}) }
}
