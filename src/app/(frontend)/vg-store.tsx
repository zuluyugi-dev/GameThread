"use client"

import { LibraryLoading } from "./library-loading"
import { actionReport } from "@/lib/moderation"

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react"

export type Role = "User" | "Moderator" | "Admin"
export type Tier = "Free" | "Plus" | "Supporter"
export type UserStatus = "Active" | "Suspended"

export type Profile = {
  displayName: string
  status: string
  bio: string
  avatar: string
  banner: string
  accent: string
  presence?: string
  playing?: string
  favoriteGames: string[]
}

export type VGUser = {
  id: string
  username: string
  email: string
  passwordHash: string
  role: Role
  tier: Tier
  tierExpiresAt: number | null
  status: UserStatus
  createdAt: string
  failedAttempts: number
  lockedUntil: number | null
  profile: Profile
  savedGames: string[]
  authSource?: "atlas"
}

export type VGSession = {
  userId: string
  token: string
  createdAt: number
  lastActiveAt: number
  expiresAt: number
}

export type TransactionStatus = "Paid" | "Pending" | "Failed" | "Refunded"
export type VGTransaction = {
  id: string
  receiptNo: string
  userId: string
  item: string
  kind: "Subscription" | "Hosting"
  billingPeriod: string
  quantity: number
  unitPrice: number
  discountRate: number
  vat: number
  total: number
  method: "GCash" | "Maya" | "Card"
  status: TransactionStatus
  createdAt: string
  nextRenewalAt: string
  server?: {
    name: string
    game: string
    region: string
    specs: string
  }
}

export type VGServer = {
  id: string
  name: string
  game: string
  ownerId: string
  plan: string
  region: string
  status: "Running" | "Stopped" | "Provisioning" | "Suspended" | "Cancelled"
  players: number
  maxPlayers: number
  cpu: number
  ram: number
  uptime: string
  receiptNo: string
  createdAt: string
}

export type VGTip = {
  id: string
  gameId: string
  title: string
  description: string
  youtubeUrl: string
  videoId: string
  channel: string
  duration: string
  views: number
  viewsAsOf: string
  status: "Draft" | "Published"
  broken: boolean
  order: number
}

export type VGReport = {
  id: string
  type: "Post" | "Comment" | "Verdict" | "Profile" | "Video"
  subject: string
  reason: string
  reporter: string
  status: "Pending" | "Dismissed" | "Actioned"
  createdAt: string
  targetId?: string
  postId?: string
  reporterId?: string
}

export type VGPostType = "Question" | "Verdict" | "Guide" | "Discussion"
export type VGCommunityComment = {
  id: string
  authorId: string
  author: string
  body: string
  createdAt: string
}

export type VGCommunityPost = {
  id: string
  type: VGPostType
  game: string
  title: string
  body: string
  authorId: string
  author: string
  score: number
  votes: Record<string, 1 | -1>
  comments: VGCommunityComment[]
  createdAt: string
  solved?: boolean
  plus?: boolean
  status: "Published" | "Hidden"
}

export type VGGameOverride = {
  slug: string
  status?: "Available" | "Checked Out"
  officialWebsite?: string
  hostingAllowed?: boolean
}

export type TierRule = {
  name: Tier
  monthly: number
  yearly: number
  savedCap: number | null
  hostingDiscount: number
  description: string
  perks: string[]
}

export type VGSettings = {
  timezone: "Asia/Manila"
  currency: "PHP"
  popularThreshold: number
  inactivityMinutes: 0 | 30 | 60 | 240
  tierRules: TierRule[]
}

export type AuditEntry = {
  id: string
  actorId: string
  action: string
  reason: string
  createdAt: string
}

type LoginResult = { ok: true } | { ok: false; message: string; lockedUntil?: number }
type SignupInput = { username: string; email: string; password: string; consent: boolean }

type StoreValue = {
  ready: boolean
  currentUser: VGUser | null
  users: VGUser[]
  transactions: VGTransaction[]
  servers: VGServer[]
  tips: VGTip[]
  reports: VGReport[]
  audit: AuditEntry[]
  settings: VGSettings
  communityPosts: VGCommunityPost[]
  gameOverrides: VGGameOverride[]
  toast: string
  login: (identity: string, password: string, remember: boolean, adminOnly?: boolean) => Promise<LoginResult>
  signup: (input: SignupInput) => Promise<{ ok: boolean; message: string }>
  logout: (reason?: string) => void
  updateProfile: (profile: Profile) => void
  createCommunityPost: (input: { type: VGPostType; game: string; title: string; body: string }) => VGCommunityPost | null
  addCommunityComment: (postId: string, body: string) => VGCommunityComment | null
  voteCommunityPost: (postId: string, direction: 1 | -1) => void
  updateCommunityPostStatus: (postId: string, status: "Published" | "Hidden") => void
  deleteCommunityPost: (postId: string) => void
  updateGameOverride: (slug: string, patch: Partial<Omit<VGGameOverride, "slug">>) => void
  toggleSaved: (gameId: string) => Promise<{ ok: boolean; message: string }>
  purchaseTier: (tier: Tier, yearly: boolean, method: VGTransaction["method"]) => VGTransaction | null
  chooseFree: () => void
  purchaseServer: (input: { name: string; game: string; region: string; plan: string; price: number; maxPlayers: number; specs: string; method: VGTransaction["method"] }) => VGTransaction | null
  refund: (transactionId: string, reason: string) => void
  changeUser: (id: string, patch: Partial<Pick<VGUser, "role" | "tier" | "status">>, reason: string) => void
  deleteUser: (id: string, reason: string) => void
  addTip: (tip: Omit<VGTip, "id" | "order" | "broken">) => void
  updateTip: (id: string, patch: Partial<VGTip>) => void
  deleteTip: (id: string) => void
  moderate: (id: string, action: string, reason: string) => void
  actionReportedContent: (id: string) => boolean
  addReport: (report: Omit<VGReport, "id" | "createdAt" | "status">) => void
  addServer: (server: Omit<VGServer, "id" | "createdAt">) => void
  updateServer: (id: string, patch: Partial<VGServer>, expectedStatus?: VGServer["status"]) => void
  deleteServer: (id: string) => void
  updateSettings: (settings: VGSettings) => void
  restoreDefaults: () => Promise<void>
  notify: (message: string) => void
}

