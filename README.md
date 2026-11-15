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
