"use client";

import type { GalleryItem } from "@/lib/gallery";
import { useState } from "react";
import { DownloadIcon, ImageIcon, PencilIcon } from "./icons";

type Props = {
  items: GalleryItem[];
  onOpen: (item: GalleryItem) => void;
  onEdit: (url: string) => void;
  onBack: () => void;
};

function formatDate(timestamp: number): string {
  try {
    return new Date(timestamp).toLocaleDateString(undefined, {
      month: "short",
      day: "numeric",
    });
  } catch {
    return "";
  }
}

function shortModel(model: string): string {
  return model.replace(/^fal-ai\//, "").replace(/^openai\//, "");
}

function GenerationTile({
  item,
  onOpen,
  onEdit,
}: {
  item: GalleryItem;
  onOpen: (item: GalleryItem) => void;
  onEdit: (url: string) => void;
}) {
  const [broken, setBroken] = useState(false);

  const overlayClass =
    "opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-within:opacity-100 [@media(hover:none)]:opacity-100";

  return (
    <figure className="group relative aspect-square min-w-0 overflow-hidden rounded-2xl border border-line bg-surface">
      <button
        type="button"
        onClick={() => onOpen(item)}
        aria-label={`Open chat for: ${item.prompt}`}
        title="Open in chat"
        className="absolute inset-0 block h-full w-full bg-surface-strong"
      >
        {broken ? (
          <span className="flex h-full w-full flex-col items-center justify-center gap-1.5 p-3 text-center">
            <ImageIcon className="h-6 w-6 text-muted" />
            <span className="rounded-full bg-background/90 px-2 py-0.5 font-poppins text-[9px] font-semibold uppercase tracking-wide text-muted">
              Expired
            </span>
          </span>
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={item.url}
            alt={item.prompt}
            loading="lazy"
            onError={() => setBroken(true)}
            className="h-full w-full object-cover transition duration-150 group-hover:scale-[1.03]"
          />
        )}
      </button>

      {broken ? null : (
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/35 to-transparent p-2.5 pt-10 text-white ${overlayClass}`}
        >
          <p className="line-clamp-2 text-[11px] leading-snug">{item.prompt}</p>
          <p className="mt-0.5 truncate text-[10px] text-white/70">
            {formatDate(item.date)}
            {item.model ? ` · ${shortModel(item.model)}` : ""}
          </p>
        </div>
      )}

      <div
        className={`absolute right-1.5 top-1.5 flex items-center gap-1 ${overlayClass}`}
      >
        <a
          href={item.url}
          target="_blank"
          rel="noreferrer"
          download
          aria-label="Download image"
          title="Download"
          className="flex h-7 w-7 items-center justify-center rounded-lg bg-background/90 text-secondary-foreground shadow-sm transition hover:bg-background hover:text-foreground"
        >
          <DownloadIcon className="h-3.5 w-3.5" />
        </a>
        <button
          type="button"
          onClick={() => onEdit(item.url)}
          disabled={broken}
          aria-label="Edit this image"
          title={
            broken
              ? "This image URL has expired and can't be used for editing."
              : "Use this image as an edit reference"
          }
          className="flex h-7 w-7 items-center justify-center rounded-lg bg-background/90 text-secondary-foreground shadow-sm transition hover:bg-background hover:text-foreground disabled:cursor-not-allowed disabled:opacity-40"
        >
          <PencilIcon className="h-3.5 w-3.5" />
        </button>
      </div>
    </figure>
  );
}

export function GenerationsView({ items, onOpen, onEdit, onBack }: Props) {
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="shrink-0">
        <div className="mx-auto w-full max-w-3xl px-3 pt-4 sm:px-6">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <h1 className="text-lg font-semibold tracking-tight">
                Generations
              </h1>
              <p className="mt-0.5 text-xs text-muted">
                Every image from your saved chats, newest first.
              </p>
            </div>
            <button
              type="button"
              onClick={onBack}
              className="shrink-0 rounded-lg border border-line px-2.5 py-1.5 text-xs font-medium text-secondary-foreground transition hover:bg-surface-strong hover:text-foreground"
            >
              Back to chat
            </button>
          </div>
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden">
        <div className="mx-auto w-full max-w-3xl px-3 py-4 sm:px-6">
          {items.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-1 py-16 text-center">
              <p className="text-sm font-medium text-secondary-foreground">
                Your images will appear here
              </p>
              <p className="max-w-xs text-xs text-muted">
                Generated images from your saved conversations show up in this
                gallery.
              </p>
            </div>
          ) : (
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {items.map((item) => (
                <li key={item.key} className="min-w-0">
                  <GenerationTile item={item} onOpen={onOpen} onEdit={onEdit} />
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
