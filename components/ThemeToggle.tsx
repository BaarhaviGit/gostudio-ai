"use client";

import { useEffect, useState } from "react";
import { MonitorIcon, MoonIcon, SunIcon } from "./icons";

export type ThemeChoice = "light" | "dark" | "system";

const STORAGE_KEY = "gostudio:theme";

const OPTIONS: Array<{ id: ThemeChoice; label: string }> = [
  { id: "light", label: "Light" },
  { id: "dark", label: "Dark" },
  { id: "system", label: "System" },
];

function readChoice(): ThemeChoice {
  try {
    const value = window.localStorage.getItem(STORAGE_KEY);
    if (value === "light" || value === "dark" || value === "system") {
      return value;
    }
  } catch {
    // Storage unavailable: fall back to the system setting.
  }
  return "system";
}

function applyChoice(choice: ThemeChoice) {
  const prefersDark = window.matchMedia(
    "(prefers-color-scheme: dark)",
  ).matches;
  const dark = choice === "dark" || (choice === "system" && prefersDark);
  document.documentElement.classList.toggle("dark", dark);
}

function persistChoice(choice: ThemeChoice) {
  try {
    window.localStorage.setItem(STORAGE_KEY, choice);
  } catch {
    // The choice still applies for this page.
  }
}

function OptionIcon({ id, className }: { id: ThemeChoice; className?: string }) {
  if (id === "light") return <SunIcon className={className} />;
  if (id === "dark") return <MoonIcon className={className} />;
  return <MonitorIcon className={className} />;
}

export function ThemeToggle({
  size = "md",
  className = "",
}: {
  size?: "sm" | "md";
  className?: string;
}) {
  const [choice, setChoice] = useState<ThemeChoice>("system");

  useEffect(() => {
    // localStorage is browser-only; sync the control after mount.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setChoice(readChoice());
  }, []);

  useEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => {
      if (choice === "system") applyChoice("system");
    };

    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, [choice]);

  function select(next: ThemeChoice) {
    setChoice(next);
    applyChoice(next);
    persistChoice(next);
  }

  return (
    <div
      role="group"
      aria-label="Theme"
      className={`inline-flex items-center gap-0.5 rounded-full border border-line bg-surface p-0.5 ${className}`}
    >
      {OPTIONS.map((option) => {
        const active = choice === option.id;

        return (
          <button
            key={option.id}
            type="button"
            onClick={() => select(option.id)}
            aria-label={`${option.label} theme`}
            aria-pressed={active}
            title={`${option.label} theme`}
            className={
              active
                ? `flex items-center justify-center rounded-full bg-background text-foreground shadow-sm ${
                    size === "sm" ? "h-7 w-7" : "h-8 w-8"
                  }`
                : `flex items-center justify-center rounded-full text-muted transition hover:text-foreground ${
                    size === "sm" ? "h-7 w-7" : "h-8 w-8"
                  }`
            }
          >
            <OptionIcon
              id={option.id}
              className={size === "sm" ? "h-3.5 w-3.5" : "h-4 w-4"}
            />
          </button>
        );
      })}
    </div>
  );
}
