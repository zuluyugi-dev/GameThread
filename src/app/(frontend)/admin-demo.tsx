"use client"

import { useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from "react"
import Link from "next/link"
import Image from "next/image"
import { SupportDesk } from "./game-services"
import { csvRows } from "@/lib/csv"
import { CommunityPulse } from "./community-pulse"
import { MemberSpotlight } from "./member-spotlight"
import { GuideIndex } from "./guide-index"
import { ReportsWorkspace } from "./reports-workspace"
import { ModerationWorkspace } from "./moderation-workspace"
import { ServersWorkspace } from "./servers-workspace"
import { RevenueWorkspace } from "./revenue-workspace"
import { SettingsWorkspace } from "./settings-workspace"
import type { GameView } from "@/lib/games"
import {
  useVG,
  type VGCommunityPost,
  type VGGameOverride,
  type VGReport,
  type VGServer,
  type VGTip,
  type VGTransaction,
  type VGUser,
  type Role,
  type Tier,
  type UserStatus,
  type VGSettings,
} from "./vg-store"

const sections = ["Dashboard", "Users", "Games", "Moderation", "Servers", "Subscriptions & Revenue", "Reports", "Settings", "Staff inbox"] as const
type SectionName = typeof sections[number]

const sidebarIcons = ["M3 10 12 3l9 7v11h-6v-7H9v7H3Z", "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8M17 4a4 4 0 0 1 0 8M22 21v-2a4 4 0 0 0-3-3.87", "M6 6h12l4 12-3 2-5-4h-4l-5 4-3-2ZM7 9v6M4 12h6M16 11h.01M19 14h.01", "M12 3 3 7v5c0 5 9 9 9 9s9-4 9-9V7ZM8 12l3 3 5-6", "M3 3h18v7H3ZM3 14h18v7H3ZM6 6h.01M6 17h.01", "M3 6c0-4 18-4 18 0s-18 4-18 0Zm0 0v12c0 4 18 4 18 0V6M3 12c0 4 18 4 18 0", "M4 21V10h4v11M10 21V3h4v18M16 21V7h4v14", "M9 3h6l1 3 3 1 2 5-2 2-1 4-3 1-3 2-3-2-3-1-1-4-2-2 2-5 3-1ZM16 12a4 4 0 1 0-8 0 4 4 0 0 0 8 0"]

function SidebarIcon({ index }: { index: number }) {
  return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d={sidebarIcons[index]} /></svg>
}

type TableRow = {
  id: string
  searchText: string
  status?: string
  date?: string
  cells: ReactNode[]
  exportCells?: string[]
}

function formatDate(value?: string | number | null) {
  if (!value) return "—"
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" })
}

function downloadCsv(filename: string, headings: string[], rows: string[][]) {
  const content = csvRows([headings, ...rows])
  const url = URL.createObjectURL(new Blob([`\uFEFF${content}`], { type: "text/csv;charset=utf-8" }))
  const anchor = document.createElement("a")
  anchor.href = url
  anchor.download = filename
  anchor.click()
  URL.revokeObjectURL(url)
}

function statusClass(status?: string) {
  const normalized = status?.toLowerCase() ?? ""
  if (["active", "published", "running", "paid", "actioned"].includes(normalized)) return "online"
  if (["pending", "provisioning", "draft"].includes(normalized)) return "starting"
  if (["suspended", "refunded", "dismissed", "stopped", "hidden"].includes(normalized)) return "checked"
  return ""
}

function StatusPill({ value }: { value: string }) {
  return <span className={`status ${statusClass(value)}`}>{value}</span>
}

function AdminDialog({ title, description, onClose, children, actions }: {
  title: string
  description?: string
  onClose: () => void
  children: ReactNode
  actions?: ReactNode
}) {
  const dialogRef = useRef<HTMLElement>(null)
  const onCloseRef = useRef(onClose)
  onCloseRef.current = onClose

  useEffect(() => {
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null
    const oldOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"
    const focusable = dialogRef.current?.querySelector<HTMLElement>("button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), a[href]")
    focusable?.focus()
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onCloseRef.current()
      if (event.key !== "Tab" || !dialogRef.current) return
      const items = Array.from(dialogRef.current.querySelectorAll<HTMLElement>("button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), a[href]"))
      if (!items.length) return
      const first = items[0]
      const last = items[items.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }
    window.addEventListener("keydown", onKeyDown)
    return () => {
      document.body.style.overflow = oldOverflow
      window.removeEventListener("keydown", onKeyDown)
      previous?.focus()
    }
  }, [])

  return (
    <div className="demo-dialog-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section aria-describedby={description ? "admin-dialog-description" : undefined} aria-labelledby="admin-dialog-title" aria-modal="true" className="demo-dialog" ref={dialogRef} role="dialog">
        <header className="demo-dialog-header">
          <div><span className="eyebrow">LOCAL DEMO</span><h2 id="admin-dialog-title">{title}</h2>{description && <p id="admin-dialog-description">{description}</p>}</div>
          <button aria-label="Close dialog" className="close-button" onClick={onClose} type="button">×</button>
        </header>
        <div className="demo-dialog-body">{children}</div>
        {actions && <footer className="demo-dialog-actions">{actions}</footer>}
      </section>
    </div>
  )
}

function AdminTable({ columns, rows, emptyMessage, onExport }: { columns: string[]; rows: TableRow[]; emptyMessage: string; onExport?: (rows: TableRow[]) => void }) {
  const [query, setQuery] = useState("")
  const [status, setStatus] = useState("All statuses")
  const [period, setPeriod] = useState("Any time")
  const [page, setPage] = useState(1)
  const pageSize = 7
  const statuses = useMemo(() => ["All statuses", ...Array.from(new Set(rows.map((row) => row.status).filter((item): item is string => Boolean(item))))], [rows])
  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase()
    const cutoff = period === "Last 7 days" ? Date.now() - 7 * 86400000 : period === "Last 30 days" ? Date.now() - 30 * 86400000 : null
    return rows.filter((row) => {
      const matchesQuery = !normalized || row.searchText.toLowerCase().includes(normalized)
      const matchesStatus = status === "All statuses" || row.status === status
      const time = row.date ? new Date(row.date).getTime() : null
      const matchesPeriod = cutoff === null || (time !== null && !Number.isNaN(time) && time >= cutoff)
      return matchesQuery && matchesStatus && matchesPeriod
    })
  }, [period, query, rows, status])
  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize))
  const currentPage = Math.min(page, pageCount)
  const visible = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize)

  useEffect(() => setPage(1), [query, status, period])

  return (
    <section className="table-card">
      <div className="admin-toolbar">
        <label className="search-field small"><span className="sr-only">Search records</span><input aria-label="Search records" onChange={(event) => setQuery(event.target.value)} placeholder="Search records…" type="search" value={query} /></label>
        <label><span className="sr-only">Filter status</span><select aria-label="Filter status" onChange={(event) => setStatus(event.target.value)} value={status}>{statuses.map((item) => <option key={item}>{item}</option>)}</select></label>
        {rows.some((row) => Boolean(row.date)) && <label><span className="sr-only">Filter date</span><select aria-label="Filter date" onChange={(event) => setPeriod(event.target.value)} value={period}><option>Any time</option><option>Last 7 days</option><option>Last 30 days</option></select></label>}
        {onExport && <button className="button secondary" onClick={() => onExport(visible)} type="button">Export visible CSV</button>}
      </div>
      <div className="admin-table-wrap">
        <table className="admin-data-table">
          <thead><tr>{columns.map((column) => <th key={column} scope="col">{column}</th>)}</tr></thead>
          <tbody>{visible.map((row) => <tr key={row.id}>{row.cells.map((cell, index) => <td data-label={columns[index]} key={`${row.id}-${index}`}>{cell}</td>)}</tr>)}</tbody>
        </table>
        {visible.length === 0 && <div className="saved-empty"><h3>{emptyMessage}</h3><p>Adjust your filters or create a demo record.</p><button className="button secondary" onClick={() => { setQuery(""); setStatus("All statuses"); setPeriod("Any time") }} type="button">Clear filters</button></div>}
      </div>
      <div className="pagination"><span>{filtered.length} records</span><button disabled={currentPage <= 1} onClick={() => setPage((value) => Math.max(1, value - 1))} type="button">Previous</button><span>Page {currentPage} of {pageCount}</span><button disabled={currentPage >= pageCount} onClick={() => setPage((value) => Math.min(pageCount, value + 1))} type="button">Next</button></div>
    </section>
  )
}

