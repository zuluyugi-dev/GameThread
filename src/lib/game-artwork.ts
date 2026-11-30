export const eldenRingCover = "/game-covers/official/enhanced/elden-ring-artwork-full.webp"

const replacementArtworkCounts: Readonly<Record<string, number>> = {
  silksong: 1,
  "hades-ii": 3,
  "elden-ring": 2,
}

export function featuredArtworkCount(slug: string) {
  return replacementArtworkCounts[slug] ?? 3
}

export function featuredArtworkPath(slug: string, choice: number) {
  const replacementCount = replacementArtworkCounts[slug]
  if (replacementCount) {
    const artwork = ((choice + 1) % replacementCount) + 1
    if (slug === "elden-ring" && artwork === 1) return eldenRingCover
    return `/game-covers/official/enhanced/${slug}-artwork-${artwork}.webp`
  }

  if (slug === "minecraft" && choice === 2) {
    return "/game-covers/official/enhanced/minecraft-live-biome.webp"
  }

  const suffix = choice === 2 ? "community" : "feature-" + (choice + 1)
  const artwork = `${slug}-${suffix}`
  const versionedArtwork = ["outer-wilds-feature-1", "outer-wilds-community", "subnautica-feature-2"].includes(artwork) ? `${artwork}-4k` : artwork
  return `/game-covers/official/enhanced/${versionedArtwork}.webp?v=4k`
}