const KEYS = {
  users: "vg_users",
  session: "vg_session",
  transactions: "vg_transactions",
  servers: "vg_servers",
  games: "vg_games",
  tips: "vg_tips",
  reports: "vg_reports",
  audit: "vg_audit_log",
  settings: "vg_settings",
  seed: "vg_seed_version",
  communityPosts: "vg_community_posts",
  gameOverrides: "vg_game_overrides",
  profileOverrides: "vg_profile_overrides",
  tierOverrides: "vg_tier_overrides",
} as const

const defaultSettings: VGSettings = {
  timezone: "Asia/Manila",
  currency: "PHP",
  popularThreshold: 100000,
  inactivityMinutes: 240,
  tierRules: [
    {
      name: "Free",
      monthly: 0,
      yearly: 0,
      savedCap: 10,
      hostingDiscount: 0,
      description: "Everything needed to explore guides and join the community.",
      perks: ["Browse every guide", "Comment and ask questions", "Save up to 10 games", "Contains ads"],
    },
    {
      name: "Plus",
      monthly: 99,
      yearly: 990,
      savedCap: null,
      hostingDiscount: 10,
      description: "A cleaner library experience with more room to personalize.",
      perks: ["Ad-free browsing", "Unlimited saved games", "Plus badge and themes", "Early guide access", "10% off hosting"],
    },
    {
      name: "Supporter",
      monthly: 199,
      yearly: 1990,
      savedCap: null,
      hostingDiscount: 20,
      description: "For players who want to help shape what Vera covers next.",
      perks: ["Everything in Plus", "Supporters wall", "Vote on upcoming guides", "Gold profile badge", "20% off hosting"],
    },
  ],
}

const defaultProfile = (name: string): Profile => ({
  displayName: name,
  status: "Exploring the library",
  bio: "",
  avatar: name.slice(0, 1).toUpperCase(),
  banner: "#202630",
  accent: "#d1d5db",
  favoriteGames: [],
})

type PublicAtlasUser = {
  id: string
  username: string
  email: string
  createdAt: string
  savedGames: string[]
}

function toAtlasUser(user: PublicAtlasUser): VGUser {
  return {
    id: user.id,
    username: user.username,
    email: user.email,
    passwordHash: "",
    role: "User",
    tier: "Free",
    tierExpiresAt: null,
    status: "Active",
    createdAt: user.createdAt,
    failedAttempts: 0,
    lockedUntil: null,
    profile: defaultProfile(user.username),
    savedGames: Array.isArray(user.savedGames) ? user.savedGames.filter((id) => typeof id === "string") : [],
    authSource: "atlas",
  }
}

const StoreContext = createContext<StoreValue | null>(null)

function read<T>(key: string, fallback: T): T {
  try {
    const value = localStorage.getItem(key)
    return value ? (JSON.parse(value) as T) : fallback
  } catch {
    return fallback
  }
}

function write(key: string, value: unknown) {
  localStorage.setItem(key, JSON.stringify(value))
}

function randomId(prefix: string) {
  return `${prefix}_${crypto.randomUUID()}`
}

function bytesToHex(bytes: Uint8Array) {
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("")
}

async function deriveHash(password: string, saltHex?: string) {
  const salt = saltHex
    ? Uint8Array.from(saltHex.match(/.{1,2}/g) ?? [], (byte) => Number.parseInt(byte, 16))
    : crypto.getRandomValues(new Uint8Array(16))
  const payload = new Uint8Array([...salt, ...new TextEncoder().encode(password)])
  const digest = await crypto.subtle.digest("SHA-256", payload)
  return `${bytesToHex(salt)}:${bytesToHex(new Uint8Array(digest))}`
}

async function verifyHash(password: string, stored: string) {
  const [salt] = stored.split(":")
  return (await deriveHash(password, salt)) === stored
}

function getReceiptNumber(transactions: VGTransaction[]) {
  const highest = transactions.reduce((max, item) => {
    const number = Number(item.receiptNo.split("-").at(-1))
    return Number.isFinite(number) ? Math.max(max, number) : max
  }, 0)
  return `VG-2026-${String(highest + 1).padStart(6, "0")}`
}

function seedReports(): VGReport[] {
  const now = Date.now()
  return [
    { id: "report_1", type: "Post", subject: "Spoiler posted without a warning", reason: "Unmarked ending details", reporter: "pixelpanda", status: "Pending", createdAt: new Date(now - 18 * 60000).toISOString() },
    { id: "report_2", type: "Profile", subject: "Profile banner needs review", reason: "Possibly inappropriate image", reporter: "mossmage", status: "Pending", createdAt: new Date(now - 72 * 60000).toISOString() },
  ]
}