export default function AdminDemo({ games, onAccessibility }: { games: GameView[]; onAccessibility: () => void }) {
  const { currentUser, login, logout, notify } = useVG()
  const [section, setSection] = useState<SectionName>("Dashboard")
  const [sidebarExpanded, setSidebarExpanded] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [identity, setIdentity] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [busy, setBusy] = useState(false)
  const [showPassword, setShowPassword] = useState(false)

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError("")
    setBusy(true)
    try {
      const result = await login(identity, password, false, true)
      if (!result.ok) setError(result.message)
      else {
        setPassword("")
        notify("Local management demo session started.")
      }
    } catch {
      setError("Unable to sign in. Check that browser storage is available.")
    } finally {
      setBusy(false)
    }
  }

  if (currentUser?.authSource === "atlas" && currentUser.role === "User") {
    return <main className="content-wrap page-main" id="main-content"><Link href="/">Return to library</Link><SupportDesk staffOnly /></main>
  }

  if ((currentUser?.role !== "Admin" && currentUser?.role !== "Moderator") || currentUser.status !== "Active") {
    return (
      <main className="admin-login" id="main-content">
        <section className="auth-card admin-auth">
          <Image className="admin-brand-emblem" src="/gamethread-emblem-bright-red.webp" width={42} height={29} alt="" unoptimized /><span className="eyebrow">GAMETHREAD ADMIN</span><h1>Sign in to manage</h1>
          <p>Use your local administrator or moderator account.</p>
          <form className="admin-auth-fields" onSubmit={submit}>
            <label>Email or username<input autoComplete="username" onChange={(event) => setIdentity(event.target.value)} placeholder="you@example.com" required value={identity} /></label>
            <label>Password<span className="password-wrap"><input autoComplete="current-password" onChange={(event) => setPassword(event.target.value)} placeholder="Enter your password" required type={showPassword ? "text" : "password"} value={password} /><button aria-label={showPassword ? "Hide password" : "Show password"} onClick={() => setShowPassword((value) => !value)} type="button">{showPassword ? "Hide" : "Show"}</button></span></label>
            {error && <p className="form-error" role="alert">{error}</p>}
            <button className="button primary full" disabled={busy} type="submit">{busy ? "Signing in…" : "Log in"}</button>
          </form>
          <p className="demo-note">Local admin data is stored in this browser.</p>
        </section>
      </main>
    )
  }

  if (currentUser.role === "Moderator") {
    return <main className="content-wrap page-main" id="main-content"><p className="demo-note">Moderation changes are stored in this browser.</p><div className="admin-row-actions"><Link href="/">Return to library</Link><Link href="/support">Staff inbox</Link><button className="button secondary" onClick={() => logout()} type="button">Log out</button></div><ModerationWorkspace games={games} /></main>
  }

  return (
    <main className={`admin-shell${sidebarExpanded ? " sidebar-expanded" : ""}`} id="main-content">
      <div className="admin-mobile-bar"><span className="admin-mobile-brand"><Image className="admin-brand-emblem" src="/gamethread-emblem-bright-red.webp" width={42} height={29} alt="" unoptimized />GameThread Admin Panel</span><button type="button" aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"} aria-expanded={mobileMenuOpen} aria-controls="admin-mobile-menu" onClick={() => setMobileMenuOpen(value => !value)}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><path d={mobileMenuOpen ? "M6 6l12 12M6 18 18 6" : "M4 6h16M4 12h16M4 18h16"}/></svg></button></div>
      {mobileMenuOpen && <div className="admin-mobile-menu" id="admin-mobile-menu"><nav aria-label="More admin sections">{sections.map(item => <button key={item} type="button" aria-current={section === item ? "page" : undefined} onClick={() => { setSection(item); setMobileMenuOpen(false) }}><SidebarIcon index={sections.indexOf(item)}/><span>{item}</span></button>)}</nav><a href="/"><SidebarIcon index={2}/><span>Return to library</span></a><button type="button" onClick={() => logout()}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M9 4H4v16h5M14 8l4 4-4 4M8 12h13"/></svg><span>Log out</span></button></div>}
      <aside className="admin-sidebar golden-hour-sidebar">
        <button className="tablet-brand-toggle" type="button" aria-label={sidebarExpanded ? "Collapse navigation" : "Expand navigation"} aria-expanded={sidebarExpanded} onClick={() => setSidebarExpanded(value => !value)}><Image className="admin-brand-emblem" src="/gamethread-emblem-bright-red.webp" width={42} height={29} alt="" unoptimized /><span className="tablet-brand-name">GameThread Admin Panel</span></button>
        <a className="golden-brand" href="/" aria-label="GameThread Admin Panel — return to library">
                    <span className="golden-brand-lockup"><Image className="admin-brand-emblem" src="/gamethread-emblem-bright-red.webp" width={42} height={29} alt="" unoptimized /><span><strong>GameThread Admin Panel</strong></span></span>
        </a>
        <nav aria-label="Admin sections">{[{ label: "Management", items: sections.slice(0, 4) }, { label: "Operations", items: sections.slice(4, 7) }, { label: "System", items: sections.slice(7) }].map((group) => <div className="golden-nav-group" key={group.label}><span className="golden-group-label">{group.label}</span>{group.items.map((item) => <button aria-label={item} title={item} aria-current={section === item ? "page" : undefined} className={section === item ? "active" : ""} key={item} onClick={() => setSection(item)} type="button"><SidebarIcon index={sections.indexOf(item)} /><span>{item}</span></button>)}</div>)}</nav>
        <a className="golden-return" href="/" title="Return to library"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M10 5 3 12l7 7M3 12h18"/></svg><span>Return to library</span></a><div className="golden-account"><span className="golden-avatar" aria-hidden="true">{currentUser.profile.avatar.slice(0, 1)}</span><span className="golden-identity"><strong>{currentUser.profile.displayName}</strong><small>Administrator</small></span><button onClick={() => logout()} type="button" aria-label="Log out" title="Log out"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M9 4H4v16h5M14 8l4 4-4 4M8 12h13" /></svg></button></div>
      </aside>
      <section className={`admin-main${section === "Users" ? " users-workspace" : section === "Games" ? " games-workspace users-workspace" : ""}`}>
        {!["Dashboard", "Reports", "Moderation", "Servers", "Subscriptions & Revenue", "Settings", "Staff inbox"].includes(section) && <header className="admin-top"><div><small>Admin / {section} · Local demo</small><h1>{section}</h1></div><span className="avatar small" aria-label={`${currentUser.profile.displayName} avatar`}>{currentUser.profile.avatar.slice(0, 1)}</span></header>}
        {section === "Staff inbox" ? <SupportDesk staffOnly /> : section === "Dashboard" ? <CommunityPulse games={games} /> : section === "Reports" ? <ReportsWorkspace /> : section === "Moderation" ? <ModerationWorkspace games={games} /> : section === "Servers" ? <ServersWorkspace /> : section === "Subscriptions & Revenue" ? <RevenueWorkspace /> : section === "Settings" ? <><SettingsWorkspace /><button className="button secondary" onClick={onAccessibility} type="button">Appearance and accessibility</button></> : <AdminSection name={section} games={games} />}
      </section>
    </main>
  )
}

