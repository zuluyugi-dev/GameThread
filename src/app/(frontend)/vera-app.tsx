"use client"

import Image from "next/image"
import { featuredArtworkCount, featuredArtworkPath } from "@/lib/game-artwork"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { useVG, type Profile, type Tier, type VGCommunityPost, type VGServer, type VGTip, type VGUser } from "./vg-store"
import dynamic from "next/dynamic"
import { useEffect, useId, useMemo, useRef, useState } from "react"
import type { GameView } from "@/lib/games"
const AdminDemo = dynamic(() => import("./admin-demo"))
const AuthModal = dynamic(() => import("./auth-modal").then(module => module.AuthModal))
import { Newsroom, SupportDesk, GameTrailer } from "./game-services"
import { FeaturedGames } from "./featured-games"
import { useReadAloud } from "./use-read-aloud"
import type { CSSProperties } from "react"

type View =
  | "news"
  | "support"
  | "library"
  | "community"
  | "hosting"
  | "pricing"
  | "profile"
  | "servers"
  | "admin"

type IconName =
  | "game"
  | "search"
  | "external"
  | "heart"
  | "user"
  | "access"
  | "check"
  | "clock"
  | "shield"
  | "server"
  | "arrow"
  | "close"
  | "copy"
  | "up"
  | "message"
  | "menu"
  | "play"
  | "pause"
  | "stop"
  | "eye"
  | "alert"
  | "plus"
  | "crown"
  | "book"
  | "bookmark"
  | "grid"
  | "flame"
  | "settings"
  | "billing"
  | "logout"

const paths: Record<IconName, React.ReactNode> = {
  settings: <><path d="m9 3-.5 3-2 1-2.8-1-2 3.5L4 11v2l-2.3 1.5 2 3.5 2.8-1 2 1L9 21h6l.5-3 2-1 2.8 1 2-3.5L20 13v-2l2.3-1.5-2-3.5-2.8 1-2-1L15 3H9Z"/><circle cx="12" cy="12" r="3"/></>,
  billing: <><rect x="3" y="4" width="18" height="16" rx="3"/><path d="M3 9h18M7 15h4"/></>,
  logout: <><path d="M10 4H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h5M10 12h11M16 7l5 5-5 5"/></>,
  bookmark: <path d="M6 3h12v19l-6-4-6 4V3Z" />,
  grid: <><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></>,
  flame: <path d="M13 3c1 5-4 6-3 10-2-1-2-3-2-4-4 4-4 7-2 10a8 8 0 0 0 12 0c4-5 0-10-5-16Z" />,
  crown: <><path d="m3 6 5 4 4-6 4 6 5-4-2 12H5L3 6Z"/><path d="M5 21h14"/></>,
  book: <><path d="M12 5v15M12 5C8 2 4 3 2 4v15c4-1 7-1 10 1 3-2 6-2 10-1V4c-2-1-6-2-10 1Z"/></>,
  game: <><path d="M8 7h8a5 5 0 0 1 4.7 6.7l-1.2 3.4a2.5 2.5 0 0 1-4.1 1l-1.2-1.1H9.8l-1.2 1.1a2.5 2.5 0 0 1-4.1-1l-1.2-3.4A5 5 0 0 1 8 7Z"/><path d="M8 11v4M6 13h4M16 12h.01M18 14h.01"/></>,
  search: <><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></>,
  external: <><path d="M14 4h6v6M20 4l-9 9"/><path d="M18 13v6a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h6"/></>,
  heart: <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z"/>,
  user: <><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></>,
  access: <><circle cx="12" cy="5" r="2"/><path d="M5 9h14M12 7v14M8 21l4-7 4 7"/></>,
  check: <path d="m5 12 4 4L19 6"/>,
  clock: <><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></>,
  shield: <><path d="M12 3 5 6v5c0 5 3 8 7 10 4-2 7-5 7-10V6l-7-3Z"/><path d="m9 12 2 2 4-4"/></>,
  server: <><rect x="3" y="4" width="18" height="6" rx="2"/><rect x="3" y="14" width="18" height="6" rx="2"/><path d="M7 7h.01M7 17h.01"/></>,
  arrow: <><path d="M5 12h14M13 6l6 6-6 6"/></>,
  close: <path d="m6 6 12 12M18 6 6 18"/>,
  copy: <><rect x="8" y="8" width="11" height="11" rx="2"/><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"/></>,
  up: <path d="m6 15 6-6 6 6"/>,
  message: <path d="M21 15a4 4 0 0 1-4 4H8l-5 3V7a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4Z"/>,
  menu: <path d="M4 7h16M4 12h16M4 17h16"/>,
  play: <path d="m8 5 11 7-11 7Z"/>,
  pause: <path d="M9 5v14M15 5v14"/>,
  stop: <rect x="6" y="6" width="12" height="12" rx="1"/>,
  eye: <><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></>,
  alert: <><path d="M12 3 2.5 20h19L12 3Z"/><path d="M12 9v4M12 17h.01"/></>,
  plus: <path d="M12 5v14M5 12h14"/>,
}

function Icon({ name, size = 18 }: { name: IconName; size?: number }) {
  return (
    <svg
      aria-hidden="true"
      className="icon"
      fill="none"
      height={size}
      viewBox="0 0 24 24"
      width={size}
    >
      {paths[name]}
    </svg>
  )
}

function DemoDialog({ children, labelledBy, onClose, className = "" }: {
  children: React.ReactNode
  labelledBy: string
  onClose: () => void
  className?: string
}) {
  const dialogRef = useRef<HTMLElement>(null)
  const closeRef = useRef(onClose)
  closeRef.current = onClose

  useEffect(() => {
    const dialog = dialogRef.current
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null
    const oldOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"
    const getFocusable = () => Array.from(dialog?.querySelectorAll<HTMLElement>(
      'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
    ) ?? []).filter((element) => element.offsetParent !== null)
    getFocusable()[0]?.focus()
    if (!getFocusable().length) dialog?.focus()
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault()
        closeRef.current()
        return
      }
      if (event.key !== "Tab") return
      const focusable = getFocusable()
      if (!focusable.length) {
        event.preventDefault()
        dialog?.focus()
        return
      }
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }
    document.addEventListener("keydown", handleKeyDown)
    return () => {
      document.body.style.overflow = oldOverflow
      document.removeEventListener("keydown", handleKeyDown)
      previous?.focus()
    }
  }, [])

  return (
    <div className="demo-dialog-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section aria-labelledby={labelledBy} aria-modal="true" className={`demo-dialog ${className}`} ref={dialogRef} role="dialog" tabIndex={-1}>
        {children}
      </section>
    </div>
  )
}

const navItems = [
  ["All Games", "/", "library"],
  ["News", "/news", "news"],
  ["Saved", "/?saved=1", "library"],
  ["Community", "/community", "community"],
  ["Server Hosting", "/server-hosting", "hosting"],
] as const

function viewForPath(path: string): View {
  if (path === "/news") return "news"
  if (path === "/support") return "support"
  if (path === "/community") return "community"
  if (path === "/server-hosting") return "hosting"
  if (path === "/pricing") return "pricing"
  if (path === "/profile") return "profile"
  if (path === "/my-servers") return "servers"
  if (path === "/admin-portal") return "admin"
  return "library"
}

export default function VeraApp({ games, view = "library" }: { games: GameView[]; view?: View }) {
  useEffect(() => {
    if (!CSS.supports("appearance", "base-select")) return
    const keepPickerEscapeLocal = (event: KeyboardEvent) => {
      // The browser closes its picker by default; parent dialogs must stay open.
      if (event.key === "Escape" && document.querySelector("#root select:open")) event.stopImmediatePropagation()
    }
    document.addEventListener("keydown", keepPickerEscapeLocal, true)
    return () => document.removeEventListener("keydown", keepPickerEscapeLocal, true)
  }, [])
  const [selected, setSelected] = useState<GameView | null>(null)
  const [guideArtwork, setGuideArtwork] = useState(0)
  const lastGuideArtwork = useRef(new Map<string, number>())

  function openGuide(game: GameView) {
    const previous = lastGuideArtwork.current.get(game.slug)
    const count = featuredArtworkCount(game.slug)
    const choice = previous === undefined || count === 1
      ? Math.floor(Math.random() * count)
      : (previous + 1 + Math.floor(Math.random() * (count - 1))) % count
    lastGuideArtwork.current.set(game.slug, choice)
    setGuideArtwork(choice)
    setSelected(game)
  }
  const [activeView, setActiveView] = useState(view)
  const { currentUser, toggleSaved, logout, gameOverrides, tips } = useVG()
  const catalogGames = useMemo(() => games.map((game) => {
    const override = gameOverrides.find((item) => item.slug === game.slug)
    return override ? { ...game, ...override } : game
  }), [games, gameOverrides])
  const saved = currentUser?.savedGames ?? []
  const initialSearchParams = useSearchParams()
  const [navigationQuery, setNavigationQuery] = useState(initialSearchParams.toString())
  const [savedOnly, setSavedOnly] = useState(initialSearchParams.get("saved") === "1")
  const [search, setSearch] = useState("")
  const [genre, setGenre] = useState("All")
  const [sort, setSort] = useState("plays")
  const [authModal, setAuthModal] = useState<"login" | "signup" | "join" | null>(null)
  const user = currentUser !== null
  const [avatarMenu, setAvatarMenu] = useState(false)
  const [accessOpen, setAccessOpen] = useState(false)
  const [textSize, setTextSize] = useState(100)
  const [contrast, setContrast] = useState("default")
  const [reduceMotion, setReduceMotion] = useState(false)
  const [lightMode, setLightMode] = useState(false)
  const [oledMode, setOledMode] = useState(false)
  const [dyslexiaFont, setDyslexiaFont] = useState(false)
  const [lineSpacing, setLineSpacing] = useState<"comfortable" | "relaxed" | "extra">("comfortable")
  const [speechRate, setSpeechRate] = useState(1)
  const readAloud = useReadAloud()
  const [accessibilityReady, setAccessibilityReady] = useState(false)
  const [toast, setToast] = useState("")
  const pendingAction = useRef<(() => void) | null>(null)

  useEffect(() => {
    const syncView = () => {
      setActiveView(viewForPath(window.location.pathname))
      setSavedOnly(new URLSearchParams(window.location.search).get("saved") === "1")
      setNavigationQuery(window.location.search.slice(1))
    }
    window.addEventListener("popstate", syncView)
    return () => window.removeEventListener("popstate", syncView)
  }, [])

  const navigate = (href: string) => {
    window.history.pushState(null, "", href)
    const url = new URL(href, window.location.href)
    setActiveView(viewForPath(url.pathname))
    setSavedOnly(url.searchParams.get("saved") === "1")
    setNavigationQuery(url.searchParams.toString())
    window.scrollTo(0, 0)
  }

  useEffect(() => {
    setAccessibilityReady(true)
    let raw: string | null
    try { raw = localStorage.getItem("vera-accessibility") } catch { return }
    if (!raw) return
    let settings
    try { settings = JSON.parse(raw) } catch { return }
    setTextSize(Math.min(110, Math.max(100, Number(settings.textSize) || 100)))
    setContrast(settings.contrast ?? "default")
    setReduceMotion(settings.reduceMotion ?? false)
    setLightMode(settings.lightMode === true)
    setOledMode(settings.oledMode === true && settings.lightMode !== true)
    setDyslexiaFont(settings.dyslexiaFont ?? false)
    setLineSpacing(settings.lineSpacing ?? "comfortable")
    setSpeechRate(settings.speechRate ?? 1)
  }, [])

  useEffect(() => {
    if (!accessibilityReady) return
    document.documentElement.dataset.veraTheme = lightMode ? "light" : "dark"
    document.documentElement.toggleAttribute("data-vera-oled", oledMode)
    document.documentElement.dataset.veraMode = contrast
    document.documentElement.dataset.veraMotion = reduceMotion ? "reduced" : "full"
    try { localStorage.setItem(
      "vera-accessibility",
      JSON.stringify({ textSize, contrast, reduceMotion, lightMode, oledMode, dyslexiaFont, lineSpacing, speechRate }),
    ) } catch { /* Browsing remains available when storage is disabled. */ }
  }, [accessibilityReady, textSize, contrast, reduceMotion, lightMode, oledMode, dyslexiaFont, lineSpacing, speechRate])

  useEffect(() => {
    if (!user || !pendingAction.current) return
    const action = pendingAction.current
    pendingAction.current = null
    const timer = window.setTimeout(action, 0)
    return () => window.clearTimeout(timer)
  }, [user])

  const requireAccount = () => {
    if (!user) {
      setAuthModal("join")
      return false
    }
    return true
  }

  const runIfAccount = (action: () => void) => {
    if (!user) {
      pendingAction.current = action
      setAuthModal("join")
      return false
    }
    action()
    return true
  }

  const notify = (message: string) => {
    setToast(message)
    window.setTimeout(() => setToast(""), 2600)
  }

  const speak = (text = document.querySelector("main")?.textContent ?? "") => {
    if (!readAloud.supported) return notify("Read aloud is not supported in this browser.")
    readAloud.play(text, speechRate)
  }

  const filtered = useMemo(() => {
    let list = catalogGames.filter((game) => genre === "All" || game.genre === genre)
    if (savedOnly) list = list.filter((game) => saved.includes(game.id))
    const query = search.trim().toLowerCase()
    if (query) list = list.filter((game) => `${game.title} ${game.genre} ${game.developer}`.toLowerCase().includes(query))
    return [...list].sort((a, b) => sort === "rating" ? b.rating - a.rating : sort === "year" ? b.year - a.year : b.plays - a.plays)
  }, [catalogGames, genre, search, sort, savedOnly, saved])

  return (
    <div
      className={`site-shell mode-${contrast}${lightMode ? " light-mode" : ""}${reduceMotion ? " reduce-motion" : ""}${dyslexiaFont ? " dyslexia-friendly" : ""} line-spacing-${lineSpacing}`}
      data-text-enlarged={textSize > 100 ? "true" : undefined}
      style={{ "--text-scale": textSize / 100 } as CSSProperties}
    >
      <a className="skip-link" href="#main-content">Skip to content</a>
      {activeView !== "admin" && <Header
        accessOpen={() => setAccessOpen(true)}
        avatarMenu={avatarMenu}
        setAvatarMenu={setAvatarMenu}
        setAuthModal={setAuthModal}
        onLogout={logout}
        currentUser={currentUser}
        games={catalogGames}
        savedOnly={savedOnly}
        onNavigate={navigate}
        view={activeView}
      />}
      {activeView === "library" && (
        <Library
          reduceMotion={reduceMotion}
          filtered={filtered}
          games={catalogGames}
          genre={genre}
          onOpen={openGuide}
          onSave={(id) => {
            if (!requireAccount()) return
            void toggleSaved(id).then((result) => notify(result.message))
          }}
          saved={saved}
          savedOnly={savedOnly}
          signedIn={user}
          onBrowseAll={() => navigate("/")}
          search={search}
          setGenre={setGenre}
          setSearch={setSearch}
          setSort={setSort}
          sort={sort}
        />
      )}
      {activeView === "news" && <Newsroom games={catalogGames} onOpen={openGuide} />}
      {activeView === "support" && <SupportDesk login={() => setAuthModal("login")} />}
      {activeView === "community" && <Community games={catalogGames} query={navigationQuery} runIfAccount={runIfAccount} requestLogin={() => setAuthModal("login")} speak={speak} notify={notify} />}
      {activeView === "hosting" && <Hosting games={catalogGames} runIfAccount={runIfAccount} />}
      {activeView === "pricing" && <Pricing runIfAccount={runIfAccount} />}
      {activeView === "profile" && <Profile games={catalogGames} editRequested={new URLSearchParams(navigationQuery).get("edit") === "1"} onEditorClose={() => {
        const query = new URLSearchParams(navigationQuery)
        if (!query.has("edit")) return
        query.delete("edit")
        const search = query.toString()
        window.history.replaceState(null, "", search ? "/profile?" + search : "/profile")
        setNavigationQuery(search)
      }} notify={notify} runIfAccount={runIfAccount} />}
      {activeView === "servers" && <MyServers notify={notify} />}
      {activeView === "admin" && <AdminDemo games={catalogGames} onAccessibility={() => setAccessOpen(true)} />}
      {activeView !== "admin" && <Footer />}
      {selected && <GameModal artwork={featuredArtworkPath(selected.slug, guideArtwork)} game={catalogGames.find((game) => game.id === selected.id) ?? selected} tips={tips.filter((tip) => tip.gameId === selected.id && tip.status === "Published")} onClose={() => setSelected(null)} onNavigate={(href) => { setSelected(null); navigate(href) }} speak={speak} saved={saved.includes(selected.id)} onSave={async () => { if (!requireAccount()) { setSelected(null); return }; const result = await toggleSaved(selected.id); notify(result.message) }} />}
      {authModal && (
        <AuthModal
          mode={authModal}
          onClose={() => setAuthModal(null)}
          onMode={setAuthModal}
          onSuccess={() => {
            setAuthModal(null)
            notify("Welcome to GameThread.")
          }}
        />
      )}
      {accessOpen && (
        <SiteSettings
          contrast={contrast}
          lightMode={lightMode}
          oledMode={oledMode}
          onClose={() => setAccessOpen(false)}
          reduceMotion={reduceMotion}
          setContrast={setContrast}
          setLightMode={setLightMode}
          setOledMode={setOledMode}
          setReduceMotion={setReduceMotion}
          setTextSize={setTextSize}
          speak={speak}
          textSize={textSize}
          dyslexiaFont={dyslexiaFont}
          setDyslexiaFont={setDyslexiaFont}
          lineSpacing={lineSpacing}
          setLineSpacing={setLineSpacing}
          speechRate={speechRate}
          setSpeechRate={setSpeechRate}
          readAloud={readAloud}
        />
      )}
      {toast && <div className="toast" role="status"><Icon name="check" />{toast}</div>}
    </div>
  )
}

