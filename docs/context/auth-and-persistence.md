# Authentication, Persistence & Environment Context

## Google OAuth & Session Flow
Implemented server-side so secrets (`GOOGLE_CLIENT_SECRET`, `AUTH_SECRET`, `MONGODB_URI`, `KV_REST_API_TOKEN`, `OPENROUTER_API_KEY`) never reach the browser.

1. **Triggering Sign-In**:
   - Unauthenticated users clicking `Login/Signup` in `AuthControls.tsx` or any gated quiz action (`QuizSection.tsx` / `Knowledge Quiz` in `App.tsx` → `LoginPromptModal.tsx`) call `useAuth().signIn(returnToOverride?)`.
   - `signIn()` captures `${window.location.pathname}${window.location.search}${window.location.hash}` (unless overridden) and navigates to `/api/auth/google?returnTo=<encoded>`.
2. **Start (`api/auth/google.ts` → `startGoogleSignIn` in `api/lib/google-auth.ts`)**:
   - Validates `returnTo` via `safeReturnTo()` (must start with `/`, not `//`, not `/\`, and contain no CR/LF).
   - Generates a random CSRF `state` and sets two `HttpOnly; SameSite=Lax; Path=/` cookies (`sd_google_state`, `sd_google_return_to`, 10-minute TTL).
   - Redirects (`302`) to Google's OAuth consent screen.
3. **Callback (`api/auth/google/callback.ts` → `finishGoogleSignIn`)**:
   - Verifies `state` against `sd_google_state`, exchanges `code`, verifies Google's ID token (`email_verified` required), upserts the user in MongoDB (`upsertGoogleUser`), clears OAuth cookies, sets an HS256 JWT `sd_session` cookie (`jose`, 7-day TTL), and redirects (`302`) back to the saved `returnTo` URL.
4. **Session Check & Logout**:
   - `GET /api/auth/me` (`api/auth/me.ts`): returns `200 { user }` or `401 { user: null }`.
   - `POST /api/auth/logout` (`api/auth/logout.ts`): clears `sd_session`.

## Per-User Quiz & Mastery Persistence
- **MongoDB Document (`users` collection in `api/lib/mongodb.ts`)**:
  - `googleId`, `email`, `name`, `picture`, `createdAt`, `lastLoginAt`
  - `quizProgress`:
    - `questionProgress`: `Record<questionId, { attempts, correctCount, lastSelectedIndex, isCorrect, mastered, lastAnsweredAt }>`
    - `sessions`: up to 50 most recent `StoredQuizSession` records (`id`, `mode`, `label`, `totalQuestions`, `correctCount`, `scorePercent`, `durationSec`, `chapterIds`, `completedAt`)
    - `updatedAt`: ISO timestamp
  - `masteredChapters`: `number[]` (chapter IDs)
- **Endpoint (`api/quiz-progress.ts`)**:
  - Requires valid `sd_session` (`401` if missing/invalid).
  - `GET /api/quiz-progress`: returns `{ quizProgress, masteredChapters }`.
  - `POST /api/quiz-progress`: accepts `{ answer?, session?, masteredChapters?, reset? }`. Validates `questionId` (`^[a-zA-Z0-9_-]{1,40}$`) and `session.mode` (`full | category | chapter | missed | difficulty`).
- **Client Sync (`src/App.tsx` + `src/lib/quizProgressClient.ts`)**:
  - On sign-in (`authReady && user`), `App.tsx` fetches `/api/quiz-progress` and hydrates `quizProgress` and `masteredChapters`. On sign-out, both reset to empty state so one user's data never leaks to another session.
  - All writes (`handleRecordAnswer`, `handleRecordSession`, `handleResetProgress`, `toggleMastery`) update UI optimistically and serialize through `saveQueueRef` so rapid answer → finish sequences cannot race on the server.
  - Unauthenticated quiz attempts never save silently; they open `LoginPromptModal` and redirect back to the exact page after login.

## Environment Variables (`.env.example`)
Keep all variables server-side (never prefix with `VITE_`):
- `OPENROUTER_API_KEY`, `OPENROUTER_MODEL` (default `deepseek/deepseek-v4-flash`), `OPENROUTER_SITE_URL`
- `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REDIRECT_URI` (`http://localhost:5173/api/auth/google/callback` locally)
- `AUTH_SECRET` (32+ char random string)
- `MONGODB_URI`, `MONGODB_DB` (default `system_design`), `MONGODB_USERS_COLLECTION` (default `users`)
- `KV_REST_API_URL`, `KV_REST_API_TOKEN`, `AI_RATE_LIMIT_MAX` (default `20`), `AI_RATE_LIMIT_WINDOW_SECONDS` (default `3600`) — production `/api/ask-ai` requires Vercel KV; local dev falls back to an in-memory map.
