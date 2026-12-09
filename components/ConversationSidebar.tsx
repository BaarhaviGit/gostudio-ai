"use client";

import {
  conversationTitle,
  type StoredConversation,
} from "@/lib/history";
import Link from "next/link";
import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
} from "react";
import {
  ChevronDownIcon,
  EllipsisIcon,
  ImageIcon,
  PanelIcon,
  PencilIcon,
  PinIcon,
  PlusIcon,
  SearchIcon,
  SparklesIcon,
  TrashIcon,
} from "./icons";
import { ThemeToggle } from "./ThemeToggle";

type Props = {
  conversations: StoredConversation[];
  activeId: string | null;
  view: "chat" | "generations";
  collapsed: boolean;
  mobile?: boolean;
  onToggle: () => void;
  onOpen: (conversation: StoredConversation) => void;
  onNew: () => void;
  onSearch: () => void;
  onShowGenerations: () => void;
  onRename: (id: string, title: string) => void;
  onPin: (id: string, pinned: boolean) => void;
  onDelete: (id: string) => void;
};

const NAV_ITEM =
  "flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm text-secondary-foreground transition hover:bg-surface-strong hover:text-foreground";

const ICON_BUTTON =
  "flex h-9 w-9 items-center justify-center rounded-lg text-secondary-foreground transition hover:bg-surface-strong hover:text-foreground";

const MENU_ITEM =
  "flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs text-secondary-foreground transition hover:bg-surface-strong hover:text-foreground";

const DAY_MS = 86_400_000;
const GROUP_ORDER = ["Today", "Yesterday", "Previous 7 days", "Older"] as const;

function dayStart(timestamp: number): number {
  const date = new Date(timestamp);
  date.setHours(0, 0, 0, 0);
  return date.getTime();
}

function groupLabel(timestamp: number): (typeof GROUP_ORDER)[number] {
  const diff = Math.round((dayStart(Date.now()) - dayStart(timestamp)) / DAY_MS);
  if (diff <= 0) return "Today";
  if (diff === 1) return "Yesterday";
  if (diff < 7) return "Previous 7 days";
  return "Older";
}

function groupChats(
  conversations: StoredConversation[],
): Array<{ label: string; items: StoredConversation[] }> {
  const groups = new Map<string, StoredConversation[]>();

  for (const conversation of conversations) {
    const label = groupLabel(conversation.updatedAt);
    const list = groups.get(label) ?? [];
    list.push(conversation);
    groups.set(label, list);
  }

  return GROUP_ORDER.filter((label) => groups.has(label)).map((label) => ({
    label,
    items: groups.get(label) ?? [],
  }));
}

function menuKeyDown(event: ReactKeyboardEvent<HTMLDivElement>) {
  if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
  event.preventDefault();

  const items = [
    ...event.currentTarget.querySelectorAll<HTMLElement>('[role="menuitem"]'),
  ];
  if (items.length === 0) return;

  const index = items.indexOf(document.activeElement as HTMLElement);
  const next =
    event.key === "ArrowDown"
      ? (index + 1) % items.length
      : (index - 1 + items.length) % items.length;
  items[next]?.focus();
}

function SectionToggle({
  label,
  open,
  count,
  onToggle,
}: {
  label: string;
  open: boolean;
  count?: number;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-expanded={open}
      className="flex w-full items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium uppercase tracking-wide text-muted transition hover:text-foreground"
    >
      <ChevronDownIcon
        className={`h-3 w-3 transition-transform duration-150 ${open ? "" : "-rotate-90"}`}
      />
      <span className="flex-1 text-left">{label}</span>
      {typeof count === "number" ? (
        <span className="text-[10px] tabular-nums">{count}</span>
      ) : null}
    </button>
  );
}