function Header({ accessOpen, avatarMenu, setAvatarMenu, setAuthModal, onLogout, currentUser, games, savedOnly, onNavigate, view }: {
  accessOpen: () => void
  avatarMenu: boolean
  setAvatarMenu: (value: boolean) => void
  setAuthModal: (value: "login" | "signup") => void
  onLogout: () => void
  currentUser: VGUser | null
  games: GameView[]
  savedOnly: boolean
  onNavigate: (href: string) => void
  view: View
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const mobileNavRef = useRef<HTMLElement>(null)
  const mobileToggleRef = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    if (!mobileMenuOpen) return
    if (mobileNavRef.current) mobileNavRef.current.scrollTop = 0
    const dismiss = (event: PointerEvent) => {
      if (!mobileNavRef.current?.contains(event.target as Node) && !mobileToggleRef.current?.contains(event.target as Node)) setMobileMenuOpen(false)
    }
    const escape = (event: KeyboardEvent) => {
      if (event.key === "Escape") { setMobileMenuOpen(false); mobileToggleRef.current?.focus() }
    }
    document.addEventListener("pointerdown", dismiss)
    document.addEventListener("keydown", escape)
    return () => { document.removeEventListener("pointerdown", dismiss); document.removeEventListener("keydown", escape) }
  }, [mobileMenuOpen])
  const accountRef = useRef<HTMLDivElement>(null)
  const accountButtonRef = useRef<HTMLButtonElement>(null)
  const accountMenuId = useId()
  useEffect(() => {
    if (!avatarMenu) return
    accountRef.current?.querySelector<HTMLElement>('[role="menuitem"]')?.focus()
    const dismiss = (event: PointerEvent) => {
      if (!accountRef.current?.contains(event.target as Node)) setAvatarMenu(false)
    }
    const escape = (event: KeyboardEvent) => {
      if (event.key === "Escape") { setAvatarMenu(false); accountButtonRef.current?.focus() }
    }
    document.addEventListener("pointerdown", dismiss)
    document.addEventListener("keydown", escape)
    return () => { document.removeEventListener("pointerdown", dismiss); document.removeEventListener("keydown", escape) }
  }, [avatarMenu, setAvatarMenu])
  const handleNavigation = (event: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    setMobileMenuOpen(false)
    setAvatarMenu(false)
    onNavigate(href)
  }

  return (
    <header className="site-header">
      <div className="nav-wrap">
        <Link className="brand" href="/" onClick={(event) => handleNavigation(event, "/")}>
          <GameThreadLogo eager />
        </Link>
        <nav className={`desktop-nav${mobileMenuOpen ? " mobile-open" : ""}`} aria-label="Primary navigation" id="primary-navigation" ref={mobileNavRef}>
          <div className="mobile-account">
            {currentUser ? <>
              <span className="mobile-nav-label">YOUR ACCOUNT</span>
              <div className="mobile-account-identity"><span className="account-avatar" aria-hidden="true">{currentUser.profile.avatar.slice(0, 2) || <Icon name="user" />}</span><span><strong>{currentUser.profile.displayName || currentUser.username}</strong><small>{currentUser.tier} plan</small></span></div>
              <Link href="/profile" onClick={(event) => handleNavigation(event, "/profile")}><Icon name="user" />Profile</Link>
              <Link href="/my-servers" onClick={(event) => handleNavigation(event, "/my-servers")}><Icon name="server" />My Servers</Link>

              {(currentUser.role === "Admin" || currentUser.role === "Moderator") && <Link href="/admin-portal" onClick={(event) => handleNavigation(event, "/admin-portal")}><Icon name="shield" />{currentUser.role === "Moderator" ? "Moderation" : "Admin Panel"}</Link>}
            </> : <><button onClick={() => { setMobileMenuOpen(false); setAuthModal("login") }} type="button">Log in</button><button onClick={() => { setMobileMenuOpen(false); setAuthModal("signup") }} type="button">Sign up</button></>}
            <button onClick={() => { mobileToggleRef.current?.focus(); setMobileMenuOpen(false); accessOpen() }} type="button"><Icon name="settings" />Settings</button>
          </div>
          <span className="mobile-nav-label">EXPLORE</span>
          {navItems.map(([label, href, target]) => (
            <a className={target === "library" ? view === target && (label === "Saved") === savedOnly ? "active" : "" : view === target ? "active" : ""} href={href} key={label} onClick={(event) => handleNavigation(event, href)}>{label}</a>
          ))}
          <a className="plus-link" href="/pricing" onClick={(event) => handleNavigation(event, "/pricing")}><Icon name="crown" size={18} />Go Plus</a>
          {currentUser && <button className="mobile-logout" onClick={() => { setMobileMenuOpen(false); onLogout() }} type="button"><Icon name="logout" />Log out</button>}
        </nav>
        <div className="header-actions">
          <button className="icon-button desktop-settings" aria-label="Settings" title="Settings" onClick={accessOpen} type="button"><Icon name="settings" /></button>
          <button aria-controls="primary-navigation" aria-expanded={mobileMenuOpen} aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"} className="mobile-menu-toggle icon-button" onClick={() => setMobileMenuOpen((open) => !open)} ref={mobileToggleRef} type="button"><Icon name={mobileMenuOpen ? "close" : "menu"} /></button>
          {!currentUser ? (
            <>

              <button className="button ghost hide-mobile" onClick={() => setAuthModal("login")} type="button">Log in</button>
              <button className="button primary" onClick={() => setAuthModal("signup")} type="button">Sign up</button>
            </>
          ) : (
            <div className="avatar-wrap account-control" ref={accountRef}>
              <button aria-controls={accountMenuId} aria-expanded={avatarMenu} aria-haspopup="menu" className="account-trigger" onClick={() => setAvatarMenu(!avatarMenu)} ref={accountButtonRef} type="button" aria-label="Account menu">
                <span className="account-avatar" aria-hidden="true">{currentUser.profile.avatar.slice(0, 2) || <Icon name="user" size={23} />}<span className="account-status" /></span>
                <span className="account-name">{currentUser.profile.displayName || currentUser.username}</span>
                <span className="account-chevron"><Icon name="up" size={14} /></span>
              </button>
              {avatarMenu && (
                <div aria-label="Account" className="avatar-menu account-menu" id={accountMenuId} role="menu" onBlur={(event) => { if (!event.currentTarget.parentElement?.contains(event.relatedTarget as Node)) setAvatarMenu(false) }} onKeyDown={(event) => {
                  if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) return
                  event.preventDefault()
                  const items = Array.from(event.currentTarget.querySelectorAll<HTMLElement>('[role="menuitem"]'))
                  const index = items.indexOf(document.activeElement as HTMLElement)
                  const next = event.key === "Home" ? 0 : event.key === "End" ? items.length - 1 : (index + (event.key === "ArrowDown" ? 1 : -1) + items.length) % items.length
                  items[next]?.focus()
                }}>
                  <div className="gt-account-preview" role="presentation">
                    <div className="gt-account-banner" style={{ backgroundColor: currentUser.profile.banner }} />
                    <span className="account-avatar" style={{ backgroundColor: currentUser.profile.banner, color: currentUser.profile.accent }} aria-hidden="true">
                      {currentUser.profile.avatar.slice(0, 2) || <Icon name="user" size={26} />}
                      <span className="account-status" data-presence={currentUser.profile.presence || "Online"} />
                    </span>
                    <div className="gt-account-info">
                      <strong>{currentUser.profile.displayName || currentUser.username}</strong>
                      <small>@{currentUser.username} <span className="gt-account-tier">{currentUser.tier}</span></small>
                      <p className="gt-account-presence">{currentUser.profile.presence === "Invisible" ? "Offline" : currentUser.profile.presence || "Online"}{currentUser.profile.playing && currentUser.profile.presence !== "Invisible" ? " ? Playing " + currentUser.profile.playing : ""}</p>
                      {currentUser.profile.status && <p>{currentUser.profile.status}</p>}
                      {currentUser.profile.bio && <p className="gt-account-bio">{currentUser.profile.bio}</p>}
                      {currentUser.profile.favoriteGames.length > 0 && <div className="gt-account-collection">
                        <small>Favorite games</small><div>{games.filter(game => currentUser.profile.favoriteGames.includes(game.title)).slice(0,4).map(game => <Image key={game.slug} src={game.cover} title={game.title} alt={game.title} width={34} height={30} />)}</div>
                      </div>}
                    </div>
                  </div>
                  <Link href="/profile?edit=1" role="menuitem" onClick={event => handleNavigation(event, "/profile?edit=1")}><Icon name="settings" />Edit profile</Link>
                  <Link href="/profile" role="menuitem" onClick={event => handleNavigation(event, "/profile")}><Icon name="user" />View profile</Link>
                  <Link href="/?saved=1" role="menuitem" onClick={(event) => handleNavigation(event, "/?saved=1")}><Icon name="bookmark" />Saved</Link>
                  <Link href="/support" role="menuitem" onClick={event => handleNavigation(event, "/support")}><Icon name="message" />Ask staff</Link>
                  <Link href="/my-servers" role="menuitem" onClick={(event) => handleNavigation(event, "/my-servers")}><Icon name="server" />My Servers</Link>

                  {(currentUser.role === "Admin" || currentUser.role === "Moderator") && <Link href="/admin-portal" role="menuitem" onClick={(event) => handleNavigation(event, "/admin-portal")}><Icon name="shield" />{currentUser.role === "Moderator" ? "Moderation" : "Admin Panel"}</Link>}
                  <div className="account-menu-divider" role="separator" />
                  <button className="danger-text" onClick={() => { onLogout(); setAvatarMenu(false) }} role="menuitem" type="button"><Icon name="logout" />Log out</button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </header>
  )
}

function Library({ reduceMotion, filtered, games, genre, onOpen, onSave, saved, savedOnly, signedIn, onBrowseAll, search, setGenre, setSearch, setSort, sort }: {
  reduceMotion: boolean
  filtered: GameView[]
  games: GameView[]
  genre: string
  onOpen: (game: GameView) => void
  onSave: (id: string) => void
  saved: string[]
  savedOnly: boolean
  signedIn: boolean
  onBrowseAll: () => void
  search: string
  setGenre: (genre: string) => void
  setSearch: (value: string) => void
  setSort: (value: string) => void
  sort: string
}) {
  const genres = ["All", ...Array.from(new Set(games.map((game) => game.genre)))]
  return (
    <main id="main-content">
      {!savedOnly && <FeaturedGames games={games} onOpen={onOpen} reduceMotion={reduceMotion} />}
      <section className="content-wrap library-section">
        <div className="library-top">
        <div className="section-heading">
          <div>{savedOnly && <span className="eyebrow">YOUR COLLECTION</span>}<h1 className="library-title">{savedOnly ? "Saved games" : "Game guides"}</h1>{savedOnly && <p className="saved-intro">Keep your favorite guides close at hand.</p>}</div>
        </div>
        <div className="toolbar">
          <label className="search-field"><span className="sr-only">Search games</span><Icon name="search" /><input onChange={(event) => setSearch(event.target.value)} placeholder="Search games, genres, developers…" type="search" value={search} /></label>
          <label className="select-field"><span className="sr-only">Sort games</span><select onChange={(event) => setSort(event.target.value)} value={sort}><option value="plays">Most played</option><option value="rating">Top rated</option><option value="year">Newest</option></select></label>
        </div>
        </div>
        <div className="pills" aria-label="Filter by genre">
          {genres.map((item) => <button className={genre === item ? "pill active" : "pill"} key={item} onClick={() => setGenre(item)} type="button">{item}</button>)}
          <span className="result-count">{filtered.length} guides · Editorial ratings · Simulated play counts</span>
        </div>
        {filtered.length === 0 && (savedOnly && saved.length === 0 ? <div className="saved-empty" role="status"><span className="saved-empty-icon"><Icon name="heart" size={22} /></span><h2>No saved games yet</h2><p>{signedIn ? "Save a game from the library and it will appear here." : "Log in and save games to build your collection in this browser."}</p><button className="button primary" onClick={onBrowseAll} type="button">Browse all games <Icon name="arrow" size={15} /></button></div> : <div className="saved-empty" role="status"><h2>No games match your filters</h2><p>Try another search or genre to see more guides.</p><button className="button secondary" onClick={() => { setSearch(""); setGenre("All") }} type="button">Clear filters</button></div>)}
        <div className="game-grid">
          {filtered.map((game, index) => (
            <article className="game-card" key={game.id} onClick={() => onOpen(game)}>
              <div className="game-cover" data-game={game.slug}>
                <Image alt={game.coverAlt} className="cover-image" fill quality={85} loading={index < 4 ? "eager" : "lazy"} sizes="(max-width: 580px) 50vw, (max-width: 1050px) 33vw, 25vw" src={game.cover} />
                <div className="card-shade" />
                <button aria-label={`Save ${game.title}`} className={saved.includes(game.id) ? "save-button saved" : "save-button"} onClick={(event) => { event.stopPropagation(); onSave(game.id) }} type="button"><Icon name="heart" size={16} /></button>

              </div>
              <div className="game-info">
                <h3><button className="game-card-title" onClick={(event) => { event.stopPropagation(); onOpen(game) }} type="button">{game.title}</button></h3><small>{game.developer} · {game.year}</small><p>{game.summary}</p>
                <div className="card-tags"><span>{game.genre}</span><span><Icon name="shield" size={12} />{game.difficulty}</span></div>
                <div className="card-meta"><span className="stars" aria-label={`${game.rating} out of 5 editorial stars`}>{"★".repeat(game.rating)}{"☆".repeat(5 - game.rating)}</span><span className="rating-value">{game.rating.toFixed(1)}</span></div>
                <div className="card-footer"><span className={`status ${game.status === "Available" ? "online" : "checked"}`}><Icon name={game.status === "Available" ? "check" : "clock"} size={12} />{game.status}</span><a className="official-link" href={game.officialWebsite} onClick={(event) => event.stopPropagation()} rel="noreferrer" target="_blank"><Icon name="external" size={13} />Official site <span aria-hidden="true">↗</span></a></div>
              </div>
            </article>
          ))}
        </div>
      </section>
    </main>
  )
}

function GameModal({ artwork, game, tips, onClose, onNavigate, speak, saved, onSave }: { artwork: string; game: GameView; tips: VGTip[]; onClose: () => void; onNavigate: (href: string) => void; speak: (text?: string) => void; saved: boolean; onSave: () => Promise<void> }) {
  const tabs = ["Overview", "Gameplay", "Tips", "Verdict", "Help & Questions", "Community Verdicts", ...(game.hostingAllowed ? ["Servers"] : [])]
  const [tab, setTab] = useState("Overview")
  const [saving, setSaving] = useState(false)
  const guideId = useId()
  const tabsRef = useRef<HTMLDivElement>(null)
  const isMinecraft = game.slug === "minecraft"
  const features = isMinecraft ? [
    { title: "Building", detail: "Create, design, and bring your ideas to life." },
    { title: "Explore", detail: "Discover biomes, caves, and unexpected finds." },
    { title: "Play together", detail: "Build and share adventures with friends." },
  ] : game.features.map(title => ({ title, detail: "" }))
  const navigateTabs = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const index = tabs.indexOf(tab)
    const next = event.key === "ArrowRight" ? (index + 1) % tabs.length : event.key === "ArrowLeft" ? (index - 1 + tabs.length) % tabs.length : event.key === "Home" ? 0 : event.key === "End" ? tabs.length - 1 : -1
    if (next < 0) return
    event.preventDefault()
    setTab(tabs[next])
    tabsRef.current?.querySelectorAll<HTMLButtonElement>('[role="tab"]')[next]?.focus()
  }
  const dialogRef = useRef<HTMLElement>(null)
  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    const hero = dialog.querySelector<HTMLElement>(".modal-hero")
    const tools = dialog.querySelector<HTMLElement>(".modal-tools")
    const contentStart = (hero?.offsetHeight ?? 0) + (tools?.offsetHeight ?? 0)
    if (dialog.scrollTop > contentStart) dialog.scrollTop = contentStart
  }, [tab])
  const closeRef = useRef(onClose)
  closeRef.current = onClose
  useEffect(() => {
    const dialog = dialogRef.current
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null
    const focusable = () => Array.from(dialog?.querySelectorAll<HTMLElement>(
      'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
    ) ?? []).filter((element) => element.offsetParent !== null)
    focusable()[0]?.focus()
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") { event.preventDefault(); closeRef.current(); return }
      if (event.key !== "Tab") return
      const items = focusable()
      if (!items.length) { event.preventDefault(); dialog?.focus(); return }
      const first = items[0]
      const last = items[items.length - 1]
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus() }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus() }
    }
    const oldOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"
    document.addEventListener("keydown", onKeyDown)
    return () => {
      document.body.style.overflow = oldOverflow
      document.removeEventListener("keydown", onKeyDown)
      previous?.focus()
    }
  }, [])
  return (
    <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()} role="presentation">
      <section aria-label={`${game.title} guide`} aria-modal="true" className="game-modal" onMouseDown={(event) => event.stopPropagation()} ref={dialogRef} role="dialog" tabIndex={-1}>
        <div className="modal-close-bar"><button aria-label="Close game guide" className="close-button" onClick={onClose} type="button"><Icon name="close" /></button></div>
        <div className="modal-hero">
          <Image alt="" className="cover-image" fill quality={85} loading="eager" sizes="(max-width: 1100px) 100vw, 1100px" src={artwork} />
          <div className="modal-shade" />
          <div className="modal-title"><span className="eyebrow">{game.genre} · {game.subgenre}</span><h2>{game.title}</h2><p className="detail-byline">{game.developer} · {game.year}</p><p className="detail-summary">{game.summary}</p><button className="detail-save" aria-pressed={saved} disabled={saving} onClick={async () => { setSaving(true); try { await onSave() } finally { setSaving(false) } }} type="button"><Icon name="heart" size={17} />{saving ? "Saving…" : saved ? "Saved to library" : "Save game"}</button></div>
        </div>
        <div className="modal-tools"><div className="detail-rating"><span className="stars" aria-label={`${game.rating} out of 5 editorial stars`}>{"★".repeat(game.rating)}{"☆".repeat(5 - game.rating)}</span><span><strong>{game.rating.toFixed(1)}</strong> Editorial rating</span></div><span className="detail-difficulty"><strong>{game.difficulty}</strong> difficulty</span><button className="read-button" onClick={() => speak(`${game.title}. ${game.overview}`)} type="button"><Icon name="play" size={13} />Read aloud</button></div>
        <div className="modal-tabs" role="tablist" aria-label={`${game.title} guide sections`} onKeyDown={navigateTabs} ref={tabsRef}>{tabs.map((item, index) => <button aria-selected={tab === item} aria-controls={`${guideId}-panel`} id={`${guideId}-tab-${index}`} tabIndex={tab === item ? 0 : -1} className={tab === item ? "active" : ""} key={item} onClick={() => setTab(item)} role="tab" type="button">{item === "Community Verdicts" ? "Community" : item}</button>)}</div>
        <div className="modal-content" role="tabpanel" id={`${guideId}-panel`} aria-labelledby={`${guideId}-tab-${tabs.indexOf(tab)}`} tabIndex={0}>
          {tab === "Overview" && <><div className="detail-overview"><div className="detail-story"><h3>{isMinecraft ? "A world of your own" : `Discover ${game.title}`}</h3><p className="lead">{game.overview}</p><div className="detail-features">{features.map(feature => <article key={feature.title}><h4>{feature.title}</h4>{feature.detail && <p>{feature.detail}</p>}</article>)}</div></div><aside className="detail-at-glance"><h3>At a glance</h3><dl>{[["Genre", game.genre], ["Developer", game.developer], ["Released", game.year], ["Difficulty", game.difficulty], ["Game style", game.subgenre]].map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl></aside></div><GameTrailer game={game} /><div className="detail-gallery" aria-label={`${game.title} gameplay gallery`}>{(isMinecraft ? [
            { src: "/game-covers/official/minecraft-hero.webp", caption: "Minecraft gameplay screenshot 1" },
            { src: "/game-covers/official/minecraft-preview.webp", caption: "Minecraft gameplay screenshot 2" },
            { src: "/game-covers/official/minecraft-preview-2.webp", caption: "Minecraft gameplay screenshot 3" },
          ] : [
            { src: `/game-covers/official/${game.slug}-hero.webp`, caption: `${game.title} gameplay screenshot 1` },
            { src: `/game-covers/official/${game.slug}-preview.webp`, caption: `${game.title} gameplay screenshot 2` },
            { src: `/game-covers/official/${game.slug}-preview-2.webp`, caption: `${game.title} gameplay screenshot 3` },
          ]).map(({ src, caption }) => <figure key={src}><div><Image src={src} alt={caption} fill sizes="(max-width: 580px) 260px, 500px" /></div><figcaption>{caption}</figcaption></figure>)}</div></>}
          {tab === "Gameplay" && <TabText title="How it plays" text={game.gameplay} />}
          {tab === "Tips" && <section className="guide-section"><div className="guide-section-head"><div><span className="eyebrow">FIELD NOTES</span><h3>Tips &amp; tricks</h3><p>A few things to know before your next session.</p></div><span className="guide-count">{game.tips.length + tips.length} tips</span></div><ol className="guide-tips">{game.tips.map((tip, index) => <li key={`guide-${index}`}><span className="guide-tip-number">{String(index + 1).padStart(2, "0")}</span><p>{tip}</p></li>)}</ol>{tips.length > 0 && <div className="guide-player-guides"><h4>Player guides</h4>{tips.map((tip) => <article className="guide-resource" key={tip.id}><div><h4>{tip.title}</h4><p>{tip.description}</p><small>{tip.channel}{tip.duration ? ` · ${tip.duration}` : ""}</small></div>{tip.youtubeUrl && <a className="guide-action" href={tip.youtubeUrl} rel="noreferrer" target="_blank">Watch guide <Icon name="external" size={15} /></a>}</article>)}</div>}</section>}
          {tab === "Verdict" && <section className="guide-section"><div className="guide-section-head"><div><span className="eyebrow">SAMPLE EDITORIAL</span><h3>GameThread verdict</h3><p>Our take on {game.title}.</p></div></div><div className="guide-verdict-layout"><figure className="guide-quote"><Icon name="book" size={24} /><blockquote>{game.verdict}</blockquote><figcaption>GameThread · Sample editorial</figcaption></figure><aside className="guide-score"><span className="eyebrow">LIBRARY RATING</span><p><strong>{game.rating.toFixed(1)}</strong><span>/ 5</span></p><span className="stars" aria-label={`${game.rating} out of 5 editorial stars`}>{"★".repeat(game.rating)}{"☆".repeat(5 - game.rating)}</span><small>Editorial rating</small></aside></div><div className="guide-community-invite"><div><h4>What do other players think?</h4><p>Explore player verdicts, or add your own perspective.</p></div><Link className="guide-action" href={`/community?game=${encodeURIComponent(game.title)}&type=Verdict`} onNavigate={(event) => { event.preventDefault(); onNavigate(`/community?game=${encodeURIComponent(game.title)}&type=Verdict`) }}>Player verdicts <Icon name="arrow" size={16} /></Link></div></section>}
          {tab === "Help & Questions" && <GuideDiscussions game={game} type="Question" onNavigate={onNavigate} />}
          {tab === "Community Verdicts" && <GuideDiscussions game={game} type="Verdict" onNavigate={onNavigate} />}
          {tab === "Servers" && <section className="guide-section"><div className="guide-section-head"><div><span className="eyebrow">PLAY TOGETHER</span><h3>A world for your crew</h3><p>Explore a hosting preview for {game.title}. No real server is created.</p></div></div><div className="guide-hosting"><div className="guide-hosting-copy"><span className="guide-host-icon"><Icon name="server" size={28} /></span><h4>Your game. Your people.</h4><p>Try a sample plan and server configuration stored in this browser.</p><Link className="guide-action guide-action-primary" href="/server-hosting" onNavigate={(event) => { event.preventDefault(); onNavigate("/server-hosting") }}>View hosting plans <Icon name="arrow" size={17} /></Link></div><dl className="guide-hosting-features"><div><dt><Icon name="game" />A world of your own</dt><dd>Choose your game, plan, and player capacity.</dd></div><div><dt><Icon name="shield" />Room to experiment</dt><dd>Mod support and backups are concepts only.</dd></div><div><dt><Icon name="server" />One place to manage it</dt><dd>Try simulated server controls in your dashboard.</dd></div></dl></div></section>}
        </div>
        <div className="modal-footer">
          <span className={`status ${game.status === "Available" ? "online" : "checked"}`}><span className="detail-status-dot" />{game.status}</span>
          <p>Opens the official publisher website</p>
          <a className="button checkout" href={game.officialWebsite} rel="noreferrer" target="_blank">Visit official site <Icon name="external" size={15} /></a>
        </div>
      </section>
    </div>
  )
}

