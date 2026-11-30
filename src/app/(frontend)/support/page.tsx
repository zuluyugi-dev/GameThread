import VeraApp from "../vera-app"
import { getGames } from "@/lib/games"

export default async function SupportPage() {
  return <VeraApp games={await getGames()} view="support" />
}
