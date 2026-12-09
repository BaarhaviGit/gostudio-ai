"use client";

import type { GalleryItem } from "@/lib/gallery";
import { useState } from "react";

type Props = {
  items: GalleryItem[];
  onOpen: (item: GalleryItem) => void;
  onEdit: (url: string) => void;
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

function GalleryCard({
  item,
  onOpen,
  onEdit,
}: {
  item: GalleryItem;
  onOpen: (item: GalleryItem) => void;
  onEdit: (url: string) => void;
}) {
  const [broken, setBroken] = useState(false);

  return (
    <figure className="flex min-w-0 flex-col overflow-hidden rounded-xl border border-line bg-background">
      <button
        type="button"
        onClick={() => onOpen(item)}
        className="group relative block aspect-square w-full overflow-hidden bg-surface-strong"
        aria-label={`Open conversation for: ${item.prompt}`}
        title="Open in conversation"
      >
        {broken ? (
          <span className="flex h-full w-full flex-col items-center justify-center gap-1 p-2 text-center">
            <span aria-hidden="true" className="text-lg text-muted">
              ⛌
            </span>
            <span className="rounded-full bg-background/90 px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wide text-muted">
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
            className="h-full w-full object-cover transition duration-200 group-hover:scale-105"
          />
        )}
      </button>

      <figcaption className="flex min-w-0 flex-1 flex-col gap-1 p-2">
        <p
          className="line-clamp-2 text-[11px] leading-snug text-foreground/80"
          title={item.prompt}
        >
          {item.prompt}
        </p>
        <p className="truncate text-[10px] text-muted">
          {formatDate(item.date)}
          {item.model ? ` · ${shortModel(item.model)}` : ""}
        </p>

        <div className="mt-auto flex flex-wrap items-center gap-1 pt-1">
          <a
            href={item.url}
            target="_blank"
            rel="noreferrer"
            download
            className="rounded-full border border-line px-2 py-1 text-[10px] font-medium text-secondary-foreground transition hover:bg-surface-strong"
          >
            Download
          </a>
          <button
            type="button"
            onClick={() => onEdit(item.url)}
            disabled={broken}
            title={
              broken
                ? "This image URL has expired and can't be used for editing."
                : "Use this image as an edit reference"
            }
            className="rounded-full border border-line px-2 py-1 text-[10px] font-medium text-secondary-foreground transition hover:bg-surface-strong disabled:cursor-not-allowed disabled:opacity-40"
          >
            Edit this
          </button>
        </div>
      </figcaption>
    </figure>
  );
}

export function GalleryPanel({ items, onOpen, onEdit }: Props) {
  if (items.length === 0) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-1 px-3 py-8 text-center">
        <p className="text-xs font-medium text-secondary-foreground">
          Your images will appear here
        </p>
        <p className="text-[11px] text-muted">
          Generated images from your saved conversations show up in this
          gallery.
        </p>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto">
      <ul className="grid grid-cols-2 gap-2">
        {items.map((item) => (
          <li key={item.key} className="min-w-0">
            <GalleryCard item={item} onOpen={onOpen} onEdit={onEdit} />
          </li>
        ))}
      </ul>
    </div>
  );
}