function TabText({ text, title }: { text: string; title: string }) {
  return <div><h3>{title}</h3>{text.split("\n\n").map(paragraph => <p className="lead" key={paragraph}>{paragraph}</p>)}</div>
}

function PlayerCard({id,name}:{id:string;name:string}) {
  const {users,currentUser,communityPosts}=useVG()
  const member=currentUser?.id===id?currentUser:users.find(user=>user.id===id)
  const profile=member?.profile
  return <details className="gt-player-card"><summary>{profile?.displayName || name}</summary><div>
    <strong>@{member?.username || name}</strong>
    {profile && <><p>{profile.presence==="Invisible"?"Offline":profile.presence || "Online"}</p>{profile.bio && <p>{profile.bio}</p>}{profile.status && <p>{profile.status}</p>}{profile.playing && profile.presence!=="Invisible" && <p>Playing {profile.playing}</p>}</>}
    <small>{communityPosts.filter(p=>p.authorId===id && p.status==="Published").length} community posts</small>
  </div></details>
}

function GuideDiscussions({ game, type, onNavigate }: { game: GameView; type: "Question" | "Verdict"; onNavigate: (href: string) => void }) {
  const { communityPosts } = useVG()
  const posts = communityPosts.filter(post => post.game === game.title && post.type === type && post.status === "Published").sort((a, b) => b.score - a.score).slice(0, 3)
  const href = `/community?game=${encodeURIComponent(game.title)}&type=${type}`
  return <section className="guide-section"><div className="guide-section-head"><div><span className="eyebrow">{type === "Question" ? "PLAYER HELP" : "FROM THE COMMUNITY"}</span><h3>{type === "Question" ? "Help & questions" : "Player verdicts"}</h3><p>{type === "Question" ? `Find a little guidance for your next step in ${game.title}.` : `See how other players experience ${game.title}.`}</p></div><Link className="guide-action" href={href} onNavigate={(event) => { event.preventDefault(); onNavigate(href) }}>{type === "Question" ? "Browse questions" : "Browse verdicts"}<Icon name="arrow" size={16} /></Link></div><div className="guide-discussions">{posts.length ? posts.map(post => <article className="guide-discussion" key={post.id}><div className="guide-discussion-author"><CommunityAvatar name={post.author} /><div><strong>{post.author}</strong><small>{post.solved ? "Solved question" : type === "Verdict" ? "Player perspective" : "Community question"}</small></div>{post.solved && <span className="guide-solved"><Icon name="check" size={14} />Solved</span>}</div><h4><Link href={`${href}&post=${encodeURIComponent(post.id)}`} onNavigate={(event) => { event.preventDefault(); onNavigate(`${href}&post=${encodeURIComponent(post.id)}`) }}>{post.title}<Icon name="arrow" size={17} /></Link></h4><p>{post.body}</p><footer><span><Icon name="up" size={15} />{post.score} {post.authorId.startsWith("demo_") ? "demo votes" : "votes"}</span><span><Icon name="message" size={15} />{post.comments.length} {post.comments.length === 1 ? "reply" : "replies"}</span>{post.authorId.startsWith("demo_") && <span>Sample discussion</span>}</footer></article>) : <div className="guide-empty"><span className="guide-host-icon"><Icon name={type === "Question" ? "message" : "book"} size={25} /></span><h4>{type === "Question" ? "A little help starts with a question" : "Your perspective belongs here"}</h4><p>{type === "Question" ? `No questions for ${game.title} yet. Visit the community to start a conversation.` : `No player verdicts for ${game.title} yet. Share what you loved, and what you would change.`}</p><Link className="guide-action" href={href} onNavigate={(event) => { event.preventDefault(); onNavigate(href) }}>Open community <Icon name="arrow" size={16} /></Link></div>}</div></section>
}