function AdminSection({ name, games }: { name: SectionName; games: GameView[] }) {
  const store = useVG()
  const {
    currentUser, users, transactions, servers, tips, reports, audit,
    communityPosts, gameOverrides, changeUser, deleteUser, addTip, updateTip,
    deleteTip, moderate, updateServer, deleteServer, refund,
    restoreDefaults, updateCommunityPostStatus, deleteCommunityPost, updateGameOverride,
    notify,
  } = store
  const [catalogQuery, setCatalogQuery] = useState("")
  const [userEditor, setUserEditor] = useState<VGUser | null>(null)
  const [gameEditor, setGameEditor] = useState<GameView | null>(null)
  const [tipEditor, setTipEditor] = useState<VGTip | null | "new">(null)
  const [confirm, setConfirm] = useState<{ title: string; description: string; action: () => void; confirmText?: string } | null>(null)
  const [undo, setUndo] = useState<{ id: string; label: string; action: () => void } | null>(null)

  useEffect(() => {
    if (!undo) return
    const timer = window.setTimeout(() => setUndo(null), 10000)
    return () => window.clearTimeout(timer)
  }, [undo])

  const titles: Record<Exclude<SectionName, "Dashboard">, [string, string]> = {
    Users: ["Manage users", "Adjust demo account roles, plans, and status."],
    Games: ["Manage games and tips", "Curated game slugs stay stable; edits are local demo overrides."],
    Moderation: ["Moderation queue", "Review reports and control which community posts are visible."],
    Servers: ["Server operations", "Control simulated server records; no actual servers are started."],
    "Subscriptions & Revenue": ["Subscriptions & revenue", "Review simulated purchases and refund demo transactions."],
    Reports: ["Reports and exports", "Inspect moderation activity and download a CSV snapshot."],
    "Staff inbox": ["Staff inbox", "Review player requests."],
    Settings: ["Settings", "Adjust local demo rules or restore the seeded demo state."],
  }
  if (name === "Dashboard") return null
  const [title, description] = titles[name]

  const confirmAction = (titleText: string, descriptionText: string, action: () => void, confirmText?: string) => {
    setConfirm({ title: titleText, description: descriptionText, action, confirmText })
  }

  const markUndo = (label: string, action: () => void) => setUndo({ id: crypto.randomUUID(), label, action })

  const displayName = (id: string) => {
    const user = users.find((item) => item.id === id)
    return user?.profile.displayName || user?.username || "Demo player"
  }

  const tableForUsers = () => {
    const rows: TableRow[] = users.map((user) => ({
      id: user.id,
      searchText: `${user.username} ${user.email} ${user.role} ${user.tier} ${user.status}`,
      status: user.status,
      date: user.createdAt,
      cells: [
        <div className="users-person" key="name"><span className="users-initial" aria-hidden="true">{(user.profile.displayName || user.username).slice(0,1).toUpperCase()}</span><strong>{user.profile.displayName || user.username}<small>@{user.username}</small></strong></div>,
        user.email,
        <select aria-label={`Role for ${user.username}`} key="role" onChange={(event) => {
          const previous: Partial<Pick<VGUser, "role" | "tier" | "status">> = { role: user.role }
          changeUser(user.id, { role: event.target.value as Role }, "Admin demo role update")
          markUndo("Role updated", () => changeUser(user.id, previous, "Undo role update"))
        }} value={user.role}><option>User</option><option>Moderator</option><option>Admin</option></select>,
        <select aria-label={`Plan for ${user.username}`} key="tier" onChange={(event) => {
          const previous: Partial<Pick<VGUser, "role" | "tier" | "status">> = { tier: user.tier }
          changeUser(user.id, { tier: event.target.value as Tier }, "Admin demo plan update")
          markUndo("Plan updated", () => changeUser(user.id, previous, "Undo plan update"))
        }} value={user.tier}><option>Free</option><option>Plus</option><option>Supporter</option></select>,
        <select aria-label={`Status for ${user.username}`} key="status" onChange={(event) => {
          const previous: Partial<Pick<VGUser, "role" | "tier" | "status">> = { status: user.status }
          changeUser(user.id, { status: event.target.value as UserStatus }, "Admin demo status update")
          markUndo("Account status updated", () => changeUser(user.id, previous, "Undo account status update"))
        }} value={user.status}><option>Active</option><option>Suspended</option></select>,
        formatDate(user.createdAt),
        <div className="admin-row-actions" key="actions"><button className="text-button" onClick={() => setUserEditor(user)} type="button">Edit</button><button className="text-button danger-text" disabled={user.id === currentUser?.id} onClick={() => confirmAction("Remove this demo account?", `This removes ${user.username} from the browser demo.`, () => { deleteUser(user.id, "Removed from admin demo"); setConfirm(null) }, "Remove account")} type="button">Remove</button></div>,
      ],
    }))
    return <AdminTable columns={["Player", "Email", "Role", "Plan", "Status", "Joined", "Actions"]} emptyMessage="No demo accounts found" rows={rows} />
  }

  const tableForGames = () => {
    const rows: TableRow[] = games.map((game) => {
      const override = gameOverrides.find((item) => item.slug === game.slug)
      const effectiveStatus = override?.status ?? game.status
      const effectiveHosting = override?.hostingAllowed ?? game.hostingAllowed
      return {
        id: game.slug,
        searchText: `${game.title} ${game.genre} ${game.developer} ${effectiveStatus}`,
        status: effectiveStatus,
        cells: [<strong key="title">{game.title}<small>{game.slug}</small></strong>, game.genre, game.difficulty,
          <StatusPill key="status" value={effectiveStatus} />,
          <span className="demo-inline-status" key="hosting">{effectiveHosting ? "Allowed" : "Disabled"}</span>,
          game.officialWebsite ? <a href={override?.officialWebsite ?? game.officialWebsite} key="site" rel="noreferrer" target="_blank">Official site</a> : "—",
          <button className="text-button" key="manage" onClick={() => setGameEditor(game)} type="button">Edit</button>],
      }
    })
    return <AdminTable columns={["Game", "Genre", "Difficulty", "Status", "Hosting", "Official destination", "Actions"]} emptyMessage="No games found" rows={rows} />
  }

  const tableForTips = () => {
    const rows: TableRow[] = tips.map((tip) => ({
      id: tip.id,
      searchText: `${tip.title} ${tip.description} ${tip.status} ${games.find((game) => game.id === tip.gameId)?.title ?? ""}`,
      status: tip.status,
      date: tip.viewsAsOf,
      cells: [<strong key="title">{tip.title}<small>{games.find((game) => game.id === tip.gameId)?.title ?? "Unknown game"}</small></strong>, tip.description, <StatusPill key="status" value={tip.status} />, <div className="admin-row-actions" key="actions"><button className="text-button" onClick={() => setTipEditor(tip)} type="button">Edit</button><button className="text-button danger-text" onClick={() => confirmAction("Delete this demo tip?", `“${tip.title}” will be removed from this browser.`, () => { deleteTip(tip.id); setConfirm(null) }, "Delete tip")} type="button">Delete</button></div>],
    }))
    return <AdminTable columns={["Guide tip", "Description", "Status", "Actions"]} emptyMessage="No demo tips yet" rows={rows} />
  }

  const tableForReports = (items: VGReport[]) => {
    const rows: TableRow[] = items.map((report) => ({
      id: report.id,
      searchText: `${report.subject} ${report.reporter} ${report.reason} ${report.type} ${report.status}`,
      status: report.status,
      date: report.createdAt,
      exportCells: [report.createdAt, report.subject, report.reporter, report.type, report.status, report.reason],
      cells: [<strong key="subject">{report.subject}<small>{report.reason}</small></strong>, report.reporter, report.type,
        <StatusPill key="status" value={report.status} />, formatDate(report.createdAt),
          report.status === "Pending" ? <div className="admin-row-actions" key="actions"><button className="text-button" onClick={() => moderate(report.id, "Dismiss", "Admin dismissed demo report")} type="button">Dismiss</button><button className="text-button" onClick={() => moderate(report.id, "Action", "Admin actioned demo report")} type="button">Action</button></div> : <span key="actions">Reviewed</span>],
    }))
    return <AdminTable columns={["Content", "Reporter", "Type", "Status", "Reported", "Actions"]} emptyMessage="No reports match these filters" onExport={name === "Reports" ? (visible) => downloadCsv("community-reports-demo.csv", ["Date", "Subject", "Reporter", "Type", "Status", "Reason"], visible.map((row) => row.exportCells ?? [])) : undefined} rows={rows} />
  }

  const tableForCommunity = () => {
    const rows: TableRow[] = communityPosts.map((post: VGCommunityPost) => ({
      id: post.id,
      searchText: `${post.title} ${post.game} ${post.author} ${post.type} ${post.status}`,
      status: post.status,
      date: post.createdAt,
      cells: [<strong key="title">{post.title}<small>{post.game} · {post.type}</small></strong>, post.author, post.comments.length, post.score,
        <StatusPill key="status" value={post.status} />,
        <div className="admin-row-actions" key="actions"><button className="text-button" onClick={() => {
          const next = post.status === "Published" ? "Hidden" : "Published"
          updateCommunityPostStatus(post.id, next)
          markUndo(`Post ${next.toLowerCase()}`, () => updateCommunityPostStatus(post.id, post.status))
        }} type="button">{post.status === "Published" ? "Hide" : "Restore"}</button><button className="text-button danger-text" onClick={() => confirmAction("Delete this community post?", `“${post.title}” and its comments will be removed from the local demo.`, () => { deleteCommunityPost(post.id); setConfirm(null) }, "Delete post")} type="button">Delete</button></div>],
    }))
    return <AdminTable columns={["Post", "Author", "Replies", "Score", "Visibility", "Actions"]} emptyMessage="No community posts found" rows={rows} />
  }

  const tableForServers = () => {
    const rows: TableRow[] = servers.map((server: VGServer) => ({
      id: server.id,
      searchText: `${server.name} ${server.game} ${server.plan} ${server.region} ${displayName(server.ownerId)} ${server.receiptNo}`,
      status: server.status,
      date: server.createdAt,
      cells: [<strong key="name">{server.name}<small>{server.receiptNo}</small></strong>, displayName(server.ownerId), server.game, `${server.plan} · ${server.region}`,
        <select aria-label={`Status for ${server.name}`} key="status" onChange={(event) => {
          const previous = server.status
          const next = event.target.value as VGServer["status"]
          updateServer(server.id, { status: next })
          markUndo("Server status updated", () => updateServer(server.id, { status: previous }))
        }} value={server.status}><option>Provisioning</option><option>Running</option><option>Stopped</option><option>Suspended</option></select>,
        `${server.players} / ${server.maxPlayers}`, <button className="text-button danger-text" key="delete" onClick={() => confirmAction("Remove this server record?", `“${server.name}” will be removed from the demo dashboard.`, () => { deleteServer(server.id); setConfirm(null) }, "Remove server")} type="button">Remove</button>],
    }))
    return <AdminTable columns={["Server", "Owner", "Game", "Plan / region", "Status", "Slots", "Actions"]} emptyMessage="No demo servers yet" rows={rows} />
  }

  const tableForTransactions = () => {
    const rows: TableRow[] = transactions.map((transaction: VGTransaction) => ({
      id: transaction.id,
      searchText: `${displayName(transaction.userId)} ${transaction.item} ${transaction.receiptNo} ${transaction.kind} ${transaction.method} ${transaction.status}`,
      status: transaction.status,
      date: transaction.createdAt,
      cells: [<strong key="receipt">{transaction.receiptNo}<small>{displayName(transaction.userId)}</small></strong>, transaction.item, transaction.kind, transaction.billingPeriod,
        `P${transaction.total.toLocaleString()}`, <StatusPill key="status" value={transaction.status} />,
        transaction.status === "Paid" ? <button className="text-button" key="refund" onClick={() => confirmAction("Refund this demo transaction?", `${transaction.receiptNo} will be marked as refunded. No real payment will be made.`, () => { refund(transaction.id, "Admin demo refund"); setConfirm(null) }, "Refund demo transaction")} type="button">Refund</button> : <span key="refund">—</span>],
    }))
    return <AdminTable columns={["Receipt / owner", "Item", "Type", "Billing", "Total", "Status", "Action"]} emptyMessage="No demo transactions yet" rows={rows} />
  }

  return (
    <div className="admin-content">
      <p className="muted">{description} <span className="demo-badge">DEMO DATA</span></p>
      {undo && <div className="demo-inline-status" role="status"><span>{undo.label}</span><button className="text-button" onClick={() => { undo.action(); notify(`${undo.label} undone.`); setUndo(null) }} type="button">Undo</button></div>}
      <div className="admin-section-head"><div><span className="eyebrow">MANAGEMENT</span><h2>{title}</h2><p>{description}</p></div>
        {name === "Games" && <button className="button primary" onClick={() => setTipEditor("new")} type="button">Add guide tip</button>}
      </div>
      {name === "Users" && <MemberSpotlight onEdit={setUserEditor} onRemove={(user) => confirmAction("Remove this demo account?", `This removes ${user.username} from the browser demo.`, () => { deleteUser(user.id, "Removed from admin demo"); setConfirm(null) }, "Remove account")} />}
      {name === "Games" && <><header className="pulse-heading users-pulse-heading"><div><span className="pulse-eyebrow">GAMETHREAD ADMIN / CATALOG</span><h1>Games</h1><p>Curate the game library, manage availability, and publish guide tips.</p></div><div className="pulse-tools"><span className="pulse-demo">Catalog</span><button type="button" onClick={() => setTipEditor("new")}>Add guide tip</button></div></header><div className="spotlight-stats">{[[games.length,"Games in library"],[new Set(games.map(game => game.genre)).size,"Genres to explore"],[tips.length,"Guide tips"]].map(([value,label])=><article key={label}><strong>{value}</strong><span>{label}</span></article>)}</div><div className="users-directory-heading"><div><h2>Game catalog</h2><p>Select a game to manage its catalog details.</p></div><span>{games.length} games</span></div><label className="games-catalog-search"><span className="sr-only">Search game catalog</span><input type="search" value={catalogQuery} onChange={event => setCatalogQuery(event.target.value)} placeholder="Search games, genres, or developers…" /></label><div className="games-catalog-grid">{games.filter(game => `${game.title} ${game.genre} ${game.developer}`.toLowerCase().includes(catalogQuery.toLowerCase())).map(game => { const override = gameOverrides.find(item => item.slug === game.slug); return <button className="games-catalog-card" key={game.slug} type="button" onClick={() => setGameEditor(game)}><span className="games-cover"><Image src={game.cover} alt={game.coverAlt} width={480} height={270} sizes="(max-width: 700px) 100vw, (max-width: 1100px) 45vw, 25vw" /></span><span className="games-card-genre">{game.genre}</span><strong>{game.title}</strong><span className="games-card-developer">{game.developer}</span><span className="games-card-meta"><span>{override?.status ?? game.status}</span><span>{game.difficulty}</span></span><span className="games-card-footer"><span>{(override?.hostingAllowed ?? game.hostingAllowed) ? "Hosting enabled" : "Hosting disabled"}</span><span>Manage game ↗</span></span></button> })}</div><GuideIndex games={games} tips={tips} onAdd={() => setTipEditor("new")} onEdit={setTipEditor} onDelete={(tip) => confirmAction("Delete this demo tip?", `“${tip.title}” will be removed from this browser.`, () => { deleteTip(tip.id); setConfirm(null) }, "Delete tip")} /></>}
      {name === "Moderation" && <><h3>Reported content</h3>{tableForReports(reports)}<div className="section-heading"><div><h3>Community posts</h3><p className="muted">Hide or restore posts while keeping their data in the browser.</p></div></div>{tableForCommunity()}</>}
      {name === "Servers" && tableForServers()}
      {name === "Subscriptions & Revenue" && <><div className="admin-stats"><article><small>Simulated revenue</small><strong>P{transactions.filter((item) => item.status === "Paid").reduce((sum, item) => sum + item.total, 0).toLocaleString()}</strong><span>No real payments</span></article><article><small>Subscriptions</small><strong>{transactions.filter((item) => item.kind === "Subscription").length}</strong><span>Demo purchases</span></article><article><small>Hosting orders</small><strong>{transactions.filter((item) => item.kind === "Hosting").length}</strong><span>No real servers</span></article></div>{tableForTransactions()}</>}
      {name === "Reports" && <><h3>Reported content</h3>{tableForReports(reports)}<div className="section-heading"><div><h3>Admin activity</h3><p className="muted">The export includes these local audit entries.</p></div></div><AdminTable columns={["Admin", "Action", "Reason", "Date"]} emptyMessage="No admin activity yet" rows={audit.map((entry) => ({ id: entry.id, searchText: `${displayName(entry.actorId)} ${entry.action} ${entry.reason}`, date: entry.createdAt, cells: [displayName(entry.actorId), entry.action, entry.reason, formatDate(entry.createdAt)] }))} />
        </>}
      {name === "Settings" && <SettingsPanel onReset={() => confirmAction("Reset demo data?", "This restores seeded posts, profiles, plans, reports, servers, transactions, audit history, and settings. Account credentials, active sessions, and saved-game IDs stay in place.", async () => { await restoreDefaults(); setConfirm(null); setUndo(null) }, "Reset demo data")} />}

      {userEditor && <UserEditor user={userEditor} onClose={() => setUserEditor(null)} onSave={(patch) => { changeUser(userEditor.id, patch, "Admin demo user update"); setUserEditor(null) }} />}
      {gameEditor && <GameEditor game={gameEditor} current={gameOverrides.find((item) => item.slug === gameEditor.slug)} onClose={() => setGameEditor(null)} onSave={(patch) => { updateGameOverride(gameEditor.slug, patch); setGameEditor(null); notify("Game demo override saved.") }} />}
      {tipEditor && <TipEditor games={games} tip={tipEditor === "new" ? null : tipEditor} onClose={() => setTipEditor(null)} onSave={(tip, id) => { if (id) updateTip(id, tip); else addTip(tip); setTipEditor(null) }} />}
      {confirm && <AdminDialog title={confirm.title} description={confirm.description} onClose={() => setConfirm(null)} actions={<><button className="button secondary" onClick={() => setConfirm(null)} type="button">Keep data</button><button className="button checkout" onClick={() => { void confirm.action() }} type="button">{confirm.confirmText ?? "Confirm"}</button></>}><p>{confirm.description}</p></AdminDialog>}
    </div>
  )
}

