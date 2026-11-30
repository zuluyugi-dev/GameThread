import VeraApp from "./vera-app"
import { getGames } from "@/lib/games"

export default async function HomePage() {
  return <VeraApp games={await getGames()} />
}
