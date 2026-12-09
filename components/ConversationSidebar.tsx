"use client";

import type { GalleryItem } from "@/lib/gallery";
import type { StoredConversation } from "@/lib/history";
import { useState } from "react";
import { GalleryPanel } from "./GalleryPanel";
import { ChatIcon, ImageIcon, PanelIcon, PlusIcon } from "./icons";

type Props = {
  conversations: StoredConversation[];
  activeId: string | null;
  gallery: GalleryItem[];
  collapsed: boolean;
  mobile?: boolean;
  onToggle: () => void;
  onExpand?: () => void;
  onOpen: (conversation: StoredConversation) => void;
  onOpenGalleryItem: (item: GalleryItem) => void;
  onEdit: (url: string) => void;
  onDelete: (id: string) => void;
  onNew: () => void;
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

const ICON_BUTTON =
  "flex h-9 w-9 items-center justify-center rounded-lg text-secondary-foreground transition hover:bg-surface-strong hover:text-foreground";

export function ConversationSidebar({
  conversations,
  activeId,
  gallery,
  collapsed,
  mobile = false,
  onToggle,
  onExpand,
  onOpen,
  onOpenGalleryItem,
  onEdit,
  onDelete,
  onNew,
}: Props) {
  const [confirmingId, setConfirmingId] = useState<string | null>(null);
  const [view, setView] = useState<"chats" | "generations">("chats");

  const toggleLabel = mobile
    ? "Close sidebar"
    : collapsed
      ? "Expand sidebar"
      : "Collapse sidebar";

  function openChat(conversation: StoredConversation) {
    setView("chats");
    onOpen(conversation);
  }

  function openGalleryItem(item: GalleryItem) {
    setView("chats");
    onOpenGalleryItem(item);
  }

  function startNewChat() {
    setView("chats");
    onNew();
  }

  function showView(next: "chats" | "generations") {
    setView(next);
    onExpand?.();
  }

  if (collapsed && !mobile) {
    return (
      <div className="flex h-full min-h-0 flex-col items-center gap-2 p-2 pb-12">
        <button
          type="button"
          onClick={onToggle}
          aria-label={toggleLabel}
          title={toggleLabel}
          className={ICON_BUTTON}
        >
          <PanelIcon collapsed />
        </button>

        <button
          type="button"
          onClick={startNewChat}
          aria-label="New chat"
          title="New chat"
          className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-r from-[#9333ea] to-[#4f46e5] text-white transition hover:from-[#7e22ce] hover:to-[#4338ca]"
        >
          <PlusIcon />
        </button>

        <div className="mt-1 flex flex-col items-center gap-1">
          <button
            type="button"
            onClick={() => showView("chats")}
            aria-label="Show chats"
            title="Chats"
            className={ICON_BUTTON}
          >
            <ChatIcon />
          </button>
          <button
            type="button"
            onClick={() => showView("generations")}
            aria-label="Show generations"
            title="Generations"
            className={ICON_BUTTON}
          >
            <ImageIcon />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full min-h-0 flex-col gap-3 p-3">
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onToggle}
          aria-label={toggleLabel}
          title={toggleLabel}
          className={ICON_BUTTON}
        >
          <PanelIcon collapsed={false} />
        </button>
      </div>

      <button
        type="button"
        onClick={startNewChat}
        className="flex w-full items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-[#9333ea] to-[#4f46e5] px-3 py-2 font-poppins text-sm font-medium text-white transition-all duration-200 hover:from-[#7e22ce] hover:to-[#4338ca] hover:shadow-lg active:scale-[0.99]"
      >
        <PlusIcon />
        New chat
      </button>

      <div
        role="tablist"
        aria-label="Sidebar view"
        className="grid grid-cols-2 gap-1 rounded-xl bg-surface-strong p-1"
      >
        <button
          type="button"
          role="tab"
          aria-selected={view === "chats"}
          onClick={() => setView("chats")}
          className={
            view === "chats"
              ? "rounded-lg bg-background px-2 py-1.5 font-poppins text-xs font-semibold text-foreground shadow-sm"
              : "rounded-lg px-2 py-1.5 font-poppins text-xs font-medium text-muted transition hover:text-foreground"
          }
        >
          Chats
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={view === "generations"}
          onClick={() => setView("generations")}
          className={
            view === "generations"
              ? "rounded-lg bg-background px-2 py-1.5 font-poppins text-xs font-semibold text-foreground shadow-sm"
              : "rounded-lg px-2 py-1.5 font-poppins text-xs font-medium text-muted transition hover:text-foreground"
          }
        >
          Generations
        </button>
      </div>

      {view === "chats" ? (
        <ul className="min-h-0 flex-1 space-y-1 overflow-y-auto">
          {conversations.length === 0 ? (
            <li className="px-1 py-2 text-xs text-muted">
              No conversations yet.
            </li>
          ) : null}

          {conversations.map((conversation) => {
            const active = conversation.id === activeId;

            return (
              <li
                key={conversation.id}
                className={
                  active
                    ? "flex items-center gap-1 rounded-lg bg-[var(--accent-soft)] px-1"
                    : "flex items-center gap-1 rounded-lg px-1 transition hover:bg-surface-strong"
                }
              >
                <button
                  type="button"
                  onClick={() => openChat(conversation)}
                  className="min-w-0 flex-1 py-2 text-left"
                  title={conversation.title}
                >
                  <span
                    className={
                      active
                        ? "block truncate text-xs font-medium text-accent"
                        : "block truncate text-xs font-medium text-foreground"
                    }
                  >
                    {conversation.title}
                  </span>
                  <span className="block text-[10px] text-muted">
                    {formatDate(conversation.updatedAt)}
                  </span>
                </button>

                {confirmingId === conversation.id ? (
                  <button
                    type="button"
                    onClick={() => {
                      setConfirmingId(null);
                      onDelete(conversation.id);
                    }}
                    onBlur={() => setConfirmingId(null)}
                    className="shrink-0 rounded-md bg-red-600 px-1.5 py-1 text-[10px] font-semibold text-white"
                  >
                    Sure?
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmingId(conversation.id)}
                    aria-label={`Delete ${conversation.title}`}
                    className="shrink-0 rounded-md px-1.5 py-1 text-xs text-muted transition hover:bg-surface-strong hover:text-red-600"
                  >
                    ×
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      ) : (
        <GalleryPanel
          items={gallery}
          onOpen={openGalleryItem}
          onEdit={onEdit}
        />
      )}

      <p className="shrink-0 px-1 pb-10 text-[10px] text-muted">
        Stored in this browser only.
      </p>
    </div>
  );
}
