# File guide

One line per file, for walking through the project in an interview.

## Routes

| File | What it does |
| --- | --- |
| `app/layout.tsx` | Root layout: fonts, metadata, and the tiny inline script that applies the saved theme before first paint (`suppressHydrationWarning` on `<html>`). |
| `app/page.tsx` | Landing route. Renders `LandingPage` and sets its metadata. |
| `app/chat/page.tsx` | Chat route. Awaits `searchParams` inside `<Suspense>` (required by Cache Components) and passes `?tool=` to `ChatApp`. |
| `app/globals.css` | Tailwind import, the `dark` variant, light/dark design tokens as CSS variables, focus ring, reduced-motion rules. |

## API routes (unchanged by the UI work)

| File | What it does |
| --- | --- |
| `app/api/chat/route.ts` | Validates input, model and image URL; builds the agent request; streams NDJSON snapshots. |
| `app/api/answer/route.ts` | Sends answers/approvals for a pending question, then streams the continuation. |
| `app/api/upload/route.ts` | Accepts multipart images, checks magic bytes and limits, uploads to fal storage, returns the URL. |
| `app/api/access/route.ts` | Reports whether an access code is required and validates one when supplied. |

## Components

| File | What it does |
| --- | --- |
| `components/ChatApp.tsx` | Orchestrator: thread state, sending/retrying, history persistence, shell layout, sidebar resize, search, generations view, keyboard shortcuts. |
| `components/ChatThread.tsx` | Renders messages, progress card, image cards, pending questions, errors, and hover actions (copy, edit image). |
| `components/ConversationSidebar.tsx` | Wordmark, nav (New/Search/Generations), pinned and date-grouped chats, row menus (rename/pin/delete), footer theme toggle, collapsed rail. |
| `components/PromptBox.tsx` | Composer: textarea, attach button, drag-drop/paste, model picker, send, hints and the daily-limit counter. |
| `components/WelcomeScreen.tsx` | Empty-chat state with the starter cards from `lib/tools.ts`. |
| `components/ArtifactCard.tsx` | Generated image card with zoom overlay, download and "Edit this". |
| `components/ProgressCard.tsx` | Live list of agent activities with status dots and durations. |
| `components/PendingInputCard.tsx` | Question and approval cards for agent follow-ups. |
| `components/AccessCodeModal.tsx` | Access-code entry dialog with inline errors. |
| `components/SearchPalette.tsx` | Cmd/Ctrl+K palette searching chat titles and message text, keyboard-driven. |
| `components/GenerationsView.tsx` | Grid of every generated image with hover metadata, download, edit and expired placeholders. |
| `components/LandingPage.tsx` | Marketing page: hero, filterable starters, how it works, good to know, V2 preview, footer. |
| `components/ThemeToggle.tsx` | Light / Dark / System control, persisted in `localStorage`. |
| `components/icons.tsx` | All inline SVG icons (rounded line style). |

## Libraries

| File | What it does |
| --- | --- |
| `lib/fal.ts` | Creates the server-side fal client. Only route handlers import it. |
| `lib/guard.ts` | Constant-time access-code check and the in-memory daily run cap. |
| `lib/access-contract.ts` | The `x-access-code` header name shared by server and browser code. |
| `lib/access.ts` | Stores/reads the access code in `sessionStorage` and builds request headers. |
| `lib/daily-limit.ts` | Per-browser 15/day counter in `localStorage` with an in-memory fallback. |
| `lib/history.ts` | `StoredConversation` type, sanitising, load/save/delete/rename/pin, 30-chat and 100-message caps. |
| `lib/gallery.ts` | Flattens every image artifact across chats, newest first. |
| `lib/tools.ts` | The 8 starter tools: titles, descriptions, categories, prompt templates, which ones need an image. |
| `lib/chat-types.ts` | Wire/UI types, model allowlists, upload limits. |
| `lib/agent-wire.ts` | Maps agent snapshots to the small wire shape the browser consumes. |
| `lib/ndjson-response.ts` | Wraps an async generator as a newline-delimited JSON response. |
| `lib/image.ts` | Magic-byte image detection, pasted-URL extraction, https URL validation. |
| `lib/layout-prefs.ts` | Sidebar width/collapsed state in `localStorage` with try/catch. |

## Other

| File | What it does |
| --- | --- |
| `scripts/test.mts` | Manual agent smoke test (`npm run test:agent`). It spends credit, so it is not part of the app. |
| `next.config.ts` | Cache Components, partial prefetching, Tailwind's Turbopack loader. |
| `.env.example` | Documents `FAL_KEY`, `ACCESS_CODE`, `DAILY_RUN_CAP` with empty values. |
| `README.md` | Setup, how it works, models, limitations, Vercel deploy. |
| `WRITEUP.md` | The one-page product write-up. |
