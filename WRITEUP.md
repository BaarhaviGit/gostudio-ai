# GoStudio Agent — one-page write-up

**Baarhavi** · Live app: https://gostudio-ai.vercel.app

## What it is

GoStudio Agent is an AI image studio you use by chatting. You describe an image and the agent generates it, or you attach a photo and ask for an edit. It is built for people who want a result without hunting for models: a landing page of one-click starters gets you going, and the chat handles the rest. Access is protected by a shared access code (shared in the application email) with daily credit limits.

## What shipped (V1)

- Landing page with one-click starters for 8 common jobs (product photo, social post, background swap, object removal, colorize, relight, and more).
- Chat with streaming agent replies and a live progress card showing each step.
- Image cards with zoom, download and "Edit this".
- Text-to-image with a model picker, and image upload or URL for editing.
- Conversation history in the browser with search, pin and rename.
- A Generations gallery that collects every image across chats.
- An access-code guard with per-browser and server-side daily limits.
- Light/dark/system theme and friendly, non-technical error messages.

## How I prioritised

The core loop came first: type → see progress → get an image → download it. Everything else supports that loop. History and the gallery came next because image work is iterative and people come back to old results. The access-code guard and daily limits came after, because a public link spends real credit. Video, login and saved recipes were deliberately pushed to V2: they widen the product but don't make the first loop better.

## Trade-offs I made

- **History in `localStorage` instead of a database.** Zero setup and no accounts, but it is per browser. Server-side history needs login, which is V2.
- **Best-effort limits.** The server cap is in-memory, so it resets on cold starts and is per instance; the per-browser limit is easy to bypass. It deters casual overuse, not abuse.
- **The agent chooses the model.** I pass preferences for text-to-image, but when an image is attached I let the agent pick an edit model. It may fall back to code-based edits if none is available.
- **No video.** The provided key has image models only, so video is a V2 item rather than a broken button.

## What's next (V2)

Login with server-side history, video generation (needs video models on the key), saved skills/recipes, richer OpenUI-style forms for agent questions, safer retry by persisting response IDs, then audio and 3D.

## Honest notes

Uploaded images expire after 7 days. Retry can spend credit again if the first run already started. The access code deters casual use but is not per-user authentication.
