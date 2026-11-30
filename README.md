# GameThread

GameThread is a gaming library built with Next.js, React, Tailwind CSS, and MongoDB Atlas for new account sign-ins and saved games. Browsing and the simulated community, subscriptions, and servers remain demo features.

[Live site](https://game-thread.netlify.app/) · [Run locally](#run-on-windows) · [Source repository](https://github.com/zuluyugi-dev/GameThread)

## Run on Windows

Use **Node 24.22.1** and **pnpm 10.34.3** (also pinned in `.mise.toml` and `package.json`). From PowerShell in this folder:

```powershell
pnpm install --frozen-lockfile
pnpm dev
```

![GameThread homepage preview](docs/preview.webp)

Open http://localhost:3000. To use a different port, run `pnpm dev --port 3002`.
The checked-in `.npmrc` uses pnpm's hoisted layout to avoid dependency symlink permission failures on Windows.

## MongoDB Atlas

New sign-ups and saved games use the free Atlas cluster configured for this project. Local setup requires a gitignored `.env.local` containing the Atlas connection settings:

```text
MONGODB_HOST=your-cluster.mongodb.net
MONGODB_USERNAME=your-scoped-database-user
MONGODB_PASSWORD=your-database-user-password
MONGODB_DATABASE=veras_gaming
```

The application database user should have `readWrite` on `veras_gaming` only. Never commit `.env.local`. New account passwords are hashed on the server with scrypt, sessions use an httpOnly cookie with a server-side record, and saved game IDs are checked against the catalog. Existing browser-only accounts and their `vg_*` storage keys are preserved; they are not imported into Atlas. The seeded local admin and demo dashboard remain browser-only.

The account API uses MongoDB-backed fixed-window counters shared across application instances: login is limited per normalized identity and per network, while signup is limited per network. On Vercel, the application uses Vercel's forwarded client address; on other hosts it treats callers as one shared, unattributed network rather than trusting a client-controlled header. This conservative fallback can throttle unrelated users, so a trusted ingress or dedicated abuse-prevention service should be configured before public use outside Vercel. Counters use hashed keys and expire through a MongoDB TTL index. They count attempts, including successful logins; they are not a replacement for comprehensive bot mitigation. If MongoDB or index creation is unavailable, account requests fail closed. Account endpoints reject bodies over 8 KiB.

If account creation succeeds but creating the first session fails, the signup form asks the user to log in once the service is available; it does not remove the account. If logout cannot revoke the server session, the browser cookie is still cleared and a warning is returned. The session record may remain valid until expiration. Never test these paths against a database containing real users; use an isolated test deployment and database.

If your shell has an older Node/pnpm, the pinned tools can run through npm's cache:

```powershell
npm exec --yes --package=node@24.22.1 --package=pnpm@10.34.3 -- pnpm install --frozen-lockfile
npm exec --yes --package=node@24.22.1 --package=pnpm@10.34.3 -- pnpm dev
```

## Production preview

```powershell
pnpm typecheck
pnpm build
pnpm test
pnpm start
```

Stop the development server first, or run `pnpm start --port 3001`.
`NEXT_PUBLIC_SITE_URL` is optional and controls the canonical metadata base when hosting on another origin.

## Isolated integration checks

After `pnpm build`, run `pnpm test:integration` and `pnpm test:browser`. Install the browser once with `pnpm exec playwright install chromium --only-shell`. The first database test downloads a MongoDB binary (the Windows download is large) and needs network access and free disk space; subsequent runs use the cached binary. It starts an ephemeral database bound to loopback, uses a `vera_test_` database and synthetic accounts, and stops it afterwards. The development-only fixture accepts a port, never a remote connection string; production ignores it. Do not point tests at Atlas or a database containing real users.

The database suite exercises real account handlers, concurrent requests and selected failure cases. The browser suite uses a separate server with database access disabled and intercepts account API requests; its moderator actions remain browser-local. These checks do not replace deployed infrastructure, security, accessibility or user-research validation.

## Demo data and accounts

- Edit game content in `src/lib/game-catalog.ts`. Its stable slugs also identify saved games. Covers are in `public/game-covers/`.
- All 10 catalog entries are newly authored demo guides. Ratings, difficulty, play counts, verdicts and community statistics are samples, not live measurements.
- Hytale's year refers to Early Access. Other release years refer to full releases, including Valheim's 2026 full release.
- New sign-ups use Atlas; existing browser accounts, saved games, settings and other demo records stay in this browser's local storage. Refreshing preserves local records; another browser or port has separate local storage. Clearing site storage removes those local records.
- The `/admin-portal` interface and its seeded admin account remain a browser-only demo. Atlas sign-ups receive the regular `User` role and do not grant admin access. The catalog is edited in source; there is no CMS `/admin`.
- Browser-local Moderator accounts can access a limited moderation workspace. New reports identify the local post or reply; moderators can hide a reported post or remove a reported reply. Older reports without target IDs can only be marked reviewed. These role checks and changes are a local simulation, not server-side access control.
- Subscriptions, checkout, community samples and server controls are simulations. No money is charged and no real game server is provisioned. This browser account system is for local demonstration, not public production authentication.

## Game metadata sources

Developer, release and broad gameplay details were checked against these official publisher/developer pages on November 5, 2026. Guide tips and verdicts are original sample editorial content.

| Game | Primary source |
| --- | --- |
| Minecraft | [Minecraft overview](https://www.minecraft.net/en-us/about-minecraft), [Xbox release history](https://news.xbox.com/en-us/2024/05/17/minecraft-15-years-most-important-moments/) |
| Terraria | [Publisher's Steam listing](https://store.steampowered.com/app/105600/Terraria/) |
| Hytale | [Developer's Early Access announcement](https://hytale.com/news/2026/1/hytale-is-finally-here) |
| Undertale | [Publisher's Steam listing](https://store.steampowered.com/app/391540/Undertale/) |
| Valheim | [Publisher's Steam listing](https://store.steampowered.com/app/892970/Valheim/) |
| Portal 2 | [Valve's Steam listing](https://store.steampowered.com/app/620/Portal_2/) |
| Hades | [Publisher's Steam listing](https://store.steampowered.com/app/1145360/Hades/) |
| Doom Eternal | [Bethesda launch announcement](https://bethesda.net/en-US/news/prepare-to-raze-hell-doom-eternal) |
| Hollow Knight | [Publisher's Steam listing](https://store.steampowered.com/app/367520/Hollow_Knight/) |
| Celeste | [Publisher's Steam listing](https://store.steampowered.com/app/504230/Celeste/) |

## Performance and caching

All displayed raster artwork is WebP and is served through Next.js image optimization. The unused PNG source covers, duplicate hero exports, and unused mobile artwork were removed: the public asset folder decreased from 17.65 MB to 4.58 MB. The SVG favicon remains a small vector asset.

Public artwork uses a one-hour browser cache and a one-day CDN cache with background revalidation. Optimized images have a one-day minimum cache TTL. Next.js prerenders the page shells and fingerprints the JavaScript/CSS bundles. Account APIs explicitly use private, no-store responses; user/session data is never stored in a shared page cache. The existing MongoDB connection pool is reused between requests. The admin and authentication dialogs load in separate client bundles, and carousel autoplay stops offscreen, in background tabs, and for reduced-motion preferences.

## Vercel deployment

The Vercel project is `veras-gaming-library` under Sean's projects. Configure the four MongoDB settings above as sensitive production/preview environment variables. `NEXT_PUBLIC_SITE_URL` can override the canonical origin; otherwise Vercel's production hostname is used. The repository's `vercel.json` installs the frozen pnpm lockfile and runs the production build. Use Node 24.x on Vercel (local development remains pinned to 24.22.1).

The deployment preserves the split described above: Atlas authentication and saved games, browser-only profiles/community/admin and simulated subscriptions/server requests. Browser-local data does not transfer automatically from localhost to the hosted origin. Vercel's private GitHub integration requires repository access separately from CLI deployment access.

### Support inbox

Signed-in players can open **Ask staff** to send a private ticket and view replies. Set `GAMETHREAD_SUPPORT_AGENT_IDS` on the server to a comma-separated list of trusted Atlas account IDs. Those accounts can open the staff inbox at `/support` and reply to tickets. The Moderator and Administrator choices label requests in the shared staff inbox. Support tickets are stored in the MongoDB `support_tickets` collection.

### Deploy to Netlify

Import the repository that contains this version of GameThread into Netlify. The included configuration runs the Next.js build and uses the Next.js runtime for API routes and image optimization.

Set these variables in Netlify for the deployed app:

- `MONGODB_HOST`, `MONGODB_USERNAME`, `MONGODB_PASSWORD`, and `MONGODB_DATABASE` for MongoDB Atlas.
- `GAMETHREAD_SUPPORT_AGENT_IDS` with the existing Atlas IDs authorized to read and reply to tickets.
- `NEXT_PUBLIC_SITE_URL` with the site's HTTPS URL for metadata.

Use the normal GameThread account credentials for **Sign in to inbox**. The account ID must be in the server allowlist. The browser-only admin account manages local data.

[Netlify Next.js setup](https://docs.netlify.com/build/frameworks/framework-setup-guides/nextjs/overview/)
