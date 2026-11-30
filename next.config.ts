import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  experimental: { cpus: 2 },
  devIndicators: false,
  images: {
    formats: ["image/webp"],
    qualities: [75, 85],
    localPatterns: [
      { pathname: "/**", search: "" },
      { pathname: "/game-covers/official/enhanced/*.webp", search: "?v=4k" },
    ],
    minimumCacheTTL: 86400,
  },
  async headers() {
    return [
      {
        source: "/game-covers/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800" }],
      },
      {
        source: "/community/:path+",
        headers: [{ key: "Cache-Control", value: "public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800" }],
      },
      {
        source: "/api/:path*",
        headers: [{ key: "Cache-Control", value: "private, no-store" }],
      },
    ]
  },
}

export default nextConfig