function CommunityAvatar({ name }: { name: string }) {
  const hue = Array.from(name).reduce((sum, char) => sum + char.charCodeAt(0), 0) % 360
  return <span className="campfire-avatar" style={{ background: `linear-gradient(145deg, hsl(${hue} 26% 42%), hsl(${hue} 23% 19%))` }} aria-hidden="true">{name.slice(0, 2).toUpperCase()}</span>
}

function Community({ games, query, runIfAccount, requestLogin, speak, notify }: {
  games: GameView[]
  query: string
  runIfAccount: (action: () => void) => boolean
  requestLogin: () => void
  speak: (text?: string) => void
  notify: (message: string) => void
}) {
  const { communityPosts, currentUser, createCommunityPost, addCommunityComment, voteCommunityPost, addReport } = useVG()
  const [sort, setSort] = useState<"Hot" | "New" | "Top">("Hot")
  const [search, setSearch] = useState("")
  const communityParams = new URLSearchParams(query)
  const [selectedId, setSelectedId] = useState<string | null>(communityParams.get("post"))
  const [gameFilter, setGameFilter] = useState(games.some(game => game.title === communityParams.get("game")) ? communityParams.get("game")! : "All games")
  const [typeFilter, setTypeFilter] = useState(["Question", "Verdict", "Guide", "Discussion"].includes(communityParams.get("type") ?? "") ? communityParams.get("type")! : "All types")
  const communityQuery = query
  useEffect(() => {
    const params = new URLSearchParams(communityQuery)
    const game = params.get("game")
    const type = params.get("type")
    setGameFilter(games.some((item) => item.title === game) ? game! : "All games")
    setTypeFilter(["Question", "Verdict", "Guide", "Discussion"].includes(type ?? "") ? type! : "All types")
    setSelectedId(params.get("post"))
  }, [communityQuery, games])
  const [savedPosts, setSavedPosts] = useState<string[]>([])
  const [joinedGames, setJoinedGames] = useState<string[]>([])
  const accountRef = useRef(currentUser?.id || "guest")
  accountRef.current = currentUser?.id || "guest"
  const readPreferences = (): { savedPosts: string[]; joinedGames: string[] } => {
    try {
      const prefs = JSON.parse(localStorage.getItem("vg_campfire_preferences") || "{}")[accountRef.current] || {}
      return { savedPosts: Array.isArray(prefs.savedPosts) ? prefs.savedPosts : [], joinedGames: Array.isArray(prefs.joinedGames) ? prefs.joinedGames : [] }
    } catch { return { savedPosts: [], joinedGames: [] } }
  }
  useEffect(() => {
    try {
      const prefs = JSON.parse(localStorage.getItem("vg_campfire_preferences") || "{}")[currentUser?.id || "guest"] || {}
      setSavedPosts(Array.isArray(prefs.savedPosts) ? prefs.savedPosts : [])
      setJoinedGames(Array.isArray(prefs.joinedGames) ? prefs.joinedGames : [])
    } catch { setSavedPosts([]); setJoinedGames([]) }
  }, [currentUser?.id])
  const savePreferences = (posts: string[], joined: string[]) => {
    try {
      const prefs = JSON.parse(localStorage.getItem("vg_campfire_preferences") || "{}")
      prefs[accountRef.current] = { savedPosts: posts, joinedGames: joined }
      localStorage.setItem("vg_campfire_preferences", JSON.stringify(prefs))
    } catch { notify("Your browser could not save this preference.") }
  }
  const togglePostSave = (id: string) => runIfAccount(() => {
    const prefs = readPreferences()
    const next = prefs.savedPosts.includes(id) ? prefs.savedPosts.filter(item => item !== id) : [...prefs.savedPosts, id]
    setSavedPosts(next); setJoinedGames(prefs.joinedGames); savePreferences(next, prefs.joinedGames)
    notify(next.includes(id) ? "Discussion saved in this browser." : "Discussion removed from saved posts.")
  })
  const toggleCommunity = (game: string) => runIfAccount(() => {
    const prefs = readPreferences()
    const next = prefs.joinedGames.includes(game) ? prefs.joinedGames.filter(item => item !== game) : [...prefs.joinedGames, game]
    setJoinedGames(next); setSavedPosts(prefs.savedPosts); savePreferences(prefs.savedPosts, next)
    notify(next.includes(game) ? `You joined the ${game} demo community.` : `You left the ${game} demo community.`)
  })
  const [composerOpen, setComposerOpen] = useState(false)
  const [reportTarget, setReportTarget] = useState<{ type: "Post" | "Comment"; subject: string; targetId: string; postId: string } | null>(null)
  const [reportReason, setReportReason] = useState("Spam or self-promotion")
  const [postType, setPostType] = useState<"Question" | "Verdict" | "Guide" | "Discussion">("Question")
  const [postGame, setPostGame] = useState(games[0]?.title ?? "Minecraft")
  const [postTitle, setPostTitle] = useState("")
  const [postBody, setPostBody] = useState("")
  const [commentDrafts, setCommentDrafts] = useState<Record<string, string>>({})
  const commentBody = selectedId ? commentDrafts[selectedId] ?? "" : ""
  const [error, setError] = useState("")
  const [submitting, setSubmitting] = useState(false)
  const visiblePosts = useMemo(() => {
    const query = search.trim().toLowerCase()
    const posts = communityPosts.filter((post) => post.status === "Published" && (gameFilter === "All games" || post.game === gameFilter) && (typeFilter === "All types" || (typeFilter === "Saved posts" ? savedPosts.includes(post.id) : post.type === typeFilter)) && (!query || (post.title + " " + post.body + " " + post.game + " " + post.author).toLowerCase().includes(query)))
    const age = (post: VGCommunityPost) => Math.max(0.5, (Date.now() - new Date(post.createdAt).getTime()) / 3600000)
    return [...posts].sort((a, b) => {
      const difference = sort === "New"
        ? new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        : sort === "Top" ? b.score - a.score : b.score / Math.pow(age(b), 1.2) - a.score / Math.pow(age(a), 1.2)
      return difference || new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    })
  }, [communityPosts, search, sort, gameFilter, typeFilter, savedPosts])
  const communityGames = games.filter(game => ["minecraft", "terraria", "hades", "hollow-knight"].includes(game.slug))
  const publishedPosts = communityPosts.filter(post => post.status === "Published")
  const trendingPosts = [...publishedPosts].sort((a, b) => b.score - a.score).slice(0, 3)
  const authors = Array.from(new Set(publishedPosts.map(post => post.author))).slice(0, 6)
  const selectedPost = communityPosts.find((post) => post.id === selectedId && post.status === "Published") ?? null
  const openComposer = () => runIfAccount(() => { setError(""); setComposerOpen(true) })
  const openReport = (target: { type: "Post" | "Comment"; subject: string; targetId: string; postId: string }) => {
    setSelectedId(null)
    runIfAccount(() => { setReportReason("Spam or self-promotion"); setError(""); setReportTarget(target) })
  }
  const submitPost = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!postTitle.trim() || postBody.length > 300) {
      setError("Add a title and keep details within 300 characters.")
      return
    }
    setSubmitting(true)
    const post = createCommunityPost({ type: postType, game: postGame, title: postTitle, body: postBody })
    setSubmitting(false)
    if (!post) { setError("We couldn’t save that post. Please try again."); return }
    setComposerOpen(false)
    setPostTitle("")
    setPostBody("")
    setSelectedId(post.id)
    notify("Your post is live in this demo.")
  }
  const submitComment = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!selectedPost || commentBody.trim().length < 2) { setError("Write a short reply before posting."); return }
    if (!currentUser) {
      setSelectedId(null)
      setError("")
      requestLogin()
      return
    }
    runIfAccount(() => {
      if (!addCommunityComment(selectedPost.id, commentBody)) { setError("We couldn’t add that reply. Please try again."); return }
      setCommentDrafts((drafts) => ({ ...drafts, [selectedPost.id]: "" }))
      setError("")
      notify("Reply added.")
    })
  }
  const submitReport = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!reportTarget || !currentUser) return
    addReport({ ...reportTarget, subject: reportTarget.subject.slice(0, 140), reason: reportReason, reporter: currentUser.profile.displayName || currentUser.username, reporterId: currentUser.id })
    setReportTarget(null)
    notify("Report sent to the demo moderation queue.")
  }

  return (
    <main className="content-wrap page-main campfire-page" id="main-content">
      <section className="campfire-banner" aria-label="Welcome to the community">
        <Image src="/game-covers/official/minecraft-feature-1.webp" alt="" fill sizes="(max-width: 800px) 1200px, 100vw" loading="eager" fetchPriority="high" />
        <div className="campfire-banner-copy"><span className="eyebrow">COMMUNITY</span><h1>Good games.<br />Better company.</h1><p>Ask, share, and find your people.</p><button className="button primary" onClick={openComposer} type="button"><Icon name="plus" />Create post</button></div>
      </section>
      <nav className="campfire-game-nav" aria-label="Game communities">
        <button className={gameFilter === "All games" ? "active" : ""} onClick={() => setGameFilter("All games")} aria-pressed={gameFilter === "All games"} type="button"><Icon name="grid" size={21} /><strong>All games</strong></button>
        {communityGames.map(game => <button className={gameFilter === game.title ? "active" : ""} key={game.id} onClick={() => setGameFilter(game.title)} aria-pressed={gameFilter === game.title} type="button"><Image src={game.cover} alt="" width={44} height={44} /><span><strong>{game.title}</strong><small>{publishedPosts.filter(post => post.game === game.title).length} demo discussions</small></span></button>)}
      </nav>
      <div className="campfire-layout">
        <section className="campfire-feed" aria-label="Community posts">
          <header className="campfire-feed-heading"><div><h2>Community</h2><p>Discussions, tips, builds, and more from the GameThread community.</p></div><button className="button checkout" onClick={openComposer} type="button"><Icon name="plus" />Create post</button></header>
          <label className="search-field campfire-search"><Icon name="search" size={22} /><span className="sr-only">Search community</span><input onChange={(event) => setSearch(event.target.value)} placeholder="Search discussions, guides, or members…" type="search" value={search} /></label>
          <div className="campfire-filters">
            <div className="campfire-sort" aria-label="Sort community posts">{(["Hot", "New", "Top"] as const).map((item) => <button aria-pressed={sort === item} className={sort === item ? "active" : ""} key={item} onClick={() => setSort(item)} type="button"><Icon name={item === "Hot" ? "flame" : item === "New" ? "plus" : "up"} size={18} />{item}</button>)}</div>
            <div className="campfire-filter-selects"><label><span className="sr-only">Filter discussions by game</span><select value={gameFilter} onChange={event => setGameFilter(event.target.value)}><option>All games</option>{games.map(game => <option key={game.id}>{game.title}</option>)}</select></label><label><span className="sr-only">Filter discussions by type</span><select value={typeFilter} onChange={event => setTypeFilter(event.target.value)}>{["All types", "Question", "Discussion", "Guide", "Verdict", "Saved posts"].map(type => <option key={type}>{type}</option>)}</select></label></div>
          </div>
          <p className="sr-only" role="status">{visiblePosts.length} discussions shown</p>
          {visiblePosts.length === 0 ? <div className="saved-empty" role="status"><h2>No posts match this view</h2><p>Try another filter, or start a discussion for the community.</p><button className="button secondary" onClick={() => { setSearch(""); setSort("Hot"); setGameFilter("All games"); setTypeFilter("All types") }} type="button">Clear filters</button><button className="button primary" onClick={openComposer} type="button">Create a post</button></div> : visiblePosts.map(post => (
            <article className="campfire-post" key={post.id}>
              <div className="campfire-author"><CommunityAvatar name={post.author} /><div><PlayerCard id={post.authorId} name={post.author}/>{post.plus && <small className="plus-badge">PLUS</small>}<span> · {formatRelativeTime(post.createdAt)}</span><div className="campfire-post-labels"><span className="campfire-game-label">{post.game}</span><span>{post.type}</span>{post.solved && <span className="campfire-solved"><Icon name="check" size={12} />Solved</span>}</div></div></div>
              <div className="campfire-post-body"><div><h3><button onClick={() => { setSelectedId(post.id); setError("") }} type="button">{post.title}</button></h3><p>{post.body}</p></div>{post.game === "Minecraft" && post.title.toLowerCase().includes("diamond") && <button className="campfire-post-thumbnail" onClick={() => setSelectedId(post.id)} aria-label="Open diamond mining discussion" type="button"><Image src="/community/diamond-cave.webp" alt="Diamond ore in a torch-lit Minecraft cave" fill sizes="140px" /></button>}</div>
              <footer className="campfire-post-footer"><Vote count={post.score} value={currentUser ? post.votes[currentUser.id] : undefined} onVote={direction => runIfAccount(() => voteCommunityPost(post.id, direction))} /><button onClick={() => { setSelectedId(post.id); setError("") }} type="button"><Icon name="message" />{post.comments.length} comments</button><button aria-pressed={savedPosts.includes(post.id)} onClick={() => togglePostSave(post.id)} type="button"><Icon name="bookmark" />{savedPosts.includes(post.id) ? "Saved" : "Save"}</button><details className="campfire-post-menu"><summary aria-label={`More actions for ${post.title}`}>···</summary><div><button onClick={event => { event.currentTarget.closest("details")?.removeAttribute("open"); speak(post.title + ". " + post.body) }} type="button"><Icon name="play" size={15} />Read aloud</button><button onClick={event => { event.currentTarget.closest("details")?.removeAttribute("open"); openReport({ type: "Post", subject: post.title, targetId: post.id, postId: post.id }) }} type="button"><Icon name="alert" size={15} />Report post</button></div></details></footer>
            </article>
          ))}
          <p className="campfire-demo-note">You’re exploring a local demo. Discussions, votes, and memberships are saved in this browser.</p>
        </section>
        <aside className="campfire-sidebar" aria-label="Community highlights">
          <section className="campfire-panel"><h2>This week’s conversations</h2><div className="campfire-scene"><Image src="/community/campfire.webp" alt="Friends gathered around a campfire in a block-built world" fill sizes="(max-width: 800px) 100vw, 340px" /></div><div className="campfire-trending">{trendingPosts.map(post => <button key={post.id} onClick={() => setSelectedId(post.id)} type="button"><Icon name="up" size={17} /><span>{post.title}</span><small><Icon name="message" size={14} />{post.comments.length}</small></button>)}</div></section>
          <section className="campfire-panel campfire-guidelines"><h2><Icon name="shield" size={22} />Community guidelines</h2><ol>{["Be respectful and kind.", "Keep discussions game-related.", "No harassment or personal attacks.", "Avoid spam and unmarked spoilers.", "Use clear titles and the right post type."].map(rule => <li key={rule}>{rule}</li>)}</ol></section>
          <section className="campfire-panel"><h2><Icon name="game" size={22} />Game communities</h2><div className="campfire-communities">{communityGames.map(game => <div key={game.id}><button className="campfire-community-link" onClick={() => setGameFilter(game.title)} type="button"><Image src={game.cover} alt="" width={38} height={38} /><span><strong>{game.title}</strong><small>{publishedPosts.filter(post => post.game === game.title).length} demo discussions</small></span></button><button className="campfire-join" aria-pressed={joinedGames.includes(game.title)} onClick={() => toggleCommunity(game.title)} type="button">{joinedGames.includes(game.title) ? "Joined" : "Join"}</button></div>)}</div></section>
          <section className="campfire-panel"><h2><Icon name="user" size={20} />Around the campfire</h2><div className="campfire-members">{authors.map(author => <span title={author} key={author}><CommunityAvatar name={author} /></span>)}</div><p className="campfire-member-note">Meet the voices in this demo community.</p></section>
        </aside>
      </div>
      {selectedPost && <DemoDialog labelledBy="community-detail-title" className="community-post-detail" onClose={() => { setSelectedId(null); setError("") }}>
        <div className="demo-dialog-header"><div><span className="eyebrow">{selectedPost.type} · {selectedPost.game}</span><h2 id="community-detail-title">{selectedPost.title}</h2></div><button aria-label="Close discussion" className="close-button" onClick={() => setSelectedId(null)} type="button"><Icon name="close" /></button></div>
        <div className="demo-dialog-body"><div className="discussion-author"><CommunityAvatar name={selectedPost.author} /><div><strong>{selectedPost.author}</strong><span>{formatRelativeTime(selectedPost.createdAt)} · {selectedPost.game}</span></div><span className="discussion-author-label">Author</span></div>{selectedPost.body && <p className="lead">{selectedPost.body}</p>}
          <section className="community-comments" aria-label="Replies"><h3>Replies <span className="muted">({selectedPost.comments.length})</span></h3>
            {selectedPost.comments.length ? selectedPost.comments.map((comment) => <article className="community-comment" key={comment.id}><CommunityAvatar name={comment.author} /><div className="discussion-comment-content"><div className="discussion-comment-meta"><strong>{comment.author}</strong><small>{formatRelativeTime(comment.createdAt)}</small></div><p>{comment.body}</p><button className="text-button" onClick={() => openReport({ type: "Comment", subject: comment.body, targetId: comment.id, postId: selectedPost.id })} type="button">Report reply</button></div></article>) : <div className="discussion-empty"><Icon name="message" size={24}/><div><strong>Be the first to reply</strong><p>Share a thought and get the conversation going.</p></div></div>}
          </section>
        </div>
        <form className="discussion-composer" onSubmit={submitComment}><span className="discussion-composer-avatar" aria-hidden="true"><Icon name="user" size={20}/></span><label className="sr-only" htmlFor="discussion-reply">Write a reply</label><textarea id="discussion-reply" maxLength={600} onChange={(event) => { const value = event.target.value; setCommentDrafts((drafts) => ({ ...drafts, [selectedPost.id]: value })) }} placeholder="Write a reply…" required value={commentBody} /><button className="button primary" disabled={commentBody.trim().length < 2} type="submit">Reply</button>{error && <p className="demo-field-error" role="alert">{error}</p>}</form>
      </DemoDialog>}
      {composerOpen && <DemoDialog labelledBy="community-compose-title" className="community-compose" onClose={() => { setComposerOpen(false); setError("") }}>
        <div className="demo-dialog-header"><div><span className="eyebrow">COMMUNITY</span><h2 id="community-compose-title">Start a conversation</h2><p className="compose-intro">Share a question, a discovery, or your next great idea.</p></div><button aria-label="Close post form" className="close-button" onClick={() => setComposerOpen(false)} type="button"><Icon name="close" /></button></div>
        <form className="demo-form demo-dialog-body" onSubmit={submitPost}><div className="demo-form-grid"><label className="demo-field">Post type<select onChange={(event) => setPostType(event.target.value as typeof postType)} value={postType}><option>Question</option><option>Verdict</option><option>Guide</option><option>Discussion</option></select></label><label className="demo-field">Game<select onChange={(event) => setPostGame(event.target.value)} value={postGame}>{games.map((item) => <option key={item.id} value={item.title}>{item.title}</option>)}</select></label></div>
          <label className="demo-field">Title<input maxLength={120} onChange={(event) => setPostTitle(event.target.value)} placeholder="What would you like to discuss?" required value={postTitle} /></label><label className="demo-field"><span className="compose-details-label">Details <small>Optional</small></span><textarea aria-describedby="compose-character-count" maxLength={300} onChange={(event) => setPostBody(event.target.value)} placeholder="Add a little context, if you’d like." value={postBody} /><small className="compose-character-count" id="compose-character-count">{postBody.length} / 300 characters</small></label>
          {error && <p className="demo-field-error" role="alert">{error}</p>}<div className="demo-dialog-actions"><span className="muted">Be kind, useful, and spoiler-aware.</span><button className="button primary" disabled={submitting} type="submit">{submitting ? "Publishing…" : "Publish post"}</button></div>
        </form>
      </DemoDialog>}
      {reportTarget && <DemoDialog labelledBy="community-report-title" className="community-report" onClose={() => { setReportTarget(null); setError("") }}>
        <div className="demo-dialog-header"><div><span className="eyebrow">COMMUNITY SAFETY</span><h2 id="community-report-title">Report {reportTarget.type.toLowerCase()}</h2></div><button aria-label="Close report form" className="close-button" onClick={() => setReportTarget(null)} type="button"><Icon name="close" /></button></div>
        <form className="demo-form demo-dialog-body" onSubmit={submitReport}><p className="muted">This adds a sample report to the local moderation queue.</p><label className="demo-field">Reason<select onChange={(event) => setReportReason(event.target.value)} value={reportReason}><option>Spam or self-promotion</option><option>Harassment or abuse</option><option>Unmarked spoiler</option><option>Misleading or unsafe advice</option></select></label>{error && <p className="demo-field-error" role="alert">{error}</p>}<div className="demo-dialog-actions"><button className="button secondary" onClick={() => setReportTarget(null)} type="button">Cancel</button><button className="button primary" type="submit">Send report</button></div></form>
      </DemoDialog>}
    </main>
  )
}

