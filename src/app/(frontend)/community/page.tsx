import VeraApp from "../vera-app"
import { getGames } from "@/lib/games"

export default async function CommunityPage() {
  return <VeraApp games={await getGames()} view="community" />
}
