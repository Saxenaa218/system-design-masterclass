# Features Context

## 1. Study Manual (28 Modules)
- **Source data**: `src/data/chaptersData.ts` defines `CHAPTERS` (`id: 1..28`) across 5 `CategoryType` tracks:
  1. `Foundations` (Ch 01–03: Scaling, Estimation, Interview Framework)
  2. `Core Distributed Systems` (Ch 04–05, 07: Rate Limiter, Consistent Hashing, Unique ID Generator)
  3. `Storage & Data` (Ch 06: Key-Value Store)
  4. `Real-World Scale Systems` (Ch 08–18, 22–23, 25–27: URL Shortener, Web Crawler, Notification, News Feed, Chat, Search Autocomplete, YouTube, Google Drive, Proximity, Nearby Friends, Google Maps, Hotel Reservation, Distributed Email, Leaderboard, Payment System, Digital Wallet)
  5. `Advanced Infrastructure` (Ch 19–21, 24, 28: Distributed Message Queue, Metrics Monitoring & Alerting, Ad Click Event Aggregation, S3-like Object Storage, Stock Exchange)
- **Sidebar Navigator** (`src/App.tsx`): Search input, track filter pills, `Mastered only` filter toggle, collapsible desktop rail (`210px`) / expanded (`360px`), and off-canvas drawer with floating reopen pill on mobile/tablet (`<= 1024px`).
- **5 Tabs per Chapter**:
  1. `Visual Architecture & Flow` (`InteractiveArchitectureDiagram.tsx`): Interactive SVG topology with node inspection drawer, animated protocol edges, step-by-step flow walkthrough, and fullscreen modal (`Escape` to exit).
  2. `Interactive Simulation Lab`: Dispatches on `activeChapter.labType` to 8 dedicated visualizers in `src/components/visualizers/`:
     - `consistent-hashing` → `ConsistentHashingVisualizer`
     - `rate-limiter` → `RateLimiterVisualizer`
     - `unique-id` → `SnowflakeVisualizer`
     - `trie-autocomplete` → `TrieVisualizer`
     - `key-value-store` → `QuorumVisualizer`
     - `estimator` / `scaling` → `EstimatorCalculator`
     - `newsfeed` → `NewsfeedFanoutVisualizer`
     - `orderbook` → `OrderBookVisualizer`
     - Fallback chapters prompt switching to the animated architecture flow.
  3. `Deep Dive & Schemas`: Multi-section technical breakdowns, code blocks, and callouts.
  4. `Trade-off Matrix`: Side-by-side approach comparisons with Senior Engineer Verdicts.
  5. `Engineering Resources`: External papers, tech blogs, docs, code, and talks.

## 2. Quiz Arena & Per-Chapter Knowledge Quiz
- **Dataset** (`src/data/quizzesData.ts`): `QUIZZES` contains **112 questions** (4 per chapter across all 28 chapters), each with `id`, `chapterId`, `topic`, `question`, `options`, `correctIndex`, `explanation`, and `difficulty` (`Easy`, `Medium`, `Hard`).
- **Full-Curriculum Quiz Arena** (`src/components/quiz/QuizSection.tsx`, toggled from header `Quiz Arena` button or `/?view=quiz`):
  - **Dashboard**: Questions Mastered (`x/112`), Overall Accuracy (`%` + unique attempted), Chapters Touched (`x/28`), Completed Runs count.
  - **Practice Modes**:
    - `Start Practice Quiz`: Configurable length (`5Q`, `15Q`, `28Q`, `All`), Shuffled/Ordered toggle, Difficulty filter (`All`, `Easy`, `Medium`, `Hard`), and Track filter.
    - `Review Missed / Drill Unmastered`: Prioritizes previously missed questions followed by unattempted questions.
    - `28-Chapter Blitz` (`handleStart28ChapterBlitz`): Picks 1 question from **every** chapter (`1..28`), preferring unmastered questions.
    - `Full 112Q Marathon`: Full-curriculum run across all 112 questions.
    - `Practice by Track`: 5 domain cards with per-track mastery progress bars.
    - `All Modules Coverage`: Searchable 28-chapter matrix showing `x/4 mastered`, `x/4 attempted`, `Notes` jump button, and `Practice` button (runs all 4 questions of that chapter).
  - **Quiz Runner & Review**: Live timer, progress bar, `SYNCED TO ACCOUNT` / `SAVING...` status, keyboard shortcuts (`1`–`4` to answer, `Enter` for next), immediate architectural explanations, and end-of-run review with `Retry Missed`.
  - **Session History & Reset**: Displays recent saved runs (up to 50 stored) and a 2-step `Reset Progress` confirmation.
- **Per-Chapter Knowledge Quiz** (`src/components/quiz/QuizModal.tsx`, launched from a chapter's hero `Knowledge Quiz (4)` button):
  - Requires sign-in (prompts `LoginPromptModal` with `returnTo=/?chapter=<id>&tab=<tab>&openQuiz=1` if logged out).
  - Records every answer (`onRecordAnswer`) and completed session (`onRecordSession`), marking the chapter mastered when `scorePercent >= 75`.

## 3. Back-of-the-Envelope Capacity Sizer
- **Component**: `src/components/visualizers/EstimatorCalculator.tsx` (also rendered inside `.estimator-modal` from the header `Capacity Sizer` button).
- **Capabilities**: 5 industry presets (`Twitter / X`, `YouTube`, `WhatsApp`, `Uber Rides`, `Flash Sale (Amazon)`), sliders for DAU, reads/user, writes/user, media attachment %, peak burst multiplier, retention years, and replication factor (`1x`/`2x`/`3x`). Computes live Read/Write/Average/Peak QPS, daily & multi-year storage, 80/20 RAM cache + 64GB Redis node count, ingress/egress Gbps, and collapsible step-by-step mental math formulas.

## 4. 45-Minute Interview Sandbox
- **Component**: `src/components/interview/InterviewWhiteboardModal.tsx` (opened via header `45-Min Interview` button).
- **Capabilities**: Live 45:00 countdown timer (turns rose under 5 min) with play/pause/reset, interactive 4-step system design interview checklist rubric, and structured Markdown scratchpad.

## 5. Contextual Ask AI Tutor
- **Frontend**: `src/components/ai/ContextualAI.tsx` + `src/lib/aiClient.ts`.
  - Highlighting any text inside `[data-ai-section]` pops a floating `Explain` action (`AskAISelection`) anchored to the selection.
  - Clicking it opens `ContextualAIChatDrawer` (built on `src/components/ui/sheet.tsx`), streams answers via SSE, and offers quick follow-ups (`Tiny example`, `Show the flow`, `What fails?`) plus custom follow-up questions.
- **Backend**: `api/ask-ai.ts` + `ai.server.ts` + `ai.config.ts`.
  - Requires authenticated session (`getSessionUser`); enforces per-user rate limit (`enforceAiRateLimit`); streams OpenRouter `/api/v1/responses` output (`deepseek/deepseek-v4-flash` default).