function formatRelativeTime(value: string) {
  const elapsed = Math.max(0, Date.now() - new Date(value).getTime())
  if (elapsed < 60000) return "just now"
  if (elapsed < 3600000) return Math.floor(elapsed / 60000) + "m ago"
  if (elapsed < 86400000) return Math.floor(elapsed / 3600000) + "h ago"
  return Math.floor(elapsed / 86400000) + "d ago"
}

function Vote({ count, value, onVote }: { count: number; value?: 1 | -1; onVote?: (direction: 1 | -1) => void }) {
  return <div className="vote"><button aria-label="Upvote" aria-pressed={value === 1} disabled={!onVote} onClick={() => onVote?.(1)} type="button"><Icon name="up" size={17} /></button><strong>{count}</strong><button aria-label="Downvote" aria-pressed={value === -1} className="down" disabled={!onVote} onClick={() => onVote?.(-1)} type="button"><Icon name="up" size={17} /></button></div>
}

function Hosting({ games, runIfAccount }: { games: GameView[]; runIfAccount: (action: () => void) => boolean }) {
  const { currentUser, purchaseServer, settings } = useVG()
  const hostingGames = games.filter((item) => item.hostingAllowed)
  const plans = [{ name: "Starter", slots: 10, ram: 2, price: 199, specs: "2 GB RAM" }, { name: "Standard", slots: 25, ram: 4, price: 399, specs: "4 GB RAM" }, { name: "Pro", slots: 50, ram: 8, price: 799, specs: "8 GB RAM" }]
  const [game, setGame] = useState(hostingGames[0]?.title ?? "Minecraft")
  const [region, setRegion] = useState("Manila")
  const [plan, setPlan] = useState("Standard")
  const [serverName, setServerName] = useState("My Minecraft world")
  const [method, setMethod] = useState<"GCash" | "Maya" | "Card">("GCash")
  const [requestOpen, setRequestOpen] = useState(false)
  const [error, setError] = useState("")
  const [complete, setComplete] = useState(false)
  const [receipt, setReceipt] = useState("")
  const [busy, setBusy] = useState(false)
  const selectedGame = hostingGames.find((item) => item.title === game) ?? hostingGames[0]
  const heroArtwork = featuredArtworkPath(selectedGame?.slug ?? "minecraft", 0)
  const [heroLayers, setHeroLayers] = useState(() => ({ current: heroArtwork, previous: "" }))
  const requestedArtwork = useRef(heroArtwork)
  requestedArtwork.current = heroArtwork

  const showHeroArtwork = (artwork: string) => {
    if (requestedArtwork.current !== artwork) return
    setHeroLayers((layers) => layers.current === artwork ? layers : { current: artwork, previous: layers.current })
  }

  const selectHostingGame = (title: string) => {
    const selected = hostingGames.find((item) => item.title === title)
    if (!selected) return
    const artwork = featuredArtworkPath(selected.slug, 0)
    requestedArtwork.current = artwork
    setGame(title)
    setServerName("My " + title + " world")
    if (heroLayers.previous === artwork) showHeroArtwork(artwork)
  }
  const selectedPlan = plans.find((item) => item.name === plan) ?? plans[1]
  const discount = settings.tierRules.find((rule) => rule.name === currentUser?.tier)?.hostingDiscount ?? 0
  const total = Math.round(selectedPlan.price * (1 - discount / 100) * 100) / 100
  const submitRequest = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (serverName.trim().length < 3) { setError("Use at least 3 characters for the server name."); return }
    setBusy(true)
    const transaction = purchaseServer({ name: serverName.trim(), game, region, plan, price: selectedPlan.price, maxPlayers: selectedPlan.slots, specs: selectedPlan.specs, method })
    setBusy(false)
    if (!transaction) { setError("The demo request could not be saved. Please sign in and try again."); return }
    setReceipt(transaction.receiptNo)
    setComplete(true)
    setError("")
  }
  return <main className="hosting-showcase" id="main-content">
    <section className="hosting-hero">
      {[...new Set([heroLayers.previous, heroLayers.current, heroArtwork])].filter(Boolean).map((artwork) => (
        <Image
          alt=""
          className="hosting-hero-art"
          data-layer={artwork === heroLayers.current ? "current" : artwork === heroLayers.previous ? "previous" : "pending"}
          fill
          key={artwork}
          loading="eager"
          onLoad={() => showHeroArtwork(artwork)}
          quality={85}
          sizes="100vw"
          src={artwork}
        />
      ))}
      <div className="hosting-grid"><div><span className="eyebrow">PLAY TOGETHER. STAY IN CONTROL.</span><h1>Preview a world for your crew.</h1><p>Explore a simulated server setup for selected games, including example backups and controls.</p><a className="button checkout" href="#plans">Build your server <Icon name="arrow" size={16} /></a><small>Hosting is a preview. It does not start a real game server.</small></div><div className="hosting-visual"><Icon name="server" size={80} /><strong>99.9%</strong><span>sample uptime target</span></div></div></section>
    <section className="content-wrap hosting-content"><div className="game-strip">{hostingGames.map((item) => <button aria-pressed={game === item.title} className={game === item.title ? "hosting-game active" : "hosting-game"} key={item.id} onClick={() => selectHostingGame(item.title)} type="button"><span className="hosting-thumb"><Image alt={item.coverAlt} className="cover-image" fill sizes="220px" src={item.cover} /></span><strong>{item.title}</strong><small>Hosting preview</small></button>)}</div>
      <div className="config-panel" id="plans"><div className="section-heading"><div><span className="eyebrow">CONFIGURE YOUR PREVIEW</span><h2>Choose a {game} server</h2></div><span className="demo-badge">DEMO</span></div>
        <div className="config-row"><label>Game<select onChange={(event) => selectHostingGame(event.target.value)} value={game}>{hostingGames.map((item) => <option key={item.id}>{item.title}</option>)}</select></label><label>Region<select onChange={(event) => setRegion(event.target.value)} value={region}><option>Manila</option><option>Singapore</option><option>Tokyo</option></select></label></div>
        <div className="plan-grid">{plans.map((item) => <button aria-pressed={plan === item.name} className={plan === item.name ? "hosting-plan selected" : "hosting-plan"} key={item.name} onClick={() => setPlan(item.name)} type="button">{item.name === "Standard" && <span className="popular">EXAMPLE PLAN</span>}<Icon name="server" /><h3>{item.name}</h3><div className="price">P{item.price}<small>/month</small></div><ul><li><Icon name="check" size={14} /> {item.slots} player slots</li><li><Icon name="check" size={14} /> {item.ram} GB RAM</li><li><Icon name="check" size={14} /> Daily backup demo</li><li><Icon name="check" size={14} /> Mod support preview</li></ul></button>)}</div>
        <div className="request-panel"><div><span className="eyebrow">REQUEST SUMMARY</span><strong>{game} · {plan} · {region}</strong><small>{discount ? discount + "% member discount · " : ""}Demo only. No real payment or server.</small></div><button className="button checkout" onClick={() => runIfAccount(() => { setError(""); setComplete(false); setRequestOpen(true) })} type="button">Review request <Icon name="arrow" size={15} /></button></div>
      </div>
    </section>
    {requestOpen && <DemoDialog labelledBy="hosting-review-title" className="hosting-request" onClose={() => { setRequestOpen(false); setComplete(false); setError("") }}>
      <div className="demo-dialog-header"><div><span className="eyebrow">DEMO SERVER HOSTING</span><h2 id="hosting-review-title">{complete ? "Request confirmed" : "Review your server"}</h2></div><button aria-label="Close request" className="close-button" onClick={() => { setRequestOpen(false); setComplete(false) }} type="button"><Icon name="close" /></button></div>
      {complete ? <div className="demo-dialog-body"><p className="lead">Your demo server is in the local My Servers list.</p><div className="summary-box"><span><small>Server</small><strong>{serverName}</strong></span><span><small>Region</small><strong>{region}</strong></span><span><small>Demo receipt</small><strong>{receipt}</strong></span><span><small>Estimated monthly total</small><strong>P{total.toLocaleString()}</strong></span></div><p className="demo-note">No payment was processed and no real server was created.</p><div className="demo-dialog-actions"><Link className="button primary" href="/my-servers">Open My Servers <Icon name="arrow" size={15} /></Link><button className="button secondary" onClick={() => { setRequestOpen(false); setComplete(false) }} type="button">Done</button></div></div> :
        <form className="demo-form demo-dialog-body" onSubmit={submitRequest}><label className="demo-field">Server name<input maxLength={40} minLength={3} onChange={(event) => setServerName(event.target.value)} placeholder="Name your world" required value={serverName} /></label>
          <div className="summary-box"><span><small>Game</small><strong>{game}</strong></span><span><small>Plan &amp; slots</small><strong>{plan} · {selectedPlan.slots}</strong></span><span><small>Region</small><strong>{region}</strong></span><span><small>Monthly demo total</small><strong>P{total.toLocaleString()}</strong></span></div>
          <label className="demo-field">Demo checkout method<select onChange={(event) => setMethod(event.target.value as typeof method)} value={method}><option value="GCash">GCash preview</option><option value="Maya">Maya preview</option><option value="Card">Card preview</option></select></label>{error && <p className="demo-field-error" role="alert">{error}</p>}
          <div className="demo-dialog-actions"><span className="muted">Nothing is charged.</span><button className="button primary" disabled={busy} type="submit">{busy ? "Saving demo request…" : "Confirm demo request"}</button></div>
        </form>}
    </DemoDialog>}
  </main>
}

