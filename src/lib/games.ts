import { gameCatalog } from "./game-catalog"

export type GameView = {
  id: string
  title: string
  slug: string
  cover: string
  coverAlt: string
  genre: string
  subgenre: string
  difficulty: "Easy" | "Medium" | "Hard" | "Very Hard"
  developer: string
  year: number
  status: "Available" | "Checked Out"
  summary: string
  overview: string
  gameplay: string
  tips: string[]
  features: string[]
  verdict: string
  rating: number
  plays: number
  officialWebsite: string
  hostingAllowed: boolean
}

export async function getGames(): Promise<GameView[]> {
  return gameCatalog
}
