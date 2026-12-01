# AGENTS.md — System Design Field Manual

Guidance for any AI coding agent or developer working in this repository. Read the linked context files before making changes so you understand existing features, APIs, styling constraints, and persistence contracts.

## Context Index (Read First)
- [Architecture, Dev/Prod Parity & CSS Rules](docs/context/architecture.md) — Repo layout, `vite.config.ts` API middleware vs. `api/*` Vercel routes, URL query-param state sync, Signal Brutalist themes, and Tailwind v4 `@layer base` rules.
- [Features & Curriculum Map](docs/context/features.md) — Study Manual (28 chapters, 5 tabs, 8 interactive labs), Quiz Arena + Knowledge Quiz (112 questions), Capacity Sizer, 45-Min Interview Sandbox, and Contextual Ask AI.
- [Authentication, Persistence & Env Vars](docs/context/auth-and-persistence.md) — Google OAuth + `returnTo` redirect-back flow, JWT `sd_session`, MongoDB `quizProgress` / `masteredChapters` schema, `/api/quiz-progress` contract, and Vercel KV rate limiting.

## Quick Commands
- `npm install` — Install dependencies
- `npm run dev` — Start Vite dev server (port `5173`) with local `/api/*` middleware
- `npm run build` — Run TypeScript typecheck (`tsc`) and production bundle (`vite build`)

## Key Conventions & Guardrails
1. **API routes need dual wiring**: Serverless handlers live in `api/*.ts`, and local dev mounts them in `appApiPlugin` inside `vite.config.ts`. Update `vite.config.ts` whenever adding routes or changing HTTP methods that parse `request.body`.
2. **Tailwind v4 + custom CSS**: `src/index.css` mixes `@import "tailwindcss";` with custom classes. Keep universal resets and element rules (`*`, `h1..h4`, `p`) inside `@layer base` so utility classes (`p-*`, `mx-*`, `text-*`) are never overridden.
3. **Theme parity**: Always use CSS variables (`var(--bg-*)`, `var(--text-*)`, `var(--signal-*)`, `var(--border-*)`) so both `[data-theme="dark"]` and `[data-theme="light"]` render legibly.
4. **Auth & `returnTo` preservation**: All quiz practice & AI actions require a signed-in user. Keep URL query parameters in `src/App.tsx` synchronized with view/chapter/filter state so `signIn()`'s `returnTo` redirects back to the exact page after Google OAuth.
5. **Sequential progress writes**: Route all `/api/quiz-progress` mutations through the serialized save queue in `src/App.tsx` so back-to-back answer and session-completion calls do not overwrite each other.
6. **Curriculum sync**: When adding or renumbering chapters in `src/data/chaptersData.ts`, keep `src/data/quizzesData.ts` (4 questions per chapter) and `labType` mappings in `src/App.tsx` aligned.