function Pricing({ runIfAccount }: { runIfAccount: (action: () => void) => boolean }) {
  const { settings, currentUser, chooseFree } = useVG()
  const [yearly, setYearly] = useState(false)
  const [checkout, setCheckout] = useState<Tier | null>(null)
  const priceFor = (tier: Tier) => {
    const rule = settings.tierRules.find((item) => item.name === tier)
    return !rule || tier === "Free" ? "P0" : yearly ? "P" + rule.yearly.toLocaleString() + "/year" : "P" + rule.monthly.toLocaleString() + "/month"
  }
  const choose = (tier: Tier) => {
    if (tier === "Free") { runIfAccount(chooseFree); return }
    runIfAccount(() => setCheckout(tier))
  }
  return <main className="pricing-cinematic" id="main-content">
    <div className="pricing-head"><Image src="/game-covers/official/minecraft-feature-2.webp" alt="" fill sizes="100vw" priority /><div className="pricing-hero-copy"><span className="eyebrow">DEMO MEMBERSHIP PREVIEW</span><h1>More comfort. More community. Never less access.</h1><p>Explore free guides and local community features, plus sample membership plans. No payment is processed.</p></div></div>
      <div aria-label="Billing period" className="toggle"><button aria-pressed={!yearly} className={!yearly ? "active" : ""} onClick={() => setYearly(false)} type="button">Monthly</button><button aria-pressed={yearly} className={yearly ? "active" : ""} onClick={() => setYearly(true)} type="button">Yearly</button></div>
    <div className="pricing-grid"><Plan name="Free" price={priceFor("Free")} features={["Browse every guide", "Comment and ask questions", "Save up to 10 games", "Ad placement concept (not active)"]} selected={currentUser?.tier === "Free"} onChoose={() => choose("Free")} /><Plan featured name="Plus" price={priceFor("Plus")} features={["Ad-free concept", "Unlimited saves concept", "Plus profile badge", "Early guide access concept", "Demo hosting discount"]} selected={currentUser?.tier === "Plus"} onChoose={() => choose("Plus")} /><Plan name="Supporter" price={priceFor("Supporter")} features={["Everything in Plus", "Supporters wall concept", "Guide voting concept", "Supporter profile badge", "Demo hosting discount"]} selected={currentUser?.tier === "Supporter"} onChoose={() => choose("Supporter")} /></div>
    <div className="never-locked"><div><strong>The library stays open.</strong><p>Browsing, comments, questions, and verdicts are never locked behind payment.</p></div></div>
    {checkout && <DemoCheckout plan={checkout} yearly={yearly} onClose={() => setCheckout(null)} />}
  </main>
}