function UserEditor({ user, onClose, onSave }: { user: VGUser; onClose: () => void; onSave: (patch: Partial<Pick<VGUser, "role" | "tier" | "status">>) => void }) {
  const [role, setRole] = useState<Role>(user.role)
  const [tier, setTier] = useState<Tier>(user.tier)
  const [status, setStatus] = useState<UserStatus>(user.status)
  return <AdminDialog title={`Manage ${user.username}`} description="Changes apply to this browser demo account." onClose={onClose} actions={<><button className="button secondary" onClick={onClose} type="button">Cancel</button><button className="button primary" onClick={() => onSave({ role, tier, status })} type="button">Save changes</button></>}>
    <div className="admin-form-grid"><label className="demo-field">Role<select onChange={(event) => setRole(event.target.value as Role)} value={role}><option>User</option><option>Moderator</option><option>Admin</option></select></label><label className="demo-field">Plan<select onChange={(event) => setTier(event.target.value as Tier)} value={tier}><option>Free</option><option>Plus</option><option>Supporter</option></select></label><label className="demo-field">Status<select onChange={(event) => setStatus(event.target.value as UserStatus)} value={status}><option>Active</option><option>Suspended</option></select></label></div>
  </AdminDialog>
}

function GameEditor({ game, current, onClose, onSave }: { game: GameView; current?: VGGameOverride; onClose: () => void; onSave: (patch: Partial<Omit<VGGameOverride, "slug">>) => void }) {
  const [status, setStatus] = useState(current?.status ?? game.status)
  const [officialWebsite, setOfficialWebsite] = useState(current?.officialWebsite ?? game.officialWebsite)
  const [hostingAllowed, setHostingAllowed] = useState(current?.hostingAllowed ?? game.hostingAllowed)
  const [error, setError] = useState("")
  return <AdminDialog title={`Edit ${game.title}`} description={`Local override for ${game.slug}. The curated catalog entry and slug remain unchanged.`} onClose={onClose} actions={<><button className="button secondary" onClick={onClose} type="button">Cancel</button><button className="button primary" onClick={() => {
    try { const url = new URL(officialWebsite); if (url.protocol !== "http:" && url.protocol !== "https:") throw new Error(); setError(""); onSave({ status, officialWebsite, hostingAllowed }) } catch { setError("Enter a valid official website URL.") }
  }} type="button">Save game</button></>}>
    <div className="admin-form-grid"><label className="demo-field">Display status<select onChange={(event) => setStatus(event.target.value as GameView["status"])} value={status}><option>Available</option><option>Checked Out</option></select></label><label className="demo-field">Official website<input onChange={(event) => setOfficialWebsite(event.target.value)} required type="url" value={officialWebsite} /></label><label className="demo-field demo-checkbox"><input checked={hostingAllowed} onChange={(event) => setHostingAllowed(event.target.checked)} type="checkbox" /> Hosting allowed</label></div>{error && <p className="form-error" role="alert">{error}</p>}
  </AdminDialog>
}

