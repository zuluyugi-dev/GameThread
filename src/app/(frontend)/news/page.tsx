import VeraApp from "../vera-app"
import { getGames } from "@/lib/games"

export default async function NewsPage() {
  return <VeraApp games={await getGames()} view="news" />
}