function Plan({ featured, features, name, onChoose, price, selected }: { featured?: boolean; features: string[]; name: Tier; onChoose: () => void; price: string; selected: boolean }) {
  return <article className={featured ? "price-card featured" : "price-card"}><div className="membership-plan-head"><Icon name={name === "Free" ? "game" : name === "Plus" ? "crown" : "heart"} size={30} /><div><h2>{name}</h2><p>{name === "Free" ? "Everything you need to take part." : "For players who want a cleaner, richer experience."}</p></div></div><div className="price">{price}</div><ul>{features.map((feature) => <li key={feature}><Icon name="check" size={15} />{feature}</li>)}</ul><button aria-pressed={selected} className={featured ? "button checkout full" : "button secondary full"} onClick={onChoose} type="button">{name === "Free" ? selected ? "Current plan" : "Choose Free" : selected ? "Current plan · Change billing" : "Choose " + name}</button>{featured && <span className="membership-popular">Featured demo plan</span>}</article>
}

function DemoCheckout({ onClose, plan, yearly }: { onClose: () => void; plan: Tier; yearly: boolean }) {
  const { settings, purchaseTier } = useVG()
  const [step, setStep] = useState(1)
  const [method, setMethod] = useState<"GCash" | "Maya" | "Card">("GCash")
  const [transaction, setTransaction] = useState<ReturnType<typeof purchaseTier>>(null)
  const [error, setError] = useState("")
  const rule = settings.tierRules.find((item) => item.name === plan)
  const price = rule ? yearly ? rule.yearly : rule.monthly : 0
  const finish = () => {
    if (transaction) { onClose(); return }
    const created = purchaseTier(plan, yearly, method)
    if (!created) { setError("The preview could not be completed. Please sign in again."); return }
    setTransaction(created)
    setError("")
    setStep(3)
  }
  return <DemoDialog labelledBy="checkout-title" className="checkout-modal" onClose={onClose}>
    <div className="demo-dialog-header"><div><span className="demo-badge">DEMO CHECKOUT</span><h2 id="checkout-title">{step < 3 ? step === 1 ? "Choose a demo method" : "Review subscription" : "Preview complete"}</h2></div><button aria-label="Close checkout" className="close-button" onClick={onClose} type="button"><Icon name="close" /></button></div>
    {step < 3 ? <div className="demo-dialog-body"><div className="stepper"><span className="done">1</span><i /><span className={step === 2 ? "done" : ""}>2</span><i /><span>3</span></div>
      {step === 1 ? <div className="method-list">{(["GCash", "Maya", "Card"] as const).map((item) => <button aria-pressed={method === item} className={method === item ? "selected" : ""} key={item} onClick={() => setMethod(item)} type="button"><span className="method-icon">{item === "Card" ? "C" : item.charAt(0)}</span><span><strong>{item === "Card" ? "Credit / debit card" : item}</strong><small>Demo payment method</small></span><span className="radio" /></button>)}</div> : <div className="summary-box"><span><small>Plan</small><strong>{plan}</strong></span><span><small>Billing</small><strong>{yearly ? "Yearly" : "Monthly"}</strong></span><span><small>Payment</small><strong>{method === "Card" ? "Credit / debit card" : method}</strong></span><span><small>Total preview</small><strong>P{price.toLocaleString()}</strong></span></div>}
      {error && <p className="demo-field-error" role="alert">{error}</p>}<button className="button checkout full" onClick={() => step === 1 ? setStep(2) : finish()} type="button">{step === 1 ? "Continue to review" : "Confirm demo subscription"}</button><p className="demo-note"><Icon name="alert" size={14} /> Demo only. No real charge will be made.</p>
    </div> : <div className="demo-dialog-body success-state"><span className="success-icon"><Icon name="check" size={34} /></span><h2>You&apos;re all set</h2><p>Your demo {plan} plan is active for this preview.</p><strong>Receipt {transaction?.receiptNo}</strong><p className="demo-note">No real payment was made.</p><div className="demo-dialog-actions"><Link className="button secondary" href="/profile">View profile</Link><button className="button primary" onClick={onClose} type="button">Done</button></div></div>}
  </DemoDialog>
}

function Profile({ games, editRequested, onEditorClose, runIfAccount, notify }: {
  onEditorClose: () => void
  editRequested: boolean
  games: GameView[]
  runIfAccount: (action: () => void) => boolean
  notify: (message: string) => void
}) {
  const { currentUser, communityPosts, transactions, updateProfile, settings } = useVG()
  const [editing, setEditing] = useState(editRequested)
  useEffect(() => { if (editRequested) setEditing(true) }, [editRequested])
  const [draft, setDraft] = useState<Profile>({ displayName: "", status: "", bio: "", avatar: "", banner: "#17324a", accent: "#2dd4bf", favoriteGames: [] })
  useEffect(() => { if (currentUser) setDraft(currentUser.profile) }, [currentUser?.id, currentUser?.profile])
  if (!currentUser) return <main className="content-wrap page-main" id="main-content"><div className="saved-empty"><h1>Your player profile</h1><p>Log in to see saved games, community activity, and your demo plan.</p><button className="button primary" onClick={() => runIfAccount(() => undefined)} type="button">Log in to view profile</button></div></main>

  const authoredPosts = communityPosts.filter((post) => post.authorId === currentUser.id)
  const personalTransactions = transactions.filter((item) => item.userId === currentUser.id).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
  const rule = settings.tierRules.find((item) => item.name === currentUser.tier)
  const savedGames = games.filter((game) => currentUser.savedGames.includes(game.id))
  const memberSince = new Date(currentUser.createdAt).toLocaleDateString(undefined, { year: "numeric", month: "long" })
  const setFavorite = (gameTitle: string, checked: boolean) => setDraft((profile) => ({ ...profile, favoriteGames: checked ? [...profile.favoriteGames, gameTitle] : profile.favoriteGames.filter((title) => title !== gameTitle) }))
  const closeEditor = () => {
    setEditing(false)
    onEditorClose()
  }
  const saveProfile = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    updateProfile({ ...draft, displayName: draft.displayName.trim(), status: draft.status.trim(), bio: draft.bio.trim() })
    closeEditor()
    notify("Profile updated in this demo.")
  }

  return <main className="profile-cinematic" id="main-content">
    <section className="profile-head"><Image src="/game-covers/official/minecraft-feature-1.webp" alt="" fill sizes="100vw" priority />
      <span className="avatar large" style={{ backgroundColor: currentUser.profile.banner, color: currentUser.profile.accent }}>{currentUser.profile.avatar || currentUser.profile.displayName.slice(0, 1)}</span>
      <div className="profile-identity"><h1>{currentUser.profile.displayName || currentUser.username} <small className="plan-badge">{currentUser.tier.toUpperCase()}</small></h1><p className="profile-meta"><span>@{currentUser.username}</span><span>{currentUser.profile.presence === "Invisible" ? "Offline" : currentUser.profile.presence || "Online"}</span>{currentUser.profile.playing && currentUser.profile.presence !== "Invisible" && <span>Playing {currentUser.profile.playing}</span>}<span>Member since {memberSince}</span><span>{currentUser.savedGames.length} saved {currentUser.savedGames.length === 1 ? "game" : "games"}</span></p>{currentUser.profile.status && <p className="profile-status">{currentUser.profile.status}</p>}{currentUser.profile.bio && <p className="profile-bio">{currentUser.profile.bio}</p>}</div>
      <button className="button secondary" onClick={() => setEditing(true)} type="button">Edit profile</button>
    </section>
    <div className="profile-grid">
      <section className="dashboard-card profile-main-card"><span className="eyebrow">MY ACTIVITY</span><h2>Your library life</h2>
        <div className="profile-activity-grid"><span className="profile-activity-stat"><strong>{authoredPosts.filter((post) => post.type === "Verdict").length}</strong><small>Verdicts</small></span><span className="profile-activity-stat"><strong>{authoredPosts.filter((post) => post.type === "Question").length}</strong><small>Questions</small></span><span className="profile-activity-stat"><strong>{currentUser.savedGames.length}</strong><small>Saved games</small></span><span className="profile-activity-stat"><strong>{authoredPosts.reduce((total, post) => total + post.comments.length, 0)}</strong><small>Replies</small></span></div>
        <h3>Saved games</h3>{savedGames.length ? <div className="list-stack">{savedGames.slice(0, 5).map((game) => <Link className="profile-saved-game" href="/?saved=1" key={game.id}><span className="profile-saved-art"><Image src={game.cover} alt="" fill sizes="(max-width: 700px) 100vw, 350px" /></span><span><strong>{game.title}</strong><small>{game.genre} · {game.difficulty}</small><p>{game.summary}</p></span></Link>)}</div> : <div className="empty-mini">No games saved yet. Save a guide to build your collection.</div>}
        <h3>Recent community posts</h3>{authoredPosts.length ? authoredPosts.slice(0, 3).map((post) => <div className="list-row" key={post.id}><span className="type-tag">{post.type}</span><strong>{post.title}</strong><small>{formatRelativeTime(post.createdAt)}</small></div>) : <div className="empty-mini">Your posts and replies will appear here.</div>}
      </section>
      <section className="dashboard-card" id="profile-billing"><span className="eyebrow">BILLING · DEMO</span><h2>Current plan</h2>
        <div className="billing-plan"><span>{currentUser.tier} · Demo</span><strong>{rule ? "P" + rule.monthly.toLocaleString() + "/mo preview" : "P0"}</strong></div>
        {currentUser.tierExpiresAt && <p className="muted">Demo plan expires {new Date(currentUser.tierExpiresAt).toLocaleDateString()}; it does not renew automatically.</p>}
        <p className="muted">This is a local preview. No payment is processed.</p><Link className="button checkout full" href="/pricing">Explore Gaming+</Link>
        <h3>Billing history</h3>{personalTransactions.length ? personalTransactions.map((item) => <article className="billing-record" key={item.id}><div className="billing-record-head"><strong>{item.item}</strong><span>{item.status} · Demo</span></div><div className="billing-record-total"><span>₱{item.total.toLocaleString()}</span><time dateTime={item.createdAt}>{new Date(item.createdAt).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })}</time></div><small className="billing-record-receipt">{item.receiptNo}</small></article>) : <div className="empty-mini">No demo purchases yet.</div>}
      </section>
    </div>
    {editing && <DemoDialog labelledBy="profile-edit-title" className="profile-edit-form" onClose={closeEditor}>
      <div className="demo-dialog-header"><div><span className="eyebrow">PLAYER PROFILE</span><h2 id="profile-edit-title">Edit your profile</h2></div><button aria-label="Close profile editor" className="close-button" onClick={closeEditor} type="button"><Icon name="close" /></button></div>
      <form className="demo-form demo-dialog-body" onSubmit={saveProfile}>
        <div className="demo-form-grid"><label className="demo-field">Display name<input maxLength={32} minLength={2} onChange={(event) => setDraft({ ...draft, displayName: event.target.value })} required value={draft.displayName} /></label><label className="demo-field">Avatar initials<input maxLength={2} onChange={(event) => setDraft({ ...draft, avatar: event.target.value.toUpperCase() })} value={draft.avatar} /></label></div>
        <label className="demo-field">Availability<select value={draft.presence || "Online"} onChange={e => setDraft({...draft, presence:e.target.value})}>{["Online","Away","Do not disturb","Invisible"].map(value => <option key={value}>{value}</option>)}</select></label>
        <label className="demo-field">Playing now<select value={draft.playing || ""} onChange={e => setDraft({...draft, playing:e.target.value})}><option value="">None</option>{games.map(g => <option key={g.slug}>{g.title}</option>)}</select></label>
        <label className="demo-field">Status<input maxLength={60} onChange={(event) => setDraft({ ...draft, status: event.target.value })} placeholder="What are you playing?" value={draft.status} /></label>
        <label className="demo-field">Bio<textarea maxLength={240} onChange={(event) => setDraft({ ...draft, bio: event.target.value })} placeholder="A little about your game tastes…" value={draft.bio} /></label>
        <div className="demo-form-grid"><label className="demo-field">Profile background<input onChange={(event) => setDraft({ ...draft, banner: event.target.value })} type="color" value={draft.banner} /></label><label className="demo-field">Accent<input onChange={(event) => setDraft({ ...draft, accent: event.target.value })} type="color" value={draft.accent} /></label></div>
        <fieldset className="favorite-games"><legend>Favorite games</legend><div className="demo-form-grid">{games.map((game) => <label key={game.id}><input checked={draft.favoriteGames.includes(game.title)} onChange={(event) => setFavorite(game.title, event.target.checked)} type="checkbox" /> {game.title}</label>)}</div></fieldset>
        <div className="demo-dialog-actions"><button className="button secondary" onClick={() => setEditing(false)} type="button">Cancel</button><button className="button primary" type="submit">Save profile</button></div>
      </form>
    </DemoDialog>}
  </main>
}