function TipEditor({ games, tip, onClose, onSave }: { games: GameView[]; tip: VGTip | null; onClose: () => void; onSave: (tip: Omit<VGTip, "id" | "order" | "broken">, id?: string) => void }) {
  const [gameId, setGameId] = useState(tip?.gameId ?? games[0]?.id ?? "")
  const [title, setTitle] = useState(tip?.title ?? "")
  const [description, setDescription] = useState(tip?.description ?? "")
  const [youtubeUrl, setYoutubeUrl] = useState(tip?.youtubeUrl ?? "")
  const [channel, setChannel] = useState(tip?.channel ?? "GameThread")
  const [duration, setDuration] = useState(tip?.duration ?? "")
  const [status, setStatus] = useState<VGTip["status"]>(tip?.status ?? "Draft")
  const [error, setError] = useState("")
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!title.trim() || !description.trim()) { setError("Enter a title and description."); return }
    let videoId = ""
    if (youtubeUrl) {
      try {
        const url = new URL(youtubeUrl)
        const host = url.hostname.toLowerCase()
        if (url.protocol !== "https:" || !["youtu.be", "youtube.com", "www.youtube.com", "m.youtube.com"].includes(host)) throw new Error()
        videoId = host === "youtu.be" ? url.pathname.slice(1) : url.searchParams.get("v") ?? ""
        if (!/^[\w-]{11}$/.test(videoId)) throw new Error()
      } catch { setError("Enter a valid video URL or leave it blank."); return }
    }
    setError("")
    onSave({ gameId, title: title.trim(), description: description.trim(), youtubeUrl, videoId, channel: channel.trim(), duration: duration.trim(), views: tip?.views ?? 0, viewsAsOf: tip?.viewsAsOf ?? new Date().toISOString(), status }, tip?.id)
  }
  return <AdminDialog title={tip ? "Edit guide tip" : "Add guide tip"} description="Guide tips are local demo content for the selected game." onClose={onClose} actions={<><button className="button secondary" onClick={onClose} type="button">Cancel</button><button className="button primary" form="tip-editor-form" type="submit">Save tip</button></>}>
    <form className="demo-form" id="tip-editor-form" onSubmit={submit}><div className="admin-form-grid"><label className="demo-field">Game<select onChange={(event) => setGameId(event.target.value)} required value={gameId}>{games.map((game) => <option key={game.id} value={game.id}>{game.title}</option>)}</select></label><label className="demo-field">Visibility<select onChange={(event) => setStatus(event.target.value as VGTip["status"])} value={status}><option>Draft</option><option>Published</option></select></label><label className="demo-field">Title<input maxLength={100} onChange={(event) => setTitle(event.target.value)} required value={title} /></label><label className="demo-field">Channel<input maxLength={60} onChange={(event) => setChannel(event.target.value)} value={channel} /></label><label className="demo-field">YouTube URL<input onChange={(event) => setYoutubeUrl(event.target.value)} placeholder="https://youtu.be/…" type="url" value={youtubeUrl} /></label><label className="demo-field">Duration<input maxLength={12} onChange={(event) => setDuration(event.target.value)} placeholder="4:20" value={duration} /></label></div><label className="demo-field">Description<textarea maxLength={500} onChange={(event) => setDescription(event.target.value)} required rows={4} value={description} /></label>{error && <p className="form-error" role="alert">{error}</p>}</form>
  </AdminDialog>
}

