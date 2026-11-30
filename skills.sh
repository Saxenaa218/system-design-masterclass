#!/usr/bin/env bash
# =============================================================================
# skills.sh — System Design Masterclass: quick-reference & dev cheatsheet
# =============================================================================
# Source this file to get shell helpers:
#   source skills.sh   then call e.g. `sd_dev`, `sd_theme`, `sd_chapters`
# Or run it directly to print help:
#   bash skills.sh
# =============================================================================

set -euo pipefail

REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

# ─────────────────────────────────────────────────────────────────────────────
# SECTION 1 — DEVELOPMENT WORKFLOW
# ─────────────────────────────────────────────────────────────────────────────

sd_dev() {
  echo "▶ Starting dev server (Vite + API server)…"
  cd "$REPO_ROOT"
  npm run dev
}

sd_build() {
  echo "▶ Type-checking + production build…"
  cd "$REPO_ROOT"
  npm run build
}

sd_preview() {
  echo "▶ Previewing production build…"
  cd "$REPO_ROOT"
  npm run preview
}

sd_install() {
  echo "▶ Installing dependencies…"
  cd "$REPO_ROOT"
  npm install
}

# ─────────────────────────────────────────────────────────────────────────────
# SECTION 2 — THEME SYSTEM KNOWLEDGE
# ─────────────────────────────────────────────────────────────────────────────
# Design language: "BlackBox Brutalist" — sharp corners, near-black/off-white,
# vivid orange (#ff6901) as the single accent. Two modes: dark (default) & light.
#
# HOW IT WORKS
#   • Themes are driven purely by CSS custom properties in src/index.css.
#   • The <html> element carries a `data-theme` attribute ("dark" | "light").
#   • App.tsx reads/writes `localStorage` key "system_design_theme" on mount
#     and re-applies it via:
#       document.documentElement.setAttribute('data-theme', theme)
#   • Toggle function in App.tsx:   toggleTheme() → setTheme(prev => ...)
#   • Sun / Moon icons (lucide-react) drive the toggle button in the header.
#
# KEY CSS VARIABLE GROUPS (src/index.css)
#   Backgrounds  : --bg-space / --bg-deep / --bg-surface / --bg-card / --bg-glass
#   Borders      : --border-subtle / --border-active (#ff6901) / --border-glow
#   Text         : --text-primary / --text-secondary / --text-muted / --text-dim
#   Accent       : --signal-cyan (#ff6901 dark, #c24e00 light) — used for all
#                  primary actions, active states, borders, and highlights
#   Status hues  : --signal-emerald (success), --signal-rose (error/danger),
#                  --signal-amber (warning), --signal-indigo (neutral/disabled)
#   Typography   : --font-display (Darker Grotesque), --font-sans (Archivo),
#                  --font-mono (JetBrains Mono)
#   Spacing      : --space-xs/sm/md/lg/xl/2xl, --sidebar-width (340px), --header-h (64px)
#   Radius       : near-zero (--radius-sm/md/lg = 0px) — brutalist flat style;
#                  only --radius-xs (6px) used for inputs/pills
#
# DARK MODE DEFAULTS  (`:root, [data-theme="dark"]`)
#   --bg-space       #080808    near-black canvas
#   --bg-card        #0d0d0d    card surfaces
#   --text-primary   #f2f2f0    off-white body text
#   --signal-cyan    #ff6901    vivid orange accent
#
# LIGHT MODE OVERRIDES  (`[data-theme="light"]`)
#   --bg-space       #f2f2f0    off-white canvas
#   --bg-card        #ffffff    card surfaces
#   --text-primary   #0c0c0c    near-black body text
#   --signal-cyan    #c24e00    darkened orange (legibility on white)
#
#   Shadows use a single box-shadow token that only shifts opacity:
#     dark  rgba(0, 0, 0, 0.5)   |   light  rgba(0, 0, 0, 0.18)
# ─────────────────────────────────────────────────────────────────────────────

sd_theme() {
  cat <<'THEME'
╔══════════════════════════════════════════════════════╗
║          THEME SYSTEM — BlackBox Brutalist           ║
╠══════════════════════════════════════════════════════╣
║  Modes       dark (default)  │  light                ║
║  Toggle key  localStorage["system_design_theme"]     ║
║  HTML attr   data-theme on <html>                    ║
╠══════════════════════════════════════════════════════╣
║  Accent      #ff6901 (dark)  │  #c24e00 (light)      ║
║  Canvas      #080808 (dark)  │  #f2f2f0 (light)      ║
║  Text        #f2f2f0 (dark)  │  #0c0c0c (light)      ║
╠══════════════════════════════════════════════════════╣
║  Fonts       Display: Darker Grotesque               ║
║              Body:    Archivo                        ║
║              Mono:    JetBrains Mono                 ║
╠══════════════════════════════════════════════════════╣
║  Radius      0px (brutalist) — except inputs: 6px    ║
║  Shadows     single token, only opacity varies       ║
╚══════════════════════════════════════════════════════╝
  Source: src/index.css  |  Toggle logic: src/App.tsx
THEME
}

