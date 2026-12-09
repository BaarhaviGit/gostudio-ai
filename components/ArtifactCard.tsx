"use client";

import type { ArtifactWire } from "@/lib/chat-types";
import { useEffect, useState } from "react";

type Props = {
  artifact: ArtifactWire;
  onEdit?: (url: string) => void;
};

export function ArtifactCard({ artifact, onEdit }: Props) {
  const [open, setOpen] = useState(false);
  const url = artifact.url;

  useEffect(() => {
    if (!open) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  if (!url) return null;

  return (
    <>
      <figure className="w-full max-w-[420px] overflow-hidden rounded-2xl border border-line bg-background shadow-card">
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="block w-full cursor-zoom-in bg-surface-strong"
          aria-label="Open generated image full size"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={url}
            alt={artifact.model ? `Generated with ${artifact.model}` : "Generated image"}
            className="max-h-80 w-full object-contain"
            loading="lazy"
          />
        </button>
        <figcaption className="flex items-center justify-between gap-2 border-t border-line px-3 py-2">
          <span className="min-w-0 truncate text-xs text-muted">
            {artifact.model ?? "Generated image"}
          </span>
          <div className="flex shrink-0 items-center gap-1.5">
            {onEdit ? (
              <button
                type="button"
                onClick={() => onEdit(url)}
                className="rounded-full border border-line px-2.5 py-1 text-xs font-medium text-secondary-foreground transition hover:bg-surface-strong"
              >
                Edit this
              </button>
            ) : null}
            <a
              href={url}
              target="_blank"
              rel="noreferrer"
              download
              className="rounded-full border border-line px-2.5 py-1 text-xs font-medium text-secondary-foreground transition hover:bg-surface-strong"
            >
              Download
            </a>
          </div>
        </figcaption>
      </figure>

      {open ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Generated image"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4"
          onClick={() => setOpen(false)}
        >
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="absolute right-4 top-4 rounded-full bg-white/10 px-3 py-1.5 text-sm text-white transition hover:bg-white/20"
          >
            Close
          </button>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={url}
            alt={artifact.model ? `Generated with ${artifact.model}` : "Generated image"}
            className="max-h-full max-w-full rounded-xl object-contain"
            onClick={(event) => event.stopPropagation()}
          />
        </div>
      ) : null}
    </>
  );
}