function ChatRow({
  conversation,
  active,
  onOpen,
  onRename,
  onPin,
  onDelete,
}: {
  conversation: StoredConversation;
  active: boolean;
  onOpen: (conversation: StoredConversation) => void;
  onRename: (id: string, title: string) => void;
  onPin: (id: string, pinned: boolean) => void;
  onDelete: (id: string) => void;
}) {
  const title = conversationTitle(conversation);
  const [menuOpen, setMenuOpen] = useState(false);
  const [renaming, setRenaming] = useState(false);
  const [draft, setDraft] = useState(title);
  const [confirming, setConfirming] = useState(false);
  const rowRef = useRef<HTMLLIElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menuOpen) return;

    function onPointerDown(event: MouseEvent) {
      if (!rowRef.current?.contains(event.target as Node)) {
        setMenuOpen(false);
        setConfirming(false);
      }
    }

    function onKeyDown(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      setMenuOpen(false);
      setConfirming(false);
    }

    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [menuOpen]);

  useEffect(() => {
    if (!menuOpen) return;
    menuRef.current
      ?.querySelector<HTMLElement>('[role="menuitem"]')
      ?.focus();
  }, [menuOpen]);

  function startRename() {
    setDraft(title);
    setRenaming(true);
    setMenuOpen(false);
  }

  function saveRename() {
    const trimmed = draft.trim();
    if (trimmed && trimmed !== title) onRename(conversation.id, trimmed);
    setRenaming(false);
  }

  return (
    <li
      ref={rowRef}
      className={`rounded-lg transition ${
        active
          ? "bg-[var(--accent-soft)]"
          : "hover:bg-surface-strong"
      }`}
    >
      <div className="group flex items-center gap-1 px-1">
        {renaming ? (
          <input
            autoFocus
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            onFocus={(event) => event.target.select()}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                saveRename();
              } else if (event.key === "Escape") {
                event.preventDefault();
                setRenaming(false);
              }
            }}
            onBlur={saveRename}
            aria-label="Rename chat"
            maxLength={120}
            className="my-1 min-w-0 flex-1 rounded-md border border-line bg-background px-1.5 py-1 text-xs text-foreground outline-none transition focus:border-[var(--accent)]"
          />
        ) : (
          <>
            <button
              type="button"
              onClick={() => onOpen(conversation)}
              className="min-w-0 flex-1 py-2 text-left"
              title={title}
            >
              <span
                className={`block truncate text-xs font-medium ${
                  active ? "text-accent" : "text-foreground"
                }`}
              >
                {title}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setMenuOpen((open) => !open)}
              aria-label={`Options for ${title}`}
              aria-haspopup="menu"
              aria-expanded={menuOpen}
              className="shrink-0 rounded-md p-1 text-muted opacity-0 transition hover:bg-surface-strong hover:text-foreground focus-visible:opacity-100 group-hover:opacity-100 [@media(hover:none)]:opacity-100"
            >
              <EllipsisIcon className="h-3.5 w-3.5" />
            </button>
          </>
        )}
      </div>

      {menuOpen ? (
        <div
          ref={menuRef}
          role="menu"
          aria-label={`Options for ${title}`}
          onKeyDown={menuKeyDown}
          className="mx-1 mb-1 rounded-lg border border-line bg-background p-1 shadow-card"
        >
          <button type="button" role="menuitem" onClick={startRename} className={MENU_ITEM}>
            <PencilIcon className="h-3.5 w-3.5" />
            Rename
          </button>
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              onPin(conversation.id, !conversation.pinned);
              setMenuOpen(false);
            }}
            className={MENU_ITEM}
          >
            <PinIcon className="h-3.5 w-3.5" />
            {conversation.pinned ? "Unpin" : "Pin"}
          </button>

          {confirming ? (
            <div className="px-2.5 py-1.5">
              <p className="text-xs text-muted">Delete this chat?</p>
              <div className="mt-1.5 flex gap-1">
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onDelete(conversation.id);
                  }}
                  className="rounded-md bg-red-600 px-2 py-1 text-[11px] font-semibold text-white"
                >
                  Delete
                </button>
                <button
                  type="button"
                  onClick={() => setConfirming(false)}
                  className="rounded-md border border-line px-2 py-1 text-[11px] font-medium text-secondary-foreground"
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              role="menuitem"
              onClick={() => setConfirming(true)}
              className={`${MENU_ITEM} text-red-600 hover:text-red-600 dark:text-red-400`}
            >
              <TrashIcon className="h-3.5 w-3.5" />
              Delete
            </button>
          )}
        </div>
      ) : null}
    </li>
  );
}