# ─────────────────────────────────────────────────────────────────────────────
# SECTION 3 — PROJECT STRUCTURE OVERVIEW
# ─────────────────────────────────────────────────────────────────────────────

sd_structure() {
  cat <<'STRUCTURE'
system-design-app/
├── src/
│   ├── App.tsx               # Root component: routing, theme, state
│   ├── index.css             # Design tokens (CSS vars), global styles
│   ├── main.tsx              # React entry point
│   ├── data/
│   │   ├── chaptersData.ts   # All chapters: nodes, edges, flow steps, deep dives
│   │   └── quizzesData.ts    # Quiz questions mapped to chapter IDs
│   ├── types/                # TypeScript types (Chapter, CategoryType, …)
│   └── components/
│       ├── ai/               # ContextualAIChatDrawer, AskAISelection
│       ├── auth/             # AuthControls (Google sign-in)
│       ├── diagrams/         # InteractiveArchitectureDiagram
│       ├── interview/        # InterviewWhiteboardModal
│       ├── quiz/             # QuizModal
│       ├── ui/               # Shared primitives (sheet, …)
│       └── visualizers/      # Hands-on labs:
│           ├── ConsistentHashingVisualizer
│           ├── RateLimiterVisualizer
│           ├── SnowflakeVisualizer
│           ├── TrieVisualizer
│           ├── QuorumVisualizer
│           ├── NewsfeedFanoutVisualizer
│           ├── OrderBookVisualizer
│           └── EstimatorCalculator
├── api/                      # Vercel serverless functions (ask-ai, auth)
├── ai.config.ts              # AI model config, rate limits, context window
├── ai.server.ts              # OpenRouter server-side proxy
├── vite.config.ts            # Vite + API dev server proxy
├── package.json              # React 18, TypeScript, Vite, lucide-react
└── .env.local                # OPENROUTER_API_KEY, GOOGLE_*, MONGODB_URI, KV_*
STRUCTURE
}

# ─────────────────────────────────────────────────────────────────────────────
# SECTION 4 — CURRICULUM CHAPTERS
# ─────────────────────────────────────────────────────────────────────────────

sd_chapters() {
  cat <<'CHAPTERS'
Category: Foundations
  — Scale From Zero To Millions Of Users
  — Stateless architecture, CDN, caching, sharding basics

Category: Core Distributed Systems
  — Consistent Hashing, Rate Limiting, Distributed IDs (Snowflake), Tries

Category: Storage & Data
  — Databases, Caching strategies, Replication, Sharding

Category: Real-World Scale Systems
  — Newsfeed Fanout, URL Shortener, Order Books

Category: Advanced Infrastructure
  — Quorum, CDN internals, Observability stacks

Each chapter includes:
  • problemStatement + keyRequirements (functional / non-functional)
  • intuition  (analogy, whyNaiveFails, coreInsight)
  • architectureNodes + architectureEdges  (interactive diagram)
  • flowSteps  (animated walk-through)
  • deepDiveTopics + tradeoffs + quiz questions
CHAPTERS
}

# ─────────────────────────────────────────────────────────────────────────────
# SECTION 5 — AI & AUTH QUICK REFERENCE
# ─────────────────────────────────────────────────────────────────────────────

sd_ai() {
  cat <<'AI'
AI Setup (OpenRouter proxy — key never reaches browser)
  OPENROUTER_API_KEY=…
  OPENROUTER_MODEL=deepseek/deepseek-v4-flash   # or any OpenRouter model
  Endpoint: POST /api/ask-ai
  Config:   ai.config.ts (system prompt, context window, response format)
  Server:   ai.server.ts (Vite dev) | api/ask-ai.ts (Vercel prod)

Auth (Google OAuth — httpOnly session cookie)
  GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET
  AUTH_SECRET (≥32 chars random string)
  Redirect: http://localhost:5173/api/auth/google/callback

Rate Limiting (per signed-in user, fixed window)
  Store:  Vercel KV  (KV_REST_API_URL + KV_REST_API_TOKEN)
  Config: AI_RATE_LIMIT_MAX (default 20) / AI_RATE_LIMIT_WINDOW_SECONDS
  Dev fallback: in-memory counter when KV not configured

Persistence
  Users stored in MongoDB: system_design.users
  Env: MONGODB_URI / MONGODB_DB / MONGODB_USERS_COLLECTION
AI
}

# ─────────────────────────────────────────────────────────────────────────────
# SECTION 6 — HELP
# ─────────────────────────────────────────────────────────────────────────────

sd_help() {
  cat <<'HELP'
System Design Masterclass — skills.sh commands
  sd_dev        Start Vite dev server
  sd_build      TypeScript check + production build
  sd_preview    Preview production build
  sd_install    npm install
  sd_theme      Print theme system cheatsheet
  sd_structure  Print project file tree
  sd_chapters   Print curriculum overview
  sd_ai         Print AI & auth config reference
  sd_help       Print this help message
HELP
}

# ─────────────────────────────────────────────────────────────────────────────
# If executed directly (not sourced), print help
# ─────────────────────────────────────────────────────────────────────────────
if [[ "${BASH_SOURCE[0]}" == "${0}" ]]; then
  sd_help
fi
