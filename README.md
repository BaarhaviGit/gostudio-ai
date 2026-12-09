# GoStudio Agent

GoStudio Agent is an AI image studio you use by chatting: describe an image and the agent generates it, or attach a photo and ask for an edit. It ships with one-click starters, a streaming progress card, image cards you can zoom and download, a model picker, and a generations gallery. Conversations are saved in your browser, and access is protected by a shared access code with daily credit limits.

**Live app:** https://gostudio-ai.vercel.app

> An access code is required; it was shared in the application email.

## VERSION 1 (shipped)

- Landing page with one-click starters
- Chat with streaming agent replies and a live progress card
- Image cards with zoom, download and "Edit this"
- Text-to-image with a model picker
- Image upload or URL for editing
- Conversation history with search, pin and rename
- Generations gallery
- Access-code credit guard with daily limits
- Light/dark theme
- Friendly errors

## VERSION 2 (next)

1. **Real login with server-side history** — your chats follow you across devices instead of living in one browser.
2. **Video generation** (needs video models on the key) — the studio is image-only today; video is the most requested next step.
3. **Saved skills / recipes** — save a prompt you like and reuse it in one click.
4. **OpenUI-style forms for agent questions** — richer, clearer follow-up questions than free text.
5. **Safer retry by persisting response IDs** — avoids double charges when a run is retried.
6. **Audio and 3D** — more output types once the models are available.

## Setup

Requirements: **Node 22.22+** and npm.

```bash
npm install
cp .env.example .env.local   # Windows: copy .env.example .env.local
```

Then fill in `.env.local`:

| Variable | Required | Purpose |
| --- | --- | --- |
| `FAL_KEY` | Yes | fal API key, server-side only. Never commit it. |
| `ACCESS_CODE` | Recommended | Shared code users type to enter. Leave empty to disable the guard in local dev. |
| `DAILY_RUN_CAP` | Optional | Best-effort server cap on generations per day (default 100). |

```bash
npm run dev      # http://localhost:3000
npm run build    # production build
npm run lint     # eslint
```

`.env*` files are gitignored, so your local key never ends up in the repo.

## How it works

- **Browser** (`components/`): React client components. `ChatApp.tsx` orchestrates the chat, the sidebar, the composer and the gallery; history and preferences live in `localStorage`.
- **API routes** (`app/api/`): `chat` starts a generation, `answer` replies to an agent question, `upload` stores an attached image, and `access` reports whether an access code is required. The first three are behind the guard.
- **fal Agent SDK** (`lib/fal.ts`): the server creates the fal client and calls `agent.stream()`. Only route handlers import it.
- **NDJSON streaming** (`lib/ndjson-response.ts`): the server writes one JSON snapshot per line; the browser parses each line and replaces the current message state (text, progress, artifacts, pending questions).
- **The key stays on the server**: `FAL_KEY` has no `NEXT_PUBLIC_` prefix, is read only in server code, and is never included in any response sent to the browser.

### File map

```
app/
  page.tsx                 landing page
  chat/page.tsx            chat page (reads ?tool=)
  api/chat/route.ts        generation stream
  api/answer/route.ts      answers to agent questions
  api/upload/route.ts      image upload
  api/access/route.ts      access-code check
components/                UI (chat, sidebar, thread, composer, landing, theme…)
lib/
  fal.ts                   server-side fal client
  guard.ts                 access code + daily cap
  history.ts               localStorage conversations
  gallery.ts               generations aggregation
  tools.ts                 one-click starter definitions
  chat-types.ts            wire types and model allowlists
  image.ts, access.ts, daily-limit.ts, layout-prefs.ts, ndjson-response.ts, agent-wire.ts
```

## Models available on the provided key

Eight image models:

| Model | ID | Use |
| --- | --- | --- |
| FLUX Schnell (Auto, fast) | `fal-ai/flux/schnell` | Text-to-image, cheapest |
| FLUX Dev | `fal-ai/flux/dev` | Text-to-image, higher quality |
| Nano Banana | `fal-ai/nano-banana` | Text-to-image, balanced |
| Nano Banana 2 | `fal-ai/nano-banana-2` | Text-to-image, higher quality |
| GPT Image 2 | `openai/gpt-image-2` | Text-to-image, highest quality |
| Nano Banana Edit | `fal-ai/nano-banana/edit` | Image editing |
| Nano Banana 2 Edit | `fal-ai/nano-banana-2/edit` | Image editing |
| GPT Image 2 Edit | `openai/gpt-image-2/edit` | Image editing |

## Honest limitations

- **Video is not available on this key** — image models only for now.
- **Video upload isn't supported yet** — attaching videos comes with video support.
- **History is per browser** — clearing site data or switching browsers starts fresh.
- **Uploaded images expire after 7 days** — fal-hosted files are temporary.
- **Daily limits are best-effort** — the server cap is in memory, per instance, and resets on serverless cold starts. The per-browser limit can be bypassed.
- **Retry may use credit again** — a run that already started may still be executing server-side.
- **Pasted image URLs need an extension** — only https links ending in `.png`, `.jpg`/`.jpeg` or `.webp` are picked up from text; use the attach button for anything else.
- **The agent decides when to ask** — the question/approval card is wired up, but a vague prompt may simply get a best-guess result instead of a question.
- **The agent may fall back to code-based edits** when an edit model is unavailable, so results can vary.
- The access code only deters casual use; it is not per-user authentication.

## Deploying on Vercel

1. Import the repository in Vercel (framework is detected as Next.js).
2. In **Project → Settings → Environment Variables**, add `FAL_KEY`, and optionally `ACCESS_CODE` and `DAILY_RUN_CAP`.
3. Deploy. After changing environment variables or code, **redeploy** for the changes to take effect.

No database is required: history lives in the browser.
