import { NextRequest, NextResponse } from "next/server"
import media from "@/lib/publisher-media.json"
import snapshot from "@/lib/news-snapshot.json"

async function loadNews(game: typeof media[number]) {
  const url = new URL("https://api.steampowered.com/ISteamNews/GetNewsForApp/v2/")
  url.search = new URLSearchParams({ appid: String(game.app), count: "6", maxlength: "1", feeds: "steam_community_announcements" }).toString()
  try {
    const response = await fetch(url, { next: { revalidate: 3600 }, signal: AbortSignal.timeout(5000) })
    if (!response.ok) throw new Error("Feed unavailable")
    const data = await response.json()
    const items = data.appnews.newsitems as { gid: string; title: string; date: number }[]
    return items.map(item => ({
      slug: game.slug, title: item.title, date: new Date(item.date * 1000).toISOString().slice(0, 10),
      url: `https://store.steampowered.com/news/app/${game.app}/view/${item.gid}`
    }))
  } catch {
    return snapshot.filter(item => item.slug === game.slug)
  }
}

export async function GET(request: NextRequest) {
  const slug = request.nextUrl.searchParams.get("game")
  const games = slug ? media.filter(item => item.slug === slug) : media
  if (!games.length) return NextResponse.json([], { status: 404 })
  const articles = (await Promise.all(games.map(loadNews))).flat()
  return NextResponse.json(articles, { headers: { "Cache-Control": "public, max-age=300" } })
}
