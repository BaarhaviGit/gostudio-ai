"use client";

import Link from "next/link";
import { useState } from "react";
import {
  TOOLS,
  TOOL_FILTERS,
  toolHref,
  type StudioTool,
  type ToolFilter,
} from "@/lib/tools";
import { ThemeToggle } from "./ThemeToggle";
import {
  ArrowRightIcon,
  CheckIcon,
  SparklesIcon,
  ToolGlyph,
} from "./icons";

const PRIMARY_BUTTON =
  "inline-flex items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-[#9333ea] to-[#4f46e5] font-poppins text-sm font-medium text-white transition-all duration-200 hover:from-[#7e22ce] hover:to-[#4338ca] hover:shadow-lg active:scale-[0.98]";

const HERO_GLOW =
  "radial-gradient(ellipse 95% 55% at 50% 0%, rgba(105,51,250,0.30) 0%, transparent 62%), radial-gradient(ellipse 32% 65% at 0% 50%, rgba(1,199,228,0.16) 0%, transparent 65%), radial-gradient(ellipse 32% 65% at 100% 50%, rgba(1,199,228,0.16) 0%, transparent 65%)";

const STEPS = [
  {
    title: "Pick a starter",
    body: "Choose a one-click tool or type your own idea. The prompt box opens with a ready template.",
  },
  {
    title: "Attach if you're editing",
    body: "For edits, drop in the image first. The agent works from your photo instead of a blank canvas.",
  },
  {
    title: "Chat, refine, download",
    body: "Keep the conversation going until it looks right, then download the result from the card.",
  },
];

const NOTES = [
  "Images only for now — no video yet.",
  "History is saved in this browser, not on a server.",
  "Each generation uses limited credit.",
  "An access code may be required to use the app.",
];

const NEXT_UP = [
  {
    title: "Login + server-side history",
    body: "Chats that follow you across devices instead of one browser.",
  },
  {
    title: "Video generation",
    body: "Short clips alongside images, once the models are on the key.",
  },
  {
    title: "Saved skills & recipes",
    body: "Keep a prompt you liked and reuse it in one click.",
  },
  {
    title: "Safer retry & richer forms",
    body: "Fewer double charges and clearer follow-up questions from the agent.",
  },
];

function ToolCard({ tool }: { tool: StudioTool }) {
  return (
    <article className="group flex flex-col rounded-2xl border border-line bg-background p-4 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:shadow-card">
      <div className="flex items-start justify-between gap-2">
        <span className="grid h-10 w-10 place-items-center rounded-xl bg-[var(--accent-soft)] text-accent">
          <ToolGlyph icon={tool.icon} className="h-5 w-5" />
        </span>
        {tool.badge ? (
          <span className="rounded-full border border-line px-2 py-0.5 font-poppins text-[10px] font-medium uppercase tracking-wide text-muted">
            {tool.badge}
          </span>
        ) : null}
      </div>

      <h3 className="mt-3 text-sm font-semibold text-foreground">{tool.title}</h3>
      <p className="mt-1 flex-1 text-xs leading-relaxed text-muted">
        {tool.description}
      </p>

      <Link
        href={toolHref(tool)}
        className="mt-3 inline-flex items-center gap-1 font-poppins text-xs font-semibold text-accent transition-all group-hover:gap-2"
        aria-label={`Open ${tool.title}`}
      >
        Open
        <ArrowRightIcon className="h-3.5 w-3.5" />
      </Link>
    </article>
  );
}

