This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

In the gostudio-agent project, replace README.md with a clear README.
Do not run the agent. Do not include any real key. Include, in this order:

1. Title and a one-paragraph description of the app.
2. VERSION 1 (shipped) and VERSION 2 (next, in priority order, one line
   each on why it matters to users) at the very top, right after the
   description.
   V1: chat with streaming agent replies, live progress card, image
   cards with zoom and download, text-to-image with a model picker,
   image upload/URL for editing, conversation history (localStorage),
   friendly error handling.
   V2 in priority order: video generation (needs video models on the
   key), persistent history and login (history currently lives in one
   browser), saved skills / one-click recipes, OpenUI-style forms for
   questions and approvals, audio and 3D, safer retry (persist response
   IDs to avoid double charges).
3. Setup: Node 22.22+, npm install, copy .env.example to .env.local,
   the FAL_KEY variable name (AGENT-capable key, server-side only),
   npm run dev, and the build and lint commands.
4. Architecture: a short section on how the browser talks to the API
   routes, why the key never reaches the browser, the NDJSON stream,
   and the file list.
5. Allowed models on this key (the 8 listed).
6. Limitations and honest notes: video is not available on this key,
   history is per browser, uploads expire after 7 days, retry may use
   credit again, and the live link spends limited credit.
7. Live link placeholder: LIVE_LINK_HERE.