# GitHub Repository Analyzer

A full-stack GitHub repository intelligence tool — paste in any repo and get a complete health report, language breakdown, commit activity, contributors, issues, file structure, releases, and code metrics.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 5000)
- `pnpm --filter @workspace/github-analyzer run dev` — run the frontend
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- API: Express 5 (GitHub proxy — no DB needed)
- Validation: Zod (`zod/v4`), generated from OpenAPI via Orval
- Frontend: React + Vite, Recharts, TanStack Query, shadcn/ui, wouter
- Build: esbuild (CJS bundle)

## Where things live

- `lib/api-spec/openapi.yaml` — OpenAPI spec (source of truth for all endpoints)
- `lib/api-client-react/src/generated/` — React Query hooks (generated)
- `lib/api-zod/src/generated/` — Zod validation schemas (generated)
- `artifacts/api-server/src/routes/github.ts` — All GitHub proxy route handlers
- `artifacts/api-server/src/lib/github.ts` — GitHub fetch helper + error handling
- `artifacts/github-analyzer/src/pages/Home.tsx` — Main app page

## Architecture decisions

- No database — the app is a pure GitHub API proxy; all data comes from GitHub in real time
- `GITHUB_TOKEN` env var is optional but highly recommended (raises rate limit from 60 to 5,000 req/hr)
- Orval codegen `types/` re-export was removed from `lib/api-zod/src/index.ts` to avoid TS2308 collisions between Zod schemas and generated TypeScript interfaces when endpoints have both path + query params; the codegen script post-processes the barrel automatically
- Code metrics (extension breakdown, dir stats) are computed server-side from the flat git tree response
- Health score is a 0–100 composite metric: stars (up to 20), commit frequency (up to 20), license (15), description (15), readme (15), repo age (15)

## Product

- Search by `owner/repo` or full GitHub URL
- Summary dashboard: health score, open issues, PRs, contributors, commits this year
- Language composition chart (Recharts pie)
- Commit activity over the last year (area chart)
- Recent commits, contributors with avatars
- Issues and PRs with open/closed tabs and labels
- File tree browser (hierarchical, built client-side from flat API)
- Releases list with prerelease badges
- Code metrics: file count, extension breakdown, top directories

## User preferences

_Populate as you build._

## Gotchas

- Always run `pnpm --filter @workspace/api-spec run codegen` after any OpenAPI spec change — the codegen script also rewrites `lib/api-zod/src/index.ts` to remove the types/ re-export
- GitHub's commit activity endpoint returns 202 (computing) on first hit for new repos — the frontend shows an empty state gracefully
- The GitHub `/issues` endpoint also returns PRs — the backend filters them out with `!i.pull_request`

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