export function LandingPage() {
  const [filter, setFilter] = useState<ToolFilter>("all");
  const visible =
    filter === "all" ? TOOLS : TOOLS.filter((tool) => tool.category === filter);

  return (
    <div className="relative min-h-dvh overflow-x-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[620px] opacity-90 dark:opacity-50"
        style={{ backgroundImage: HERO_GLOW }}
      />

      <div className="relative mx-auto flex w-full max-w-[1100px] flex-col px-4 sm:px-6">
        <header className="sticky top-3 z-20 mt-3 flex items-center justify-between gap-3 rounded-2xl border border-line/70 bg-background/85 px-3 py-2 shadow-nav backdrop-blur sm:px-5">
          <Link
            href="/"
            className="flex min-w-0 items-center gap-2"
            aria-label="GoStudio Agent home"
          >
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-gradient-to-r from-[#9333ea] to-[#4f46e5] text-white">
              <SparklesIcon className="h-4 w-4" />
            </span>
            <span className="truncate font-poppins text-sm font-semibold tracking-tight">
              GoStudio Agent
            </span>
          </Link>

          <div className="flex shrink-0 items-center gap-2">
            <ThemeToggle />
            <Link
              href="/chat"
              className={`${PRIMARY_BUTTON} hidden px-4 py-2 sm:inline-flex`}
            >
              Start creating
            </Link>
            <Link
              href="/chat"
              aria-label="Start creating"
              className={`${PRIMARY_BUTTON} h-9 w-9 sm:hidden`}
            >
              <ArrowRightIcon className="h-4 w-4" />
            </Link>
          </div>
        </header>

        <section className="flex flex-col items-center py-14 text-center sm:py-20 lg:py-24">
          <span className="mb-4 inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-3 py-1 font-poppins text-[10px] font-medium uppercase tracking-[0.18em] text-muted">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            Version 1 · shipped
          </span>
          <h1 className="max-w-3xl text-4xl font-light leading-[1.1] tracking-tight sm:text-5xl lg:text-6xl">
            Create and edit images
            <span className="block italic text-muted">by chatting</span>
          </h1>
          <p className="mt-5 max-w-xl text-sm font-light leading-relaxed text-muted sm:text-base">
            Describe what you want, attach a photo when you want to edit one,
            and let the agent handle the model picking.
          </p>

          <Link
            href="/chat"
            className={`${PRIMARY_BUTTON} mt-8 px-6 py-3 text-base`}
          >
            Start creating
            <ArrowRightIcon className="h-4 w-4" />
          </Link>

          <p className="mt-4 font-poppins text-[11px] font-medium uppercase tracking-[0.18em] text-muted">
            Images only for now · limited credit · no sign-up
          </p>
        </section>

        <section aria-labelledby="starters-title" className="pb-16">
          <div className="flex flex-col gap-2">
            <h2
              id="starters-title"
              className="text-2xl font-semibold tracking-tight sm:text-3xl"
            >
              One-click starters
            </h2>
            <p className="max-w-xl text-sm text-muted">
              Pick a tool and the prompt box opens with a template. Nothing
              runs until you press Send.
            </p>
          </div>

          <div
            role="group"
            aria-label="Filter starters"
            className="mt-5 flex flex-wrap gap-2"
          >
            {TOOL_FILTERS.map((option) => {
              const active = filter === option.id;

              return (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => setFilter(option.id)}
                  aria-pressed={active}
                  className={
                    active
                      ? "rounded-full bg-gradient-to-r from-[#9333ea] to-[#4f46e5] px-4 py-1.5 font-poppins text-xs font-medium text-white shadow-sm"
                      : "rounded-full border border-line bg-surface px-4 py-1.5 font-poppins text-xs font-medium text-secondary-foreground transition hover:border-[var(--accent)] hover:text-accent"
                  }
                >
                  {option.label}
                </button>
              );
            })}
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {visible.map((tool) => (
              <ToolCard key={tool.id} tool={tool} />
            ))}
          </div>
        </section>

        <section aria-labelledby="how-title" className="border-t border-line py-16">
          <h2
            id="how-title"
            className="text-2xl font-semibold tracking-tight sm:text-3xl"
          >
            How it works
          </h2>
          <ol className="mt-6 grid gap-4 sm:grid-cols-3">
            {STEPS.map((step, index) => (
              <li
                key={step.title}
                className="rounded-2xl border border-line bg-surface p-5"
              >
                <span className="grid h-8 w-8 place-items-center rounded-full bg-[var(--accent-soft)] font-poppins text-sm font-semibold text-accent">
                  {index + 1}
                </span>
                <h3 className="mt-3 text-sm font-semibold">{step.title}</h3>
                <p className="mt-1 text-xs leading-relaxed text-muted">
                  {step.body}
                </p>
              </li>
            ))}
          </ol>
        </section>

        <section
          aria-labelledby="notes-title"
          className="border-t border-line py-16"
        >
          <h2
            id="notes-title"
            className="text-2xl font-semibold tracking-tight sm:text-3xl"
          >
            Good to know
          </h2>
          <ul className="mt-6 grid gap-3 sm:grid-cols-2">
            {NOTES.map((note) => (
              <li
                key={note}
                className="flex items-start gap-3 rounded-xl border border-line bg-background px-4 py-3 text-sm text-secondary-foreground"
              >
                <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-[var(--accent-soft)] text-accent">
                  <CheckIcon className="h-3 w-3" />
                </span>
                {note}
              </li>
            ))}
          </ul>
        </section>

        <section
          aria-labelledby="next-title"
          className="border-t border-line py-16"
        >
          <div className="flex flex-wrap items-center gap-2">
            <h2
              id="next-title"
              className="text-2xl font-semibold tracking-tight sm:text-3xl"
            >
              Version 2 is on the way
            </h2>
            <span className="rounded-full border border-line bg-surface px-2.5 py-0.5 font-poppins text-[10px] font-medium uppercase tracking-wide text-muted">
              Upcoming
            </span>
          </div>
          <p className="mt-2 max-w-xl text-sm text-muted">
            What we&apos;re building next, in rough priority order.
          </p>

          <ul className="mt-6 grid gap-3 sm:grid-cols-2">
            {NEXT_UP.map((item) => (
              <li
                key={item.title}
                className="rounded-xl border border-dashed border-line bg-surface px-4 py-3"
              >
                <p className="text-sm font-medium">{item.title}</p>
                <p className="mt-0.5 text-xs leading-relaxed text-muted">
                  {item.body}
                </p>
              </li>
            ))}
          </ul>
        </section>

        <footer className="flex flex-col gap-3 border-t border-line py-8 text-xs text-muted sm:flex-row sm:items-center sm:justify-between">
          <span className="flex items-center gap-2">
            <span className="grid h-6 w-6 place-items-center rounded-lg bg-gradient-to-r from-[#9333ea] to-[#4f46e5] text-white">
              <SparklesIcon className="h-3 w-3" />
            </span>
            GoStudio Agent
          </span>
          <nav aria-label="Footer" className="flex items-center gap-4">
            <Link href="/" className="transition hover:text-foreground">
              Home
            </Link>
            <Link href="/chat" className="transition hover:text-foreground">
              Chat
            </Link>
          </nav>
          <span>History stays in your browser.</span>
        </footer>
      </div>
    </div>
  );
}
