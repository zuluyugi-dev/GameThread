import VeraApp from "../vera-app"
import { getGames } from "@/lib/games"

export default async function MyServersPage() {
  return <VeraApp games={await getGames()} view="servers" />
}