function seedCommunityPosts(): VGCommunityPost[] {
  const now = Date.now()
  const seededComment = (id: string, author: string, body: string, minutesAgo: number): VGCommunityComment => ({
    id,
    authorId: `demo_${author}`,
    author,
    body,
    createdAt: new Date(now - minutesAgo * 60000).toISOString(),
  })

  return [
    {
      id: "community_minecraft_diamonds",
      type: "Question",
      game: "Minecraft",
      title: "Best depth for diamonds after the latest update?",
      body: "I’m setting up a new survival world. What mining route has been working best for you lately?",
      authorId: "demo_pixelpanda",
      author: "pixelpanda",
      score: 184,
      votes: {},
      comments: [seededComment("comment_minecraft_1", "mossmage", "Branch mining around Y -58 has been reliable for me. Bring a water bucket for the lava pockets.", 95), seededComment("comment_minecraft_2", "voidsong", "Caving is faster if you find a big deep cave, but it costs more food and armor.", 72)],
      createdAt: new Date(now - 2 * 3600000).toISOString(),
      solved: true,
      status: "Published",
    },
    {
      id: "community_hades_dialogue",
      type: "Verdict",
      game: "Hades",
      title: "After 80 runs, the dialogue still surprises me",
      body: "The systems are deep without feeling hostile. My favorite discovery was how optional dialogue reacts to tiny choices.",
      authorId: "demo_nyxrunner",
      author: "nyxrunner",
      score: 132,
      votes: {},
      comments: [seededComment("comment_hades_1", "pixelpanda", "The little reactions after a failed run are what made the characters stick for me.", 108)],
      createdAt: new Date(now - 5 * 3600000).toISOString(),
      plus: true,
      status: "Published",
    },
    {
      id: "community_terraria_route",
      type: "Guide",
      game: "Terraria",
      title: "A calm progression route for your first Expert world",
      body: "A low-pressure route through early preparation, first bosses, and the next gear upgrades.",
      authorId: "demo_mossmage",
      author: "mossmage",
      score: 97,
      votes: {},
      comments: [seededComment("comment_terraria_1", "pixelpanda", "This helped me slow down and build a proper arena before the Eye fight.", 155)],
      createdAt: new Date(now - 18 * 3600000).toISOString(),
      status: "Published",
    },
    {
      id: "community_hollow_knight_charms",
      type: "Discussion",
      game: "Hollow Knight",
      title: "Which charm never leaves your loadout?",
      body: "I keep swapping charms around, but I always come back to a faster nail. What is your one constant pick?",
      authorId: "demo_voidsong",
      author: "voidsong",
      score: 71,
      votes: {},
      comments: [seededComment("comment_hollow_1", "nyxrunner", "Shaman Stone for boss attempts. The extra spell damage changes so many fights.", 225), seededComment("comment_hollow_2", "mossmage", "Quick Focus. It gives me just enough room to recover without changing my route.", 190)],
      createdAt: new Date(now - 26 * 3600000).toISOString(),
      status: "Published",
    },
  ]
}