function SettingsPanel({ onReset }: { onReset: () => void }) {
  const { settings, updateSettings } = useVG()
  const [draft, setDraft] = useState<VGSettings>(settings)
  const [saved, setSaved] = useState(false)

  useEffect(() => setDraft(settings), [settings])

  const save = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    updateSettings(draft)
    setSaved(true)
    window.setTimeout(() => setSaved(false), 2400)
  }
  const setTier = (name: Tier, key: "monthly" | "yearly" | "hostingDiscount", value: number) => {
    setDraft((current) => ({ ...current, tierRules: current.tierRules.map((rule) => rule.name === name ? { ...rule, [key]: value } : rule) }))
  }

  return <div className="admin-settings-grid">
    <form className="dashboard-card demo-form" onSubmit={save}>
      <span className="eyebrow">DEMO PREFERENCES</span><h2>Library rules</h2>
      <div className="admin-form-grid"><label className="demo-field">Currency<select disabled value={draft.currency}><option>PHP</option></select><small>Currency display is fixed to Philippine pesos in this demo.</small></label><label className="demo-field">Popular guide threshold<input min={0} onChange={(event) => setDraft((current) => ({ ...current, popularThreshold: Math.max(0, Number(event.target.value) || 0) }))} type="number" value={draft.popularThreshold} /></label><label className="demo-field">Session inactivity<select onChange={(event) => setDraft((current) => ({ ...current, inactivityMinutes: Number(event.target.value) as VGSettings["inactivityMinutes"] }))} value={draft.inactivityMinutes}><option value={0}>Never</option><option value={30}>30 minutes</option><option value={60}>1 hour</option><option value={240}>4 hours</option></select></label></div>
      <h3>Demo plan prices</h3>{draft.tierRules.filter((rule) => rule.name !== "Free").map((rule) => <fieldset className="demo-fieldset" key={rule.name}><legend>{rule.name}</legend><div className="admin-form-grid"><label className="demo-field">Monthly price (PHP)<input min={0} onChange={(event) => setTier(rule.name, "monthly", Math.max(0, Number(event.target.value) || 0))} type="number" value={rule.monthly} /></label><label className="demo-field">Yearly price (PHP)<input min={0} onChange={(event) => setTier(rule.name, "yearly", Math.max(0, Number(event.target.value) || 0))} type="number" value={rule.yearly} /></label><label className="demo-field">Hosting discount (%)<input max={100} min={0} onChange={(event) => setTier(rule.name, "hostingDiscount", Math.min(100, Math.max(0, Number(event.target.value) || 0)))} type="number" value={rule.hostingDiscount} /></label></div></fieldset>)}
      <div className="admin-row-actions"><button className="button primary" type="submit">Save settings</button>{saved && <span className="demo-inline-status" role="status">Settings saved in this browser.</span>}</div>
    </form>
    <section className="dashboard-card"><span className="eyebrow">RESET</span><h2>Restore seeded demo</h2><p>Restore sample community content, demo profiles and plans, servers, reports, transactions, and settings. Accounts, sessions, and saved-game IDs are preserved.</p><button className="danger-button" onClick={onReset} type="button">Reset demo data</button><p className="muted">This only changes browser demo state. No real payments or servers are affected.</p></section>
  </div>
}
