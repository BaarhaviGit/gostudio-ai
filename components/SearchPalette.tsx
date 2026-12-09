"use client";

import {
  conversationTitle,
  type StoredConversation,
} from "@/lib/history";
import { useEffect, useMemo, useState, type KeyboardEvent } from "react";
import { ChatIcon, SearchIcon } from "./icons";

type Props = {
  conversations: StoredConversation[];
  onClose: () => void;
  onOpen: (conversation: StoredConversation, messageId: string | null) => void;
};

type SearchItem = {
  key: string;
  conversationId: string;
  messageId: string | null;
  title: string;
  snippet: string;
  matchStart: number;
  matchLength: number;
  kind: "recent" | "title" | "message";
};

const MAX_RESULTS = 20;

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

function buildItems(
  conversations: StoredConversation[],
  query: string,
): SearchItem[] {
  const trimmed = query.trim();

  if (!trimmed) {
    return conversations.slice(0, 8).map((conversation) => ({
      key: `recent:${conversation.id}`,
      conversationId: conversation.id,
      messageId: null,
      title: conversationTitle(conversation),
      snippet: formatDate(conversation.updatedAt),
      matchStart: -1,
      matchLength: 0,
      kind: "recent",
    }));
  }

  const needle = trimmed.toLowerCase();
  const items: SearchItem[] = [];

  for (const conversation of conversations) {
    const title = conversationTitle(conversation);
    const titleIndex = title.toLowerCase().indexOf(needle);

    if (titleIndex !== -1) {
      items.push({
        key: `title:${conversation.id}`,
        conversationId: conversation.id,
        messageId: null,
        title,
        snippet: title,
        matchStart: titleIndex,
        matchLength: trimmed.length,
        kind: "title",
      });
    }

    for (const message of conversation.messages) {
      const index = message.text.toLowerCase().indexOf(needle);
      if (index === -1) continue;

      const start = Math.max(0, index - 36);
      const end = Math.min(
        message.text.length,
        index + trimmed.length + 60,
      );
      const prefix = start > 0 ? "…" : "";
      const suffix = end < message.text.length ? "…" : "";

      items.push({
        key: `message:${conversation.id}:${message.id}`,
        conversationId: conversation.id,
        messageId: message.id,
        title,
        snippet: `${prefix}${message.text.slice(start, end)}${suffix}`,
        matchStart: prefix.length + (index - start),
        matchLength: trimmed.length,
        kind: "message",
      });

      if (items.length >= MAX_RESULTS) return items;
    }

    if (items.length >= MAX_RESULTS) return items;
  }

  return items;
}

function Highlight({
  text,
  start,
  length,
}: {
  text: string;
  start: number;
  length: number;
}) {
  if (start < 0 || length <= 0) return <>{text}</>;

  return (
    <>
      {text.slice(0, start)}
      <mark className="rounded bg-[var(--accent-soft)] px-0.5 text-accent">
        {text.slice(start, start + length)}
      </mark>
      {text.slice(start + length)}
    </>
  );
}

export function SearchPalette({ conversations, onClose, onOpen }: Props) {
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);

  const items = useMemo(
    () => buildItems(conversations, query),
    [conversations, query],
  );

  const activeIndex = Math.min(active, Math.max(0, items.length - 1));

  useEffect(() => {
    const element = document.getElementById(`search-item-${activeIndex}`);
    element?.scrollIntoView({ block: "nearest" });
  }, [activeIndex, items]);

  function activate(item: SearchItem) {
    const conversation = conversations.find(
      (entry) => entry.id === item.conversationId,
    );
    if (!conversation) return;

    onOpen(conversation, item.messageId);
    onClose();
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Escape") {
      event.preventDefault();
      onClose();
      return;
    }

    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActive((current) =>
        items.length ? (current + 1) % items.length : 0,
      );
      return;
    }

    if (event.key === "ArrowUp") {
      event.preventDefault();
      setActive((current) =>
        items.length ? (current - 1 + items.length) % items.length : 0,
      );
      return;
    }

    if (event.key === "Enter") {
      event.preventDefault();
      const item = items[activeIndex];
      if (item) activate(item);
      return;
    }

    if (event.key === "Tab") {
      // Trap focus: the input stays the only focusable control.
      event.preventDefault();
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col items-center bg-black/40 px-4 pt-[10vh] backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Search chats"
        className="flex w-full max-w-xl flex-col overflow-hidden rounded-2xl border border-line bg-background shadow-card"
      >
        <div className="flex items-center gap-2 border-b border-line px-3 py-2.5">
          <SearchIcon className="h-4 w-4 shrink-0 text-muted" />
          <input
            autoFocus
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setActive(0);
            }}
            onKeyDown={handleKeyDown}
            role="combobox"
            aria-expanded="true"
            aria-controls="search-results"
            aria-activedescendant={
              items.length ? `search-item-${activeIndex}` : undefined
            }
            aria-label="Search chats and messages"
            placeholder="Search chats and messages…"
            spellCheck={false}
            className="min-w-0 flex-1 bg-transparent py-1 text-sm text-foreground outline-none placeholder:text-muted"
          />
          <kbd className="hidden shrink-0 rounded border border-line px-1.5 py-0.5 font-poppins text-[10px] text-muted sm:block">
            Esc
          </kbd>
        </div>

        <div
          id="search-results"
          role="listbox"
          aria-label={query.trim() ? "Search results" : "Recent chats"}
          className="max-h-[55vh] overflow-y-auto p-1.5"
        >
          <p className="px-2 py-1.5 font-poppins text-[10px] font-medium uppercase tracking-[0.14em] text-muted">
            {query.trim() ? "Results" : "Recent chats"}
          </p>

          {items.length === 0 ? (
            <p className="px-2 py-6 text-center text-sm text-muted">
              No matches for “{query.trim()}”.
            </p>
          ) : null}

          {items.map((item, index) => (
            <button
              key={item.key}
              id={`search-item-${index}`}
              type="button"
              role="option"
              aria-selected={index === activeIndex}
              onMouseMove={() => setActive(index)}
              onClick={() => activate(item)}
              className={
                index === activeIndex
                  ? "flex w-full items-center gap-2.5 rounded-lg bg-surface-strong px-2 py-2 text-left"
                  : "flex w-full items-center gap-2.5 rounded-lg px-2 py-2 text-left"
              }
            >
              <ChatIcon className="h-4 w-4 shrink-0 text-muted" />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium text-foreground">
                  {item.title}
                </span>
                {item.snippet ? (
                  <span className="mt-0.5 block truncate text-xs text-muted">
                    <Highlight
                      text={item.snippet}
                      start={item.matchStart}
                      length={item.matchLength}
                    />
                  </span>
                ) : null}
              </span>
              {item.kind === "message" ? (
                <span className="shrink-0 rounded-full border border-line px-1.5 py-0.5 font-poppins text-[9px] uppercase tracking-wide text-muted">
                  Message
                </span>
              ) : null}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
