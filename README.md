# System Design Masterclass

An interactive curriculum for learning practical system design through architecture walkthroughs, simulations, trade-off analysis, quizzes, and interview practice.

## Live app

[Open System Design Masterclass](https://system-design-masterclass-iota.vercel.app/)

## What’s inside

- Guided modules covering system-design foundations through advanced infrastructure
- Interactive architecture flows and component inspection
- Hands-on labs for consistent hashing, rate limiting, Snowflake IDs, tries, quorum, fanout, and order books
- Capacity estimation workbench, quizzes, and a timed interview whiteboard
- Responsive interface with light and dark shadcn-inspired themes
- Local progress tracking for completed modules and theme preference

## Run locally

```bash
npm install
npm run dev
```

To create a production build:

```bash
npm run build
```

## Stack

React, TypeScript, Vite, and Lucide icons.

## Contextual AI setup

The Ask AI drawer calls OpenRouter directly and keeps the API key server-side.
Your key is never sent to the browser.

1. Open `.env.local` (or copy `.env.example` to `.env.local`).
2. Paste your API key and choose a model:

   ```dotenv
   OPENROUTER_API_KEY=your_openrouter_key_here
   OPENROUTER_MODEL=deepseek/deepseek-v4-flash
   # Optional: shown in OpenRouter's app attribution
   OPENROUTER_SITE_URL=http://localhost:5173
   ```

3. Restart `npm run dev` after any `.env.local` change.

You can customize the assistant's teaching style, response format, and context
limits in [ai.config.ts](./ai.config.ts). The same `/api/ask-ai` contract is
available locally through Vite and in a Vercel deployment through
`api/ask-ai.ts`; configure the same environment variables in Vercel for
production.

## Google sign-in and AI rate limits

Google sign-in runs entirely on the server: the browser receives an httpOnly,
signed session cookie; the Google client secret, MongoDB URI, and KV token are
never exposed to the client. Each Google identity is upserted in MongoDB, and
each call to **Explain** consumes that signed-in user's fixed-window allowance.

1. Copy the authentication variables from `.env.example` to `.env.local`.
   Set `AUTH_SECRET` to a unique random string of at least 32 characters.
2. In Google Cloud Console, create a **Web application** OAuth client and add
   this local redirect URI exactly:

   ```text
   http://localhost:5173/api/auth/google/callback
   ```

   Add the production callback exactly as deployed, for example:

   ```text
   https://your-domain.com/api/auth/google/callback
   ```

3. Connect your MongoDB deployment and set `MONGODB_URI`. Users are stored in
   the `system_design.users` collection by default (both names are configurable
   with `MONGODB_DB` and `MONGODB_USERS_COLLECTION`).
4. Connect Vercel KV and use its `KV_REST_API_URL` and `KV_REST_API_TOKEN`.
   The default is **20 Explain requests per signed-in user per hour**. Adjust
   `AI_RATE_LIMIT_MAX` and `AI_RATE_LIMIT_WINDOW_SECONDS` if needed.

For production, set every variable in Vercel’s Project Settings → Environment
Variables and restart/redeploy after changing them. Local development falls
back to an in-memory rate counter only when KV is not configured; production
rejects AI requests until KV is connected.
