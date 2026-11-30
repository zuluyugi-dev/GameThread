import VeraApp from "../vera-app"
import { getGames } from "@/lib/games"

export default async function ServerHostingPage() {
  return <VeraApp games={await getGames()} view="hosting" />
}