export function VGProvider({ children }: { children: React.ReactNode }) {
  const authEpoch = useRef(0)
  const [ready, setReady] = useState(false)
  const [storageError, setStorageError] = useState(false)
  const [users, setUsers] = useState<VGUser[]>([])
  const [session, setSession] = useState<VGSession | null>(null)
  const [cloudUser, setCloudUser] = useState<VGUser | null>(null)
  const [transactions, setTransactions] = useState<VGTransaction[]>([])
  const [servers, setServers] = useState<VGServer[]>([])
  const [tips, setTips] = useState<VGTip[]>([])
  const [reports, setReports] = useState<VGReport[]>([])
  const [audit, setAudit] = useState<AuditEntry[]>([])
  const [settings, setSettings] = useState<VGSettings>(defaultSettings)
  const [communityPosts, setCommunityPosts] = useState<VGCommunityPost[]>([])
  const [gameOverrides, setGameOverrides] = useState<VGGameOverride[]>([])
  const [profileOverrides, setProfileOverrides] = useState<Record<string, Profile>>({})
  const [tierOverrides, setTierOverrides] = useState<Record<string, { tier: Tier; tierExpiresAt: number | null }>>({})
  const [toast, setToast] = useState("")
  const [clock, setClock] = useState(() => Date.now())

  useEffect(() => {
    const timer = window.setInterval(() => setClock(Date.now()), 60000)
    const update = () => setClock(Date.now())
    document.addEventListener("visibilitychange", update)
    return () => { window.clearInterval(timer); document.removeEventListener("visibilitychange", update) }
  }, [])

  const notify = useCallback((message: string) => {
    setToast(message)
    window.setTimeout(() => setToast(""), 3200)
  }, [])

  const initialize = useCallback(async () => {
    const hasUsers = localStorage.getItem(KEYS.users) !== null
    if (!hasUsers) {
      const admin: VGUser = {
        id: "user_admin_vera",
        username: "adminVera",
        email: "admin@veragaming.demo",
        passwordHash: await deriveHash("Admin@123"),
        role: "Admin",
        tier: "Supporter",
        tierExpiresAt: null,
        status: "Active",
        createdAt: new Date().toISOString(),
        failedAttempts: 0,
        lockedUntil: null,
        profile: { ...defaultProfile("Admin"), status: "Managing GameThread", bio: "Library administrator." },
        savedGames: [],
      }
      const nextUsers = [admin]
      write(KEYS.users, nextUsers)
      write(KEYS.transactions, [])
      write(KEYS.servers, [])
      write(KEYS.tips, [])
      write(KEYS.reports, seedReports())
      write(KEYS.audit, [])
      write(KEYS.settings, defaultSettings)
      localStorage.setItem(KEYS.seed, "2")
    }

    const rawUsers = localStorage.getItem(KEYS.users)
    const parsedUsers: unknown = rawUsers ? JSON.parse(rawUsers) : []
    if (!Array.isArray(parsedUsers) || parsedUsers.some((user) => !user || typeof user !== "object" || typeof user.email !== "string" || typeof user.id !== "string")) {
      throw new Error("Invalid saved account data")
    }
    let nextUsers = parsedUsers as VGUser[]
    if (!nextUsers.some((user) => user.email.toLowerCase() === "admin@email.com")) {
      const adminAccount: VGUser = {
        id: "user_admin_email",
        username: "admin",
        email: "admin@email.com",
        passwordHash: await deriveHash("12345678"),
        role: "Admin",
        tier: "Supporter",
        tierExpiresAt: null,
        status: "Active",
        createdAt: new Date().toISOString(),
        failedAttempts: 0,
        lockedUntil: null,
        profile: { ...defaultProfile("Admin"), status: "Managing GameThread", bio: "Library administrator." },
        savedGames: [],
      }
      nextUsers = [...nextUsers, adminAccount]
      write(KEYS.users, nextUsers)
    }
    const nextSession = read<VGSession | null>(KEYS.session, null)
    setUsers(nextUsers)
    setTransactions(read(KEYS.transactions, []))
    setServers(read(KEYS.servers, []))
    setTips(read(KEYS.tips, []))
    setReports(read(KEYS.reports, []))
    setAudit(read(KEYS.audit, []))
    setSettings(read(KEYS.settings, defaultSettings))
    const hasCommunityPosts = localStorage.getItem(KEYS.communityPosts) !== null
    const savedCommunityPosts = hasCommunityPosts ? read<VGCommunityPost[]>(KEYS.communityPosts, []) : seedCommunityPosts()
    if (!hasCommunityPosts) write(KEYS.communityPosts, savedCommunityPosts)
    setCommunityPosts(savedCommunityPosts)
    setGameOverrides(read(KEYS.gameOverrides, []))
    setProfileOverrides(read(KEYS.profileOverrides, {}))
    setTierOverrides(read(KEYS.tierOverrides, {}))

    if (nextSession && nextSession.expiresAt > Date.now()) {
      const account = nextUsers.find((user) => user.id === nextSession.userId)
      if (account?.status === "Active") setSession(nextSession)
      else {
        localStorage.removeItem(KEYS.session)
        setSession(null)
      }
    } else {
      if (nextSession) {
        localStorage.removeItem(KEYS.session)
        notify("Your session expired. Log in again to continue where you left off.")
      }
      setSession(null)
    }
    setReady(true)
  }, [notify])

  useEffect(() => {
    void initialize().catch(() => { setStorageError(true); setReady(true) })
  }, [initialize])

  useEffect(() => {
    let active = true
    const epoch = authEpoch.current
    void fetch("/api/auth/me", { cache: "no-store" })
      .then(async (response) => response.ok ? response.json() as Promise<{ user?: PublicAtlasUser | null }> : null)
      .then((payload) => {
        if (!active || epoch !== authEpoch.current || !payload?.user) return
        const user = toAtlasUser(payload.user)
        setCloudUser(user)
        setUsers((current) => [...current.filter((item) => item.authSource !== "atlas"), user])
      })
      .catch(() => undefined)
    return () => { active = false }
  }, [])

  useEffect(() => {
    const sync = (event: StorageEvent) => {
      if (event.key === "vg_cloud_logout") {
        authEpoch.current++
        setCloudUser(null)
        setUsers((current) => current.filter((user) => user.authSource !== "atlas"))
        return
      }
      if (!Object.values(KEYS).includes(event.key as never)) return
      void initialize().catch(() => { setStorageError(true); setReady(true) })
      if (event.key === KEYS.session && event.newValue === null) {
        notify("You were signed out in another tab.")
      }
    }
    window.addEventListener("storage", sync)
    return () => window.removeEventListener("storage", sync)
  }, [initialize, notify])

  useEffect(() => {
    if (!session) return
    let lastWrite = 0
    const expired = (current: VGSession, now: number) => current.expiresAt <= now || (settings.inactivityMinutes > 0 && current.lastActiveAt + settings.inactivityMinutes * 60000 <= now)
    const checkExpiry = () => {
      const now = Date.now()
      setSession((current) => {
        if (!current || !expired(current, now)) return current
        localStorage.removeItem(KEYS.session)
        return null
      })
    }
    checkExpiry()
    const timer = window.setInterval(checkExpiry, 1000)
    const activity = () => {
      const now = Date.now()
      if (now - lastWrite < 60000) return
      lastWrite = now
      setSession((current) => {
        if (!current) return null
        if (expired(current, now)) { localStorage.removeItem(KEYS.session); return null }
        const next = { ...current, lastActiveAt: now }
        write(KEYS.session, next)
        return next
      })
    }
    const events: Array<keyof WindowEventMap> = ["click", "keydown", "scroll"]
    events.forEach((event) => window.addEventListener(event, activity, { passive: true }))
    return () => { window.clearInterval(timer); events.forEach((event) => window.removeEventListener(event, activity)) }
  }, [session?.userId, settings.inactivityMinutes])

  const persistUsers = (next: VGUser[]) => {
    setUsers(next)
    write(KEYS.users, next.filter((user) => user.authSource !== "atlas"))
    const updatedCloudUser = next.find((user) => user.authSource === "atlas" && user.id === cloudUser?.id)
    if (updatedCloudUser) {
      const nextTierOverrides = {
        ...tierOverrides,
        [updatedCloudUser.id]: {
          tier: updatedCloudUser.tier,
          tierExpiresAt: updatedCloudUser.tierExpiresAt,
        },
      }
      setTierOverrides(nextTierOverrides)
      write(KEYS.tierOverrides, nextTierOverrides)
      setCloudUser({
        ...updatedCloudUser,
        profile: profileOverrides[updatedCloudUser.id] ?? updatedCloudUser.profile,
      })
    }
  }

  const persistTransactions = (next: VGTransaction[]) => {
    setTransactions(next)
    write(KEYS.transactions, next)
  }

  const addAudit = (action: string, reason: string) => {
    const entry: AuditEntry = {
      id: randomId("audit"),
      actorId: session?.userId ?? "system",
      action,
      reason,
      createdAt: new Date().toISOString(),
    }
    const next = [entry, ...audit]
    setAudit(next)
    write(KEYS.audit, next)
  }

  const login = async (identity: string, password: string, remember: boolean, adminOnly = false): Promise<LoginResult> => {
    const epoch = ++authEpoch.current
    const normalized = identity.trim().toLowerCase()
    const account = users.find((user) => user.authSource !== "atlas" && (user.email.toLowerCase() === normalized || user.username.toLowerCase() === normalized))
    let localFailure: LoginResult | null = null

    if (account) {
      if (account.status === "Suspended") {
        localFailure = { ok: false, message: "This account is suspended. Contact an administrator for help." }
      } else if (account.lockedUntil && account.lockedUntil > Date.now()) {
        localFailure = { ok: false, message: "Too many attempts. Try again when the countdown ends.", lockedUntil: account.lockedUntil }
      } else if (await verifyHash(password, account.passwordHash)) {
        if (epoch !== authEpoch.current) return { ok: false, message: "Sign-in was cancelled. Please try again." }
        if (adminOnly && account.role !== "Admin" && account.role !== "Moderator") return { ok: false, message: "This account does not have moderation access." }
        void fetch("/api/auth/logout", { method: "POST" }).catch(() => undefined)
        setCloudUser(null)
        const now = Date.now()
        const length = (remember ? 30 : 7) * 24 * 60 * 60 * 1000
        const nextSession: VGSession = {
          userId: account.id,
          token: crypto.randomUUID(),
          createdAt: now,
          lastActiveAt: now,
          expiresAt: now + length,
        }
        persistUsers(users.map((user) => user.id === account.id ? { ...user, failedAttempts: 0, lockedUntil: null } : user))
        setSession(nextSession)
        write(KEYS.session, nextSession)
        return { ok: true }
      } else {
        const attempts = (account.failedAttempts ?? 0) + 1
        const lockedUntil = attempts >= 5 ? Date.now() + 5 * 60000 : null
        persistUsers(users.map((user) => user.id === account.id ? { ...user, failedAttempts: lockedUntil ? 0 : attempts, lockedUntil } : user))
        localFailure = { ok: false, message: lockedUntil ? "Five attempts reached. Login is locked for 5 minutes." : "Email, username, or password is incorrect.", lockedUntil: lockedUntil ?? undefined }
      }
    }

    if (adminOnly) return localFailure ?? { ok: false, message: "Email, username, or password is incorrect." }

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identity, password, remember }),
      })
      const payload = await response.json() as { user?: PublicAtlasUser; message?: string }
      if (epoch !== authEpoch.current) return { ok: false, message: "Sign-in was cancelled. Please try again." }
      if (!response.ok || !payload.user) {
        return { ok: false, message: payload.message ?? localFailure?.message ?? "Email, username, or password is incorrect." }
      }

      localStorage.removeItem(KEYS.session)
      setSession(null)
      const atlasUser = toAtlasUser(payload.user)
      setCloudUser(atlasUser)
      setUsers((current) => [...current.filter((user) => user.authSource !== "atlas"), atlasUser])
      return { ok: true }
    } catch {
      return { ok: false, message: "Account sign-in is temporarily unavailable. Please try again shortly." }
    }
  }

  const signup = async (input: SignupInput) => {
    const epoch = ++authEpoch.current
    if (!input.consent) return { ok: false, message: "Consent is required under the Data Privacy Act." }
    if (users.some((user) => user.authSource !== "atlas" && user.email.toLowerCase() === input.email.toLowerCase())) return { ok: false, message: "That email already has an account. Log in instead." }
    if (users.some((user) => user.authSource !== "atlas" && user.username.toLowerCase() === input.username.toLowerCase())) return { ok: false, message: "That username is taken. Try another." }

    try {
      const response = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      })
      const payload = await response.json() as { user?: PublicAtlasUser; message?: string }
      if (epoch !== authEpoch.current) return { ok: false, message: "Account creation finished after sign-out. Please log in again." }
      if (!response.ok || !payload.user) {
        return { ok: false, message: payload.message ?? "Account storage is temporarily unavailable." }
      }

      localStorage.removeItem(KEYS.session)
      setSession(null)
      const atlasUser = toAtlasUser(payload.user)
      setCloudUser(atlasUser)
      setUsers((current) => [...current.filter((user) => user.authSource !== "atlas"), atlasUser])
      return { ok: true, message: "Account created." }
    } catch {
      return { ok: false, message: "Account storage is temporarily unavailable. Please try again shortly." }
    }
  }

  const logout = (reason = "You have been logged out.") => {
    authEpoch.current++
    try { localStorage.setItem("vg_cloud_logout", crypto.randomUUID()) } catch { /* Storage may be unavailable. */ }
    localStorage.removeItem(KEYS.session)
    setSession(null)
    setCloudUser(null)
    setUsers((current) => current.filter((user) => user.authSource !== "atlas"))
    void fetch("/api/auth/logout", { method: "POST" }).then((response) => {
      if (!response.ok) notify("Signed out here, but the account service could not revoke the session.")
    }).catch(() => notify("Signed out here, but the account service could not revoke the session."))
    notify(reason)
  }

  const currentUserBase = useMemo(
    () => cloudUser ?? users.find((user) => user.id === session?.userId) ?? null,
    [cloudUser, users, session],
  )

  const currentUser = useMemo(() => {
    if (!currentUserBase) return null
    const profile = profileOverrides[currentUserBase.id]
    const tier = tierOverrides[currentUserBase.id]
    const effectiveTier = tier?.tier ?? currentUserBase.tier
    const effectiveExpiry = tier ? tier.tierExpiresAt : currentUserBase.tierExpiresAt
    return {
      ...currentUserBase,
      ...(profile ? { profile } : {}),
      tier: effectiveExpiry !== null && effectiveExpiry <= clock ? "Free" as const : effectiveTier,
      tierExpiresAt: effectiveExpiry !== null && effectiveExpiry <= clock ? null : effectiveExpiry,
    }
  }, [currentUserBase, profileOverrides, tierOverrides, clock])

  const updateProfile = (profile: Profile) => {
    if (!currentUser) return
    if (currentUser.authSource === "atlas") {
      const next = { ...profileOverrides, [currentUser.id]: profile }
      setProfileOverrides(next)
      write(KEYS.profileOverrides, next)
      setCloudUser((user) => user?.id === currentUser.id ? { ...user, profile } : user)
    } else {
      persistUsers(users.map((user) => user.id === currentUser.id ? { ...user, profile } : user))
    }
    notify("Profile saved.")
  }

  const createCommunityPost = (input: { type: VGPostType; game: string; title: string; body: string }) => {
    if (!currentUser) return null
    const title = input.title.trim()
    const body = input.body.trim()
    if (!title || input.body.length > 300) return null
    const post: VGCommunityPost = {
      id: randomId("post"),
      type: input.type,
      game: input.game,
      title,
      body,
      authorId: currentUser.id,
      author: currentUser.profile.displayName.trim() || currentUser.username,
      score: 0,
      votes: {},
      comments: [],
      createdAt: new Date().toISOString(),
      status: "Published",
    }
    const next = [post, ...communityPosts]
    setCommunityPosts(next)
    write(KEYS.communityPosts, next)
    return post
  }

  const addCommunityComment = (postId: string, value: string) => {
    if (!currentUser) return null
    const body = value.trim()
    if (!body) return null
    let added: VGCommunityComment | null = null
    const next = communityPosts.map((post) => {
      if (post.id !== postId || post.status !== "Published") return post
      added = {
        id: randomId("comment"),
        authorId: currentUser.id,
        author: currentUser.profile.displayName.trim() || currentUser.username,
        body,
        createdAt: new Date().toISOString(),
      }
      return { ...post, comments: [...post.comments, added] }
    })
    if (!added) return null
    setCommunityPosts(next)
    write(KEYS.communityPosts, next)
    return added
  }

  const voteCommunityPost = (postId: string, direction: 1 | -1) => {
    if (!currentUser) return
    const next = communityPosts.map((post) => {
      if (post.id !== postId || post.status !== "Published") return post
      const votes = { ...post.votes }
      const previous = votes[currentUser.id]
      let score = post.score
      if (previous === direction) {
        delete votes[currentUser.id]
        score -= direction
      } else {
        votes[currentUser.id] = direction
        score += direction - (previous ?? 0)
      }
      return { ...post, score, votes }
    })
    setCommunityPosts(next)
    write(KEYS.communityPosts, next)
  }

  const updateCommunityPostStatus = (postId: string, status: "Published" | "Hidden") => {
    const next = communityPosts.map((post) => post.id === postId ? { ...post, status } : post)
    setCommunityPosts(next)
    write(KEYS.communityPosts, next)
    addAudit(status === "Hidden" ? "Hid community post" : "Restored community post", postId)
  }

  const deleteCommunityPost = (postId: string) => {
    const next = communityPosts.filter((post) => post.id !== postId)
    setCommunityPosts(next)
    write(KEYS.communityPosts, next)
    addAudit("Deleted community post", postId)
  }

  const updateGameOverride = (slug: string, patch: Partial<Omit<VGGameOverride, "slug">>) => {
    const current = gameOverrides.find((item) => item.slug === slug)
    const nextOverride: VGGameOverride = { ...current, ...patch, slug }
    const next = current
      ? gameOverrides.map((item) => item.slug === slug ? nextOverride : item)
      : [...gameOverrides, nextOverride]
    setGameOverrides(next)
    write(KEYS.gameOverrides, next)
    addAudit("Updated game guide settings", slug)
  }

  const toggleSaved = async (gameId: string) => {
    if (!currentUser) return { ok: false, message: "Log in to save games." }
    const rule = settings.tierRules.find((tier) => tier.name === currentUser.tier) ?? settings.tierRules[0]
    const saved = currentUser.savedGames ?? []
    if (!saved.includes(gameId) && rule.savedCap !== null && saved.length >= rule.savedCap) {
      return { ok: false, message: `${rule.name} demo accounts can save ${rule.savedCap} games. Paid plan benefits are previews.` }
    }
    const nextSaved = saved.includes(gameId) ? saved.filter((id) => id !== gameId) : [...saved, gameId]
    if (currentUser.authSource === "atlas") {
      const epoch = authEpoch.current
      const applySavedGames = (savedGames: string[]) => {
        if (epoch !== authEpoch.current) return
        const updated = { ...currentUser, savedGames }
        setCloudUser(updated)
        setUsers((current) => [...current.filter((user) => user.id !== updated.id), updated])
      }
      applySavedGames(nextSaved)
      try {
        const response = await fetch("/api/account/saved-games", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ gameId, saved: !saved.includes(gameId) }),
        })
        const payload = await response.json() as { savedGames?: string[]; message?: string }
        if (!response.ok || !Array.isArray(payload.savedGames)) {
          applySavedGames(saved)
          return { ok: false, message: payload.message ?? "Saved games are temporarily unavailable." }
        }
        applySavedGames(payload.savedGames)
      } catch {
        applySavedGames(saved)
        return { ok: false, message: "Saved games are temporarily unavailable. Please try again." }
      }
    } else {
      persistUsers(users.map((user) => user.id === currentUser.id ? { ...user, savedGames: nextSaved } : user))
    }
    return { ok: true, message: saved.includes(gameId) ? "Removed from saved games." : "Game saved." }
  }

  const createTransaction = (
    item: Omit<VGTransaction, "id" | "receiptNo" | "userId" | "vat" | "createdAt" | "nextRenewalAt" | "status">,
  ) => {
    if (!currentUser) return null
    const now = new Date()
    const total = Math.round(item.unitPrice * item.quantity * (1 - item.discountRate / 100) * 100) / 100
    const transaction: VGTransaction = {
      ...item,
      id: randomId("transaction"),
      receiptNo: getReceiptNumber(transactions),
      userId: currentUser.id,
      vat: Math.round((total - total / 1.12) * 100) / 100,
      total,
      status: "Paid",
      createdAt: now.toISOString(),
      nextRenewalAt: new Date(now.getTime() + (item.billingPeriod === "Yearly" ? 365 : 30) * 86400000).toISOString(),
    }
    persistTransactions([...transactions, transaction])
    return transaction
  }

  const purchaseTier = (tier: Tier, yearly: boolean, method: VGTransaction["method"]) => {
    if (!currentUser || tier === "Free") return null
    const rule = settings.tierRules.find((item) => item.name === tier)!
    const transaction = createTransaction({
      item: `${tier} membership`,
      kind: "Subscription",
      billingPeriod: yearly ? "Yearly" : "Monthly",
      quantity: 1,
      unitPrice: yearly ? rule.yearly : rule.monthly,
      discountRate: 0,
      total: yearly ? rule.yearly : rule.monthly,
      method,
    })
    if (transaction) {
      persistUsers(users.map((user) => user.id === currentUser.id ? { ...user, tier, tierExpiresAt: new Date(transaction.nextRenewalAt).getTime() } : user))
      addAudit(`Purchased ${tier}`, transaction.receiptNo)
    }
    return transaction
  }

  const chooseFree = () => {
    if (!currentUser) return
    persistUsers(users.map((user) => user.id === currentUser.id ? { ...user, tier: "Free", tierExpiresAt: null } : user))
    notify("Free demo plan selected. No payment was changed.")
  }

  const purchaseServer = (input: { name: string; game: string; region: string; plan: string; price: number; maxPlayers: number; specs: string; method: VGTransaction["method"] }) => {
    if (!currentUser) return null
    const discountRate = settings.tierRules.find((rule) => rule.name === currentUser.tier)?.hostingDiscount ?? 0
    const transaction = createTransaction({
      item: `${input.game} ${input.plan} server`,
      kind: "Hosting",
      billingPeriod: "Monthly",
      quantity: 1,
      unitPrice: input.price,
      discountRate,
      total: input.price,
      method: input.method,
      server: { name: input.name, game: input.game, region: input.region, specs: input.specs },
    })
    if (transaction) {
      const server: VGServer = {
        id: randomId("server"),
        name: input.name,
        game: input.game,
        ownerId: currentUser.id,
        plan: input.plan,
        region: input.region,
        status: "Provisioning",
        players: 0,
        maxPlayers: input.maxPlayers,
        cpu: 12,
        ram: 24,
        uptime: "0 min",
        receiptNo: transaction.receiptNo,
        createdAt: new Date().toISOString(),
      }
      const next = [...servers, server]
      setServers(next)
      write(KEYS.servers, next)
      addAudit("Created server", `${server.name} · ${transaction.receiptNo}`)
    }
    return transaction
  }

  const refund = (transactionId: string, reason: string) => {
    const transaction = transactions.find((item) => item.id === transactionId)
    if (!transaction || transaction.status === "Refunded") return
    persistTransactions(transactions.map((item) => item.id === transactionId ? { ...item, status: "Refunded" } : item))
    if (transaction.kind === "Subscription") {
      const remaining = transactions
        .filter((item) => item.id !== transaction.id && item.userId === transaction.userId && item.kind === "Subscription" && item.status === "Paid")
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0]
      const nextTier = remaining?.item.split(" ")[0]
      const tier = nextTier === "Plus" || nextTier === "Supporter" ? nextTier : "Free"
      persistUsers(users.map((user) => user.id === transaction.userId
        ? { ...user, tier, tierExpiresAt: remaining ? new Date(remaining.nextRenewalAt).getTime() : null }
        : user))
    } else {
      const linkedServer = servers.find((server) => server.receiptNo === transaction.receiptNo)
      if (linkedServer) {
        const nextServers = servers.map((server) => server.id === linkedServer.id ? { ...server, status: "Suspended" as const } : server)
        setServers(nextServers)
        write(KEYS.servers, nextServers)
      }
    }
    addAudit(`Refunded ${transaction.receiptNo}`, reason)
    notify(transaction.kind === "Subscription"
      ? "Demo subscription refunded; plan access was updated."
      : "Demo hosting transaction refunded; its server was suspended.")
  }

  const changeUser = (id: string, patch: Partial<Pick<VGUser, "role" | "tier" | "status">>, reason: string) => {
    persistUsers(users.map((user) => user.id === id ? { ...user, ...patch } : user))
    addAudit("Updated user access", reason)
    notify("User updated.")
  }

  const deleteUser = (id: string, reason: string) => {
    persistUsers(users.filter((user) => user.id !== id))
    addAudit("Deleted user", reason)
    notify("Demo account deleted.")
  }

  const addTip = (tip: Omit<VGTip, "id" | "order" | "broken">) => {
    const next = [...tips, { ...tip, id: randomId("tip"), order: tips.length, broken: false }]
    setTips(next)
    write(KEYS.tips, next)
    addAudit("Added game tip", tip.title)
    notify("Tip saved.")
  }

  const updateTip = (id: string, patch: Partial<VGTip>) => {
    const next = tips.map((tip) => tip.id === id ? { ...tip, ...patch } : tip)
    setTips(next)
    write(KEYS.tips, next)
    notify("Tip updated.")
  }

  const deleteTip = (id: string) => {
    const next = tips.filter((tip) => tip.id !== id)
    setTips(next)
    write(KEYS.tips, next)
    addAudit("Deleted game tip", id)
    notify("Tip deleted.")
  }

  const moderate = (id: string, action: string, reason: string) => {
    const next = reports.map((report) => report.id === id ? {
      ...report,
      status: action === "Dismiss" ? "Dismissed" as const : action === "Reopen" ? "Pending" as const : "Actioned" as const,
    } : report)
    setReports(next)
    write(KEYS.reports, next)
    addAudit(`${action} report`, reason)
    notify(`${action} completed.`)
  }

  const actionReportedContent = (id: string) => {
    if (!currentUser) return false
    const result = actionReport(currentUser.role, reports, communityPosts, id)
    if (!result) return false
    setCommunityPosts(result.posts)
    write(KEYS.communityPosts, result.posts)
    setReports(result.reports)
    write(KEYS.reports, result.reports)
    addAudit("Actioned reported content", `${result.report.type}: ${result.report.targetId}`)
    return true
  }

  const addReport = (report: Omit<VGReport, "id" | "createdAt" | "status">) => {
    const next = [{ ...report, id: randomId("report"), status: "Pending" as const, createdAt: new Date().toISOString() }, ...reports]
    setReports(next)
    write(KEYS.reports, next)
  }

  const addServer = (server: Omit<VGServer, "id" | "createdAt">) => {
    const next = [...servers, { ...server, id: randomId("server"), createdAt: new Date().toISOString() }]
    setServers(next)
    write(KEYS.servers, next)
    notify("Server created.")
  }

  const updateServer = (id: string, patch: Partial<VGServer>, expectedStatus?: VGServer["status"]) => {
    // Read the most recent persisted array so batched controls can update
    // multiple servers without overwriting each other's changes.
    const latestServers = read(KEYS.servers, servers)
    if (expectedStatus && !latestServers.some((server) => server.id === id && server.status === expectedStatus)) return
    const next = latestServers.map((server) => server.id === id ? { ...server, ...patch } : server)
    setServers(next)
    write(KEYS.servers, next)
    addAudit("Updated server", `${id}: ${JSON.stringify(patch)}`)
  }

  const deleteServer = (id: string) => {
    const next = servers.filter((server) => server.id !== id)
    setServers(next)
    write(KEYS.servers, next)
    addAudit("Deleted server", id)
    notify("Server deleted.")
  }

  const updateSettings = (next: VGSettings) => {
    setSettings(next)
    write(KEYS.settings, next)
    notify("Settings saved.")
  }

  const restoreDefaults = async () => {
    const seedAdminIds = new Set(["user_admin_vera", "user_admin_email"])
    const resetUsers = users.map((user) => {
      const isSeedAdmin = seedAdminIds.has(user.id)
      const profile = defaultProfile(isSeedAdmin ? "Admin" : user.username)
      return {
        ...user,
        role: isSeedAdmin ? "Admin" as const : "User" as const,
        tier: isSeedAdmin ? "Supporter" as const : "Free" as const,
        tierExpiresAt: null,
        status: "Active" as const,
        failedAttempts: 0,
        lockedUntil: null,
        profile: isSeedAdmin
          ? { ...profile, status: "Managing GameThread", bio: "Library administrator." }
          : profile,
      }
    })
    setUsers(resetUsers)
    write(KEYS.users, resetUsers.filter((user) => user.authSource !== "atlas"))
    const resetCloudUser = resetUsers.find((user) => user.authSource === "atlas" && user.id === cloudUser?.id)
    if (resetCloudUser) setCloudUser(resetCloudUser)

    const seededPosts = seedCommunityPosts()
    const seededReports = seedReports()
    setTransactions([])
    setServers([])
    setTips([])
    setReports(seededReports)
    setAudit([])
    setSettings(defaultSettings)
    setCommunityPosts(seededPosts)
    setGameOverrides([])
    setProfileOverrides({})
    setTierOverrides({})
    write(KEYS.transactions, [])
    write(KEYS.servers, [])
    write(KEYS.tips, [])
    write(KEYS.reports, seededReports)
    write(KEYS.audit, [])
    write(KEYS.settings, defaultSettings)
    write(KEYS.communityPosts, seededPosts)
    write(KEYS.gameOverrides, [])
    write(KEYS.profileOverrides, {})
    write(KEYS.tierOverrides, {})
    localStorage.removeItem("vg_campfire_preferences")
    localStorage.setItem(KEYS.seed, "3")
    notify("Demo data restored. Accounts and saved games were kept.")
  }

  const value: StoreValue = {
    ready,
    currentUser,
    users,
    transactions,
    servers,
    tips,
    reports,
    audit,
    settings,
    communityPosts,
    gameOverrides,
    toast,
    login,
    signup,
    logout,
    updateProfile,
    createCommunityPost,
    addCommunityComment,
    voteCommunityPost,
    updateCommunityPostStatus,
    deleteCommunityPost,
    updateGameOverride,
    toggleSaved,
    purchaseTier,
    chooseFree,
    purchaseServer,
    refund,
    changeUser,
    deleteUser,
    addTip,
    updateTip,
    deleteTip,
    moderate,
    actionReportedContent,
    addReport,
    addServer,
    updateServer,
    deleteServer,
    updateSettings,
    restoreDefaults,
    notify,
  }

  return (
    <StoreContext.Provider value={value}>
      {storageError && <div role="alert" className="storage-warning">Browser demo data could not be loaded. You can browse guides, but local account data may be unavailable. Existing data has not been reset.</div>}
      {!ready ? <LibraryLoading /> : children}
      {toast && <div aria-live="polite" className="toast" role="status">{toast}</div>}
    </StoreContext.Provider>
  )
}

export function useVG() {
  const value = useContext(StoreContext)
  if (!value) throw new Error("useVG must be used inside VGProvider")
  return value
}

export function formatPHT(iso: string) {
  return new Intl.DateTimeFormat("en-PH", {
    timeZone: "Asia/Manila",
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    second: "2-digit",
    timeZoneName: "short",
  }).format(new Date(iso))
}

export function formatDatePHT(date = new Date()) {
  return new Intl.DateTimeFormat("en-PH", {
    timeZone: "Asia/Manila",
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date)
}

export function relativeTime(iso: string) {
  const seconds = Math.max(1, Math.round((Date.now() - new Date(iso).getTime()) / 1000))
  if (seconds < 60) return `${seconds} sec ago`
  const minutes = Math.floor(seconds / 60)
  if (minutes < 60) return `${minutes} min ago`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours} hr ago`
  return `${Math.floor(hours / 24)} days ago`
}
