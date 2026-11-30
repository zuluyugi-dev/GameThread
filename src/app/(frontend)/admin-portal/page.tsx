import VeraApp from "../vera-app"
import { getGames } from "@/lib/games"

export default async function AdminPortalPage() {
  return <VeraApp games={await getGames()} view="admin" />
}
