"use client";

import { useState, type FormEvent } from "react";

type Props = {
  initialError: string | null;
  onSubmit: (code: string) => Promise<string | null>;
};

export function AccessCodeModal({ initialError, onSubmit }: Props) {
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(initialError);
  const [submitting, setSubmitting] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const trimmed = code.trim();
    if (!trimmed || submitting) return;

    setSubmitting(true);
    setError(null);

    try {
      const message = await onSubmit(trimmed);
      if (message) setError(message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <form
        onSubmit={submit}
        role="dialog"
        aria-modal="true"
        aria-labelledby="access-code-title"
        className="w-full max-w-sm rounded-2xl border border-line bg-background p-5 shadow-card"
      >
        <h2
          id="access-code-title"
          className="text-lg font-semibold tracking-tight text-foreground"
        >
          Access code required
        </h2>
        <p className="mt-1 text-sm text-muted">
          This app is protected. Enter the shared access code to keep going. It
          was shared in the application email.
        </p>

        <label className="mt-4 block">
          <span className="sr-only">Access code</span>
          <input
            type="password"
            value={code}
            onChange={(event) => setCode(event.target.value)}
            autoFocus
            autoComplete="off"
            spellCheck={false}
            disabled={submitting}
            placeholder="Access code"
            className="w-full rounded-xl border border-line bg-surface px-3 py-2 text-sm text-foreground outline-none transition focus:border-[var(--accent)] disabled:opacity-60"
          />
        </label>

        {error ? (
          <p
            role="alert"
            className="mt-2 rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700 dark:bg-red-500/10 dark:text-red-300"
          >
            {error}
          </p>
        ) : null}

        <button
          type="submit"
          disabled={submitting || code.trim().length === 0}
          className="mt-4 w-full rounded-lg bg-gradient-to-r from-[#9333ea] to-[#4f46e5] px-3 py-2 font-poppins text-sm font-medium text-white transition-all duration-200 hover:from-[#7e22ce] hover:to-[#4338ca] hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:shadow-none"
        >
          {submitting ? "Checking…" : "Unlock"}
        </button>

        <p className="mt-3 text-center text-[11px] text-muted">
          Stored for this browser tab only.
        </p>
      </form>
    </div>
  );
}
