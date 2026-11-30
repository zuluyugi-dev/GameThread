import VeraApp from "../vera-app"
import { getGames } from "@/lib/games"

export default async function PricingPage() {
  return <VeraApp games={await getGames()} view="pricing" />
}
