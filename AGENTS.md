# Vera’s Gaming Library

Standalone Next.js App Router, React and Tailwind CSS local demo.

- Use Node 24.22.1 and pnpm 10.34.3, pinned in `.mise.toml` and `package.json`.
- Install with `pnpm install --frozen-lockfile`; `.npmrc` uses hoisted modules for Windows.
- Run `pnpm dev`, `pnpm typecheck`, and `pnpm build`.
- Frontend pages live in `src/app/(frontend)/`.
- Game data is authored demo content in `src/lib/game-catalog.ts`; retain stable slug IDs.
- Keep cover assets under `public/game-covers/` and use Next.js image loading.
- `vg-store.tsx` holds browser-only demo state. Preserve existing storage keys and accounts.
- No backend, credentials, real payments or actual game servers are required.
- Label simulated statistics and transactions as demo content.
- Verify changed UI in the browser, including image loading and refresh persistence.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