function MyServers({ notify }: { notify: (value: string) => void }) {
  const { currentUser, servers: allServers, updateServer } = useVG()
  const servers = allServers.filter((server) => server.ownerId === currentUser?.id)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [cancelId, setCancelId] = useState<string | null>(null)
  const [events, setEvents] = useState<string[]>([])
  const selected = servers.find((server) => server.id === selectedId) ?? servers[0] ?? null
  const provisioningKey = servers.filter((server) => server.status === "Provisioning").map((server) => server.id).join("|")
  useEffect(() => {
    if (!provisioningKey) return
    const ids = provisioningKey.split("|")
    const timer = window.setTimeout(() => ids.forEach((id) => updateServer(id, { status: "Running", uptime: "1 min" }, "Provisioning")), 1400)
    return () => window.clearTimeout(timer)
  }, [provisioningKey])
  const log = (message: string) => setEvents((current) => [(new Date()).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) + " " + message, ...current].slice(0, 5))
  const act = (server: VGServer, status: VGServer["status"], message: string) => {
    updateServer(server.id, { status, players: status === "Running" ? server.players : 0, uptime: status === "Running" ? server.uptime : "0 min" })
    log(message)
    notify(message + " (demo)")
  }
  const copyAddress = async (index: number) => {
    const address = "play.example.invalid:" + (25565 + index)
    try { await navigator.clipboard.writeText(address); notify("Demo address copied.") } catch { notify("Demo server address: " + address) }
  }
  const restoreBackup = (server: VGServer) => { log("Sample backup restored for " + server.name); notify("Demo backup restored. No world data was changed.") }
  const confirmCancel = () => {
    const server = servers.find((item) => item.id === cancelId)
    if (!server) return
    updateServer(server.id, { status: "Cancelled", players: 0, uptime: "0 min" })
    log(server.name + " marked cancelled")
    setCancelId(null)
    notify("Demo server marked cancelled.")
  }

  if (!currentUser) return <main className="content-wrap page-main" id="main-content"><div className="page-hero compact-hero"><div><span className="demo-badge">DEMO</span><h1>My Servers</h1><p>Log in to view server previews connected to your account.</p></div><Link className="button checkout" href="/server-hosting">Explore hosting</Link></div></main>
  return <main className="content-wrap page-main" id="main-content">
    <div className="page-hero compact-hero"><div><span className="demo-badge">DEMO</span><h1>My Servers</h1><p>Monitor and control your simulated worlds. No real game servers are created.</p></div><Link className="button checkout" href="/server-hosting">Add server</Link></div>
    {!servers.length ? <div className="saved-empty server-list-empty"><span className="saved-empty-icon"><Icon name="server" /></span><h2>No server previews yet</h2><p>Build a demo server from Hosting to see its status, player slots, and sample activity here.</p><Link className="button primary" href="/server-hosting">Configure a demo server <Icon name="arrow" size={15} /></Link></div> :
      <div className="server-list">
        {servers.map((server, index) => <article className={selected?.id === server.id ? "server-card is-active" : "server-card"} key={server.id}>
          <div className="server-icon"><Icon name="server" /></div>
          <div><span className={"status " + (server.status === "Running" ? "online" : server.status === "Provisioning" ? "starting" : "checked")}><Icon name={server.status === "Running" ? "check" : "clock"} size={13} /> {server.status}</span><h2>{server.name}</h2><p>{server.game} · {server.plan} · {server.region}</p></div>
          <div className="server-ip"><small>DEMO ADDRESS</small><strong>play.example.invalid:{25565 + index}</strong><button aria-label={"Copy demo address for " + server.name} onClick={() => void copyAddress(index)} type="button"><Icon name="copy" size={15} /></button></div>
          <div className="players"><strong>{server.players} / {server.maxPlayers}</strong><small>sample player slots</small></div>
          <div className="server-actions"><button className="button secondary" disabled={server.status === "Provisioning" || server.status === "Cancelled" || server.status === "Suspended"} onClick={() => act(server, server.status === "Running" ? "Stopped" : "Running", server.status === "Running" ? "Server stopped" : "Server started")} type="button">{server.status === "Running" ? "Stop" : "Start"}</button><button className="button secondary" disabled={server.status === "Provisioning" || server.status === "Cancelled" || server.status === "Suspended"} onClick={() => { updateServer(server.id, { status: "Provisioning" }); log("Restart requested for " + server.name); notify("Restarting demo server.") }} type="button">Restart</button><button className="button primary" onClick={() => { setSelectedId(server.id); document.getElementById("server-detail")?.scrollIntoView({ behavior: "smooth", block: "start" }) }} type="button">Manage</button><button className="text-button" disabled={server.status === "Cancelled"} onClick={() => setCancelId(server.id)} type="button">Cancel</button></div>
        </article>)}
        {selected && <section className="dashboard-card server-console-panel" id="server-detail"><div className="section-heading"><div><span className="eyebrow">SERVER DETAIL · DEMO</span><h2>{selected.name}</h2></div><span className={"status " + (selected.status === "Running" ? "online" : "checked")}>{selected.status}</span></div><div className="console"><span>[sample] Preview created in this browser.</span><span>[sample] {selected.game} · {selected.region} · {selected.plan}</span>{events.map((event, index) => <span className={index === 0 ? "console-live" : ""} key={event}>{event}</span>)}</div><div className="backup-row"><span><Icon name="shield" /><strong>Sample daily backup</strong></span><button className="button secondary" onClick={() => restoreBackup(selected)} type="button">Restore preview</button></div><p className="demo-inline-status">Status and controls only affect this local demo. Receipt {selected.receiptNo}.</p></section>}
      </div>}
    {cancelId && <DemoDialog labelledBy="cancel-server-title" className="server-cancel-dialog" onClose={() => setCancelId(null)}><div className="demo-dialog-header"><div><span className="eyebrow">CONFIRM ACTION</span><h2 id="cancel-server-title">Cancel this server preview?</h2></div><button aria-label="Close confirmation" className="close-button" onClick={() => setCancelId(null)} type="button"><Icon name="close" /></button></div><div className="demo-dialog-body"><p>This marks the server as cancelled in the demo history. No server is stopped and no payment is refunded.</p><div className="demo-dialog-actions"><button className="button secondary" onClick={() => setCancelId(null)} type="button">Keep server</button><button className="button primary" onClick={confirmCancel} type="button">Confirm cancellation</button></div></div></DemoDialog>}
  </main>
}

function SiteSettings({ contrast, lightMode, oledMode, setOledMode, onClose, reduceMotion, setContrast, setLightMode, setReduceMotion, setTextSize, speak, textSize, dyslexiaFont, setDyslexiaFont, lineSpacing, setLineSpacing, speechRate, setSpeechRate, readAloud }: {
  contrast: string; lightMode: boolean; oledMode: boolean; setOledMode: (value: boolean) => void; onClose: () => void; reduceMotion: boolean
  setContrast: (value: string) => void; setLightMode: (value: boolean) => void
  setReduceMotion: (value: boolean) => void; setTextSize: (value: number) => void
  speak: (text?: string) => void; textSize: number
  dyslexiaFont: boolean; setDyslexiaFont: (value: boolean) => void
  lineSpacing: "comfortable" | "relaxed" | "extra"; setLineSpacing: (value: "comfortable" | "relaxed" | "extra") => void
  speechRate: number; setSpeechRate: (value: number) => void
  readAloud: ReturnType<typeof useReadAloud>
}) {
  const panelRef = useRef<HTMLElement>(null)
  const closeRef = useRef(onClose)
  closeRef.current = onClose
  useEffect(() => {
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null
    const oldOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"
    panelRef.current?.querySelector<HTMLElement>("button, select, input")?.focus()
    const getFocusable = () => Array.from(panelRef.current?.querySelectorAll<HTMLElement>("button:not([disabled]), select:not([disabled]), input:not([disabled]), a[href]") ?? []).filter((item) => item.offsetParent !== null)
    const handleKeys = (event: KeyboardEvent) => {
      if (event.key === "Escape") { closeRef.current(); return }
      if (event.key !== "Tab") return
      const items = getFocusable()
      if (!items.length) { event.preventDefault(); panelRef.current?.focus(); return }
      if (event.shiftKey && document.activeElement === items[0]) { event.preventDefault(); items[items.length - 1].focus() }
      else if (!event.shiftKey && document.activeElement === items[items.length - 1]) { event.preventDefault(); items[0].focus() }
    }
    document.addEventListener("keydown", handleKeys)
    return () => { document.body.style.overflow = oldOverflow; document.removeEventListener("keydown", handleKeys); previous?.focus() }
  }, [])
  return <aside aria-labelledby="site-settings-title" aria-modal="true" className="access-panel" ref={panelRef} role="dialog" tabIndex={-1}>
    <div className="panel-head"><div><h2 id="site-settings-title">Settings</h2></div><button aria-label="Close settings" className="icon-button" onClick={onClose} type="button"><Icon name="close" /></button></div>
    <h3>Appearance</h3>
    <label className="toggle-row"><span><strong>Light mode</strong><small aria-hidden="true">{lightMode ? "Light theme active" : oledMode ? "OLED dark theme active" : "Dark theme active"}</small></span><input checked={lightMode} onChange={(event) => { setLightMode(event.target.checked); if (event.target.checked) setOledMode(false) }} type="checkbox" role="switch" /></label>
    <label className="toggle-row"><span><strong>OLED dark mode</strong><small>Use a pure black background.</small></span><input aria-label="OLED dark mode" checked={oledMode} onChange={(event) => { setOledMode(event.target.checked); if (event.target.checked) setLightMode(false) }} type="checkbox" role="switch" /></label>
    <h3>Accessibility</h3>
    <label>Color palette<select aria-label="Color palette" onChange={(event) => setContrast(event.target.value)} value={contrast}><option value="default">Default</option><option value="protanopia">Protanopia</option><option value="deuteranopia">Deuteranopia</option><option value="tritanopia">Tritanopia</option><option value="high-contrast">High contrast</option></select></label>
    <div className="text-size-setting"><span id="text-size-label">Text size</span><div aria-labelledby="text-size-label" className="text-size-stepper" role="group"><button aria-label="Decrease text size" disabled={textSize <= 100} onClick={() => setTextSize(Math.max(100, textSize - 5))} type="button">−</button><output aria-live="polite">{textSize}%</output><button aria-label="Increase text size" disabled={textSize >= 110} onClick={() => setTextSize(Math.min(110, textSize + 5))} type="button">+</button></div><small>100–110% · Applies across the library</small></div>
    <label className="toggle-row"><span><strong>Dyslexia-friendly font</strong><small>Use a more readable system face</small></span><input checked={dyslexiaFont} onChange={(event) => setDyslexiaFont(event.target.checked)} type="checkbox" /></label>
    <label>Line spacing<select aria-label="Line spacing" onChange={(event) => setLineSpacing(event.target.value as typeof lineSpacing)} value={lineSpacing}><option value="comfortable">Comfortable</option><option value="relaxed">Relaxed</option><option value="extra">Extra relaxed</option></select></label>
    <label className="toggle-row"><span><strong>Reduce motion</strong><small>Minimize animation and transitions</small></span><input checked={reduceMotion} onChange={(event) => setReduceMotion(event.target.checked)} type="checkbox" /></label>
    <div className="tts-control"><span className="eyebrow">READ THIS PAGE ALOUD</span><p aria-live="polite" className="speech-status" role="status">{readAloud.status}</p><div><button aria-label={readAloud.state === "paused" ? "Resume read aloud" : "Play read aloud"} disabled={!readAloud.supported || readAloud.state === "playing"} onClick={() => speak()} type="button"><Icon name="play" /></button><button aria-label="Pause read aloud" disabled={readAloud.state !== "playing"} onClick={readAloud.pause} type="button"><Icon name="pause" /></button><button aria-label="Stop read aloud" disabled={readAloud.state === "idle"} onClick={readAloud.stop} type="button"><Icon name="stop" /></button><select aria-label="Speech speed" disabled={!readAloud.supported} onChange={(event) => { setSpeechRate(Number(event.target.value)); if (readAloud.state !== "idle") readAloud.stop() }} value={speechRate}><option value="0.75">0.75×</option><option value="1">1×</option><option value="1.25">1.25×</option></select></div></div>
    <button className="button secondary access-reset" onClick={() => { setTextSize(100); setContrast("default"); setReduceMotion(false); setLightMode(false); setOledMode(false); setDyslexiaFont(false); setLineSpacing("comfortable"); setSpeechRate(1); readAloud.stop() }} type="button">Reset preferences</button>
    <p className="panel-note">Changes apply immediately and are saved in this browser.</p>
  </aside>
}

function GameThreadLogo({ eager = false }: { eager?: boolean }) {
  return <>
    <Image unoptimized className="brand-logo" src="/gamethread-emblem-bright-red.webp" width={192} height={133} sizes="(max-width: 600px) 36px, 44px" alt="" loading={eager ? "eager" : "lazy"} />
    <strong className="brand-wordmark">Game<span>Thread</span></strong>
  </>
}

function Footer() {
  return <footer className="site-footer"><div><Link className="brand" href="/"><GameThreadLogo /></Link><p>For gamers, by gamers. Official game websites open separately.</p></div><p className="footer-policy-note">Privacy, terms, refund information, and a contact address have not yet been provided for this demo.</p></footer>
}