export function ConversationSidebar({
  conversations,
  activeId,
  view,
  collapsed,
  mobile = false,
  onToggle,
  onOpen,
  onNew,
  onSearch,
  onShowGenerations,
  onRename,
  onPin,
  onDelete,
}: Props) {
  const [pinnedOpen, setPinnedOpen] = useState(true);
  const [chatsOpen, setChatsOpen] = useState(true);

  const toggleLabel = mobile
    ? "Close sidebar"
    : collapsed
      ? "Expand sidebar"
      : "Collapse sidebar";

  const pinned = conversations.filter((conversation) => conversation.pinned);
  const rest = conversations.filter((conversation) => !conversation.pinned);
  const groups = groupChats(rest);

  function openChat(conversation: StoredConversation) {
    onOpen(conversation);
  }

  if (collapsed && !mobile) {
    return (
      <div className="flex h-full min-h-0 flex-col items-center gap-1.5 p-2 pb-12">
        <button
          type="button"
          onClick={onToggle}
          aria-label={toggleLabel}
          title={`${toggleLabel} (Ctrl/Cmd+B)`}
          className={ICON_BUTTON}
        >
          <PanelIcon collapsed />
        </button>
        <button
          type="button"
          onClick={onNew}
          aria-label="New chat"
          title="New chat (Ctrl/Cmd+Shift+O)"
          className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-r from-[#9333ea] to-[#4f46e5] text-white transition hover:from-[#7e22ce] hover:to-[#4338ca]"
        >
          <PlusIcon />
        </button>
        <button
          type="button"
          onClick={onSearch}
          aria-label="Search"
          title="Search (Ctrl/Cmd+K)"
          className={ICON_BUTTON}
        >
          <SearchIcon />
        </button>
        <button
          type="button"
          onClick={onShowGenerations}
          aria-label="Generations"
          title="Generations"
          className={
            view === "generations"
              ? `${ICON_BUTTON} bg-[var(--accent-soft)] text-accent`
              : ICON_BUTTON
          }
        >
          <ImageIcon />
        </button>
      </div>
    );
  }

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex items-center justify-between gap-2 px-3 pt-3">
        <Link
          href="/"
          className="flex min-w-0 items-center gap-2"
          aria-label="GoStudio Agent home"
        >
          <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-gradient-to-r from-[#9333ea] to-[#4f46e5] text-white">
            <SparklesIcon className="h-3.5 w-3.5" />
          </span>
          <span className="truncate font-poppins text-sm font-semibold tracking-tight">
            GoStudio Agent
          </span>
        </Link>

        <button
          type="button"
          onClick={onToggle}
          aria-label={toggleLabel}
          title={`${toggleLabel} (Ctrl/Cmd+B)`}
          className={ICON_BUTTON}
        >
          <PanelIcon collapsed={false} />
        </button>
      </div>

      <nav aria-label="Main" className="flex flex-col gap-0.5 px-2 pt-2">
        <button
          type="button"
          onClick={onNew}
          title="New chat (Ctrl/Cmd+Shift+O)"
          className={NAV_ITEM}
        >
          <PlusIcon />
          <span className="flex-1 text-left">New chat</span>
        </button>
        <button
          type="button"
          onClick={onSearch}
          title="Search (Ctrl/Cmd+K)"
          className={NAV_ITEM}
        >
          <SearchIcon />
          <span className="flex-1 text-left">Search</span>
          <kbd className="rounded border border-line px-1 py-0.5 font-poppins text-[9px] text-muted">
            ⌘K
          </kbd>
        </button>
        <button
          type="button"
          onClick={onShowGenerations}
          className={
            view === "generations"
              ? `${NAV_ITEM} bg-[var(--accent-soft)] text-accent hover:text-accent`
              : NAV_ITEM
          }
        >
          <ImageIcon />
          <span className="flex-1 text-left">Generations</span>
        </button>
      </nav>

      <div className="mt-2 min-h-0 flex-1 overflow-y-auto overflow-x-hidden px-2">
        {pinned.length > 0 ? (
          <section aria-label="Pinned chats" className="pb-1">
            <SectionToggle
              label="Pinned"
              open={pinnedOpen}
              count={pinned.length}
              onToggle={() => setPinnedOpen((open) => !open)}
            />
            {pinnedOpen ? (
              <ul className="space-y-0.5">
                {pinned.map((conversation) => (
                  <ChatRow
                    key={conversation.id}
                    conversation={conversation}
                    active={conversation.id === activeId}
                    onOpen={openChat}
                    onRename={onRename}
                    onPin={onPin}
                    onDelete={onDelete}
                  />
                ))}
              </ul>
            ) : null}
          </section>
        ) : null}

        <section aria-label="Chats">
          <SectionToggle
            label="Chats"
            open={chatsOpen}
            count={rest.length}
            onToggle={() => setChatsOpen((open) => !open)}
          />
          {chatsOpen ? (
            rest.length === 0 ? (
              <p className="px-2 py-2 text-xs text-muted">
                No conversations yet.
              </p>
            ) : (
              groups.map((group) => (
                <div key={group.label}>
                  <p className="px-2 pb-0.5 pt-1.5 text-[10px] font-medium uppercase tracking-wide text-muted">
                    {group.label}
                  </p>
                  <ul className="space-y-0.5">
                    {group.items.map((conversation) => (
                      <ChatRow
                        key={conversation.id}
                        conversation={conversation}
                        active={conversation.id === activeId}
                        onOpen={openChat}
                        onRename={onRename}
                        onPin={onPin}
                        onDelete={onDelete}
                      />
                    ))}
                  </ul>
                </div>
              ))
            )
          ) : null}
        </section>
      </div>

      <div className="mt-2 shrink-0 border-t border-line px-3 pb-10 pt-2">
        <p className="mb-2 text-[10px] text-muted">
          Stored in this browser only
        </p>
        <ThemeToggle size="sm" />
      </div>
    </div>
  );
}
