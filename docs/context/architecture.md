# Architecture & Styling Context

## Repository Layout

```text
system-design-app/
├── AGENTS.md                        # Entry-point guide for coding agents
├── docs/context/                    # Modular feature & architecture context
├── api/                             # Vercel serverless functions (also mounted in Vite dev)
│   ├── ask-ai.ts                    # POST /api/ask-ai (SSE OpenRouter tutor, rate-limited)
│   ├── quiz-progress.ts             # GET/POST /api/quiz-progress (per-user quiz & mastery state)
│   ├── auth/
│   │   ├── google.ts                # GET /api/auth/google?returnTo=...
│   │   ├── google/callback.ts       # GET /api/auth/google/callback
│   │   ├── me.ts                    # GET /api/auth/me
│   │   └── logout.ts                # POST /api/auth/logout
│   └── lib/
│       ├── auth.ts                  # JWT session cookies, OAuth cookies, safeReturnTo
│       ├── google-auth.ts           # OAuth2Client start & finish helpers
│       ├── mongodb.ts               # MongoClient pool, UserDocument, quiz progress CRUD
│       └── rate-limit.ts            # Vercel KV fixed-window rate limiter (memory fallback in dev)
├── ai.config.ts                     # Contextual AI system instructions & length limits
├── ai.server.ts                     # OpenRouter Responses API client & stream helpers
├── vite.config.ts                   # Vite + Tailwind v4 + local API middleware plugin
└── src/
    ├── main.tsx                     # Wraps <App /> in <AuthProvider>
    ├── App.tsx                      # Top-level state, URL query sync, header, manual/quiz views, modals
    ├── index.css                    # Signal Brutalist CSS tokens, themes, component classes, Tailwind v4
    ├── types/index.ts               # Chapter, QuizQuestion, UserQuizProgress, QuizSessionRecord, etc.
    ├── data/
    │   ├── chaptersData.ts          # 28 full system design chapters
    │   └── quizzesData.ts           # 112 quiz questions (4 per chapter across all 28 chapters)
    ├── lib/
    │   ├── authContext.tsx          # React AuthProvider & useAuth()
    │   ├── quizProgressClient.ts    # Client API wrappers & QuizProgressApiError
    │   └── aiClient.ts              # SSE reader for /api/ask-ai
    └── components/
        ├── auth/                    # AuthControls.tsx, LoginPromptModal.tsx
        ├── quiz/                    # QuizSection.tsx, QuizModal.tsx
        ├── ai/                      # ContextualAI.tsx (selection trigger + Sheet drawer)
        ├── diagrams/                # InteractiveArchitectureDiagram.tsx (with fullscreen)
        ├── interview/               # InterviewWhiteboardModal.tsx
        ├── ui/                      # sheet.tsx (Radix Dialog drawer primitive)
        └── visualizers/             # 8 interactive simulation lab components
```

## Dev vs. Production API Parity
- In production (Vercel), files under `api/` act as serverless endpoints.
- In local dev (`npm run dev`), `appApiPlugin` inside `vite.config.ts` mounts `/api/auth/google`, `/api/auth/google/callback`, `/api/auth/me`, `/api/auth/logout`, `/api/ask-ai`, and `/api/quiz-progress` directly onto Vite's dev server and passes `loadEnv` with `NODE_ENV: 'development'`.
- **Rule**: Whenever you add or change an `/api/*` endpoint (especially `POST` endpoints that read `request.body`), update both `api/<route>.ts` AND `appApiPlugin` in `vite.config.ts`.

## URL State & Navigation (`src/App.tsx`)
- `App.tsx` does not use a third-party router; view state is synchronized with `window.location.search` via `parseLocationState()` and `window.history.replaceState`, plus a `popstate` listener:
  - Study Manual view: `/?chapter=<1..28>&tab=<architecture|lab|deepdive|tradeoffs|resources>` (clean `/` when `chapter=1` and `tab=architecture`).
  - Quiz Arena view: `/?view=quiz` with optional `&category=<CategoryType>` and `&difficulty=<Easy|Medium|Hard>`.
  - Deep-link quiz modal trigger: `&openQuiz=1` opens `QuizModal` once auth finishes loading and then strips `openQuiz` from the URL.
- Keeping the URL synced ensures Google OAuth's `returnTo` always restores the exact page and filters after login.

## Styling, Themes & Tailwind CSS v4 (`src/index.css`)
- **Theme system**: `[data-theme="dark"]` (Signal Brutalist dark: `#080808` space, `#0d0d0d` card, `#ff6901` accent) and `[data-theme="light"]` (Signal Brutalist light inverse paper: `#f2f2f0` space, `#ffffff` card, `#c24e00` accent), persisted in `localStorage` under `system_design_theme`.
- **Important CSS Cascade Rule**: `src/index.css` imports Tailwind v4 (`@import "tailwindcss";`) alongside legacy custom CSS classes.
  - Element resets (`*`, `html, body, #root`, `h1..h4`, `p`, `code, pre`) **must stay inside `@layer base { ... }`** so they do not override Tailwind `@layer utilities` (`p-*`, `px-*`, `mx-auto`, `text-*`, etc.) used in `QuizSection.tsx`, `LoginPromptModal.tsx`, `AuthControls.tsx`, and `ContextualAI.tsx`.
  - Avoid hardcoded hex text colors (like `#f8fafc`) inside components; always use CSS custom properties (`var(--text-primary)`, `var(--bg-surface)`, `var(--signal-cyan)`, `var(--signal-emerald)`, `var(--signal-rose)`) so both dark and light themes remain legible.
  - Existing button classes (`.btn`, `.btn-sm`, `.btn-lg`, `.btn-icon`, `.btn-primary`, `.btn-secondary`, `.btn-accent`, `.btn-success`, `.btn-danger`, `.btn-ghost`) use sharp `0px` corners and monospace uppercase labels.
