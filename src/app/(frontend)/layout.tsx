import React, { Suspense } from "react"
import type { Metadata } from "next"
import "./styles.css"
import "./admin-auth.css"
import "./cinematic-theme.css"
import "./cinematic-library.css"
import "./campfire-community.css"
import "./controls.css"
import "./game-detail.css"
import "./accessibility.css"
import "./account-menu.css"
import "./guide-sections.css"
import "./hosting-showcase.css"
import "./pricing-cinematic.css"
import "./profile-cinematic.css"
import "./admin-sidebar.css"
import "./community-pulse.css"
import "./users-workspace.css"
import "./reports-workspace.css"
import "./moderation-workspace.css"
import "./servers-workspace.css"
import "./revenue-workspace.css"
import "./settings-workspace.css"
import "./community-compose.css"
import "./theme-tokens.css"
import "./theme-components.css"
import "./theme-admin.css"
import { VGProvider } from "./vg-store"
import { LibraryLoading } from "./library-loading"


const title = "GameThread"
const description = "A gaming library, wiki guide, community, and server hosting experience."
const socialImage = {
  url: "/gamethread-social-preview.png",
  width: 1200,
  height: 630,
  alt: "GameThread logo and wordmark on a dark background",
}


export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || (process.env.NETLIFY === "true" ? process.env.URL : undefined) || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000")),
  title,
  description,
  icons: { icon: { url: "/gamethread-favicon-bright-red.png", type: "image/png", sizes: "64x64" } },
  openGraph: { title, description, type: "website", images: [socialImage] },
  twitter: { card: "summary_large_image", title, description, images: [socialImage] },
}


export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-vera-theme="dark" data-scroll-behavior="smooth" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: `try{var v=JSON.parse(localStorage.getItem('vera-accessibility')||'{}');document.documentElement.dataset.veraTheme=v.lightMode===true?'light':'dark';document.documentElement.toggleAttribute('data-vera-oled',v.oledMode===true&&v.lightMode!==true);document.documentElement.dataset.veraMotion=v.reduceMotion?'reduced':'full';document.documentElement.dataset.veraMode=['default','protanopia','deuteranopia','tritanopia','high-contrast'].includes(v.contrast)?v.contrast:'default'}catch(e){}` }} /></head>
      <body className="min-h-screen antialiased">
        <VGProvider>
          <div id="root" tabIndex={-1}>
            <Suspense fallback={<LibraryLoading />}>
              {children}
            </Suspense>
          </div>
        </VGProvider>
      </body>
    </html>
  )
}
