import type { ChatMessage, PendingInput } from "./chat-types";

export type StoredConversation = {
  id: string;
  title: string;
  messages: ChatMessage[];
  updatedAt: number;
  /** Pinned chats appear in their own sidebar section. */
  pinned?: boolean;
  /** Title chosen by the user; overrides the auto-generated title. */
  customTitle?: string;
};

/** The title shown in the UI, preferring the user's custom title. */
export function conversationTitle(conversation: StoredConversation): string {
  const custom = conversation.customTitle?.trim();
  if (custom) return custom.slice(0, 120);

  const auto = conversation.title?.trim();
  return auto ? auto.slice(0, 120) : "New chat";
}

const STORAGE_KEY = "gostudio:conversations:v1";
const MAX_CONVERSATIONS = 30;
const MAX_MESSAGES_PER_CONVERSATION = 100;

function sanitizePending(value: unknown): PendingInput | null {
  if (typeof value !== "object" || value === null) return null;

  const pending = value as Partial<PendingInput>;
  if (typeof pending.id !== "string") return null;
  if (pending.kind !== "clarification" && pending.kind !== "approval") {
    return null;
  }
  if (typeof pending.prompt !== "string") return null;

  return {
    id: pending.id,
    kind: pending.kind,
    status: typeof pending.status === "string" ? pending.status : "pending",
    prompt: pending.prompt,
    questions: Array.isArray(pending.questions) ? pending.questions : undefined,
    accepted_answers: Array.isArray(pending.accepted_answers)
      ? pending.accepted_answers
      : undefined,
  };
}

function sanitizeMessage(value: unknown): ChatMessage | null {
  if (typeof value !== "object" || value === null) return null;

  const message = value as Partial<ChatMessage>;
  if (message.role !== "user" && message.role !== "assistant") return null;
  if (typeof message.id !== "string" || typeof message.text !== "string") {
    return null;
  }

  return {
    id: message.id,
    role: message.role,
    text: message.text,
    imageUrl: typeof message.imageUrl === "string" ? message.imageUrl : null,
    artifacts: Array.isArray(message.artifacts) ? message.artifacts : [],
    activities: [],
    status: typeof message.status === "string" ? message.status : null,
    phase: typeof message.phase === "string" ? message.phase : null,
    error: null,
    retryable: false,
    pending: Array.isArray(message.pending)
      ? message.pending
          .map(sanitizePending)
          .filter((entry): entry is PendingInput => entry !== null)
      : [],
    responseId:
      typeof message.responseId === "string" ? message.responseId : null,
    submitting: false,
    receivedSnapshot: Boolean(message.receivedSnapshot),
  };
}

function sanitizeConversation(value: unknown): StoredConversation | null {
  if (typeof value !== "object" || value === null) return null;

  const entry = value as Partial<StoredConversation>;
  if (typeof entry.id !== "string" || !entry.id) return null;
  if (!Array.isArray(entry.messages)) return null;

  const messages = entry.messages
    .map(sanitizeMessage)
    .filter((message): message is ChatMessage => message !== null);

  if (messages.length === 0) return null;

  return {
    id: entry.id,
    title:
      typeof entry.title === "string" && entry.title.trim()
        ? entry.title.slice(0, 120)
        : "Untitled",
    messages,
    updatedAt:
      typeof entry.updatedAt === "number" && Number.isFinite(entry.updatedAt)
        ? entry.updatedAt
        : Date.now(),
    ...(entry.pinned === true ? { pinned: true } : {}),
    ...(typeof entry.customTitle === "string" && entry.customTitle.trim()
      ? { customTitle: entry.customTitle.slice(0, 120) }
      : {}),
  };
}

export function loadConversations(): StoredConversation[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];

    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    return parsed
      .map(sanitizeConversation)
      .filter((entry): entry is StoredConversation => entry !== null)
      .sort((a, b) => b.updatedAt - a.updatedAt)
      .slice(0, MAX_CONVERSATIONS);
  } catch {
    return [];
  }
}

function writeConversations(entries: StoredConversation[]): StoredConversation[] {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
    return entries;
  } catch {
    // Likely quota exceeded: drop the oldest entries and try once more.
    const trimmed = entries.slice(0, Math.max(1, Math.floor(entries.length / 2)));

    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(trimmed));
      return trimmed;
    } catch {
      return entries;
    }
  }
}

export function saveConversation(
  conversation: Omit<StoredConversation, "messages"> & { messages: ChatMessage[] },
): StoredConversation[] {
  try {
    const messages = conversation.messages.slice(
      -MAX_MESSAGES_PER_CONVERSATION,
    );

    const all = loadConversations();
    const previous = all.find((candidate) => candidate.id === conversation.id);
    const pinned = conversation.pinned ?? previous?.pinned;
    const customTitle = conversation.customTitle ?? previous?.customTitle;

    const entry: StoredConversation = {
      id: conversation.id,
      title: conversation.title.slice(0, 120),
      updatedAt: conversation.updatedAt,
      messages,
      ...(pinned ? { pinned: true } : {}),
      ...(customTitle ? { customTitle } : {}),
    };

    const existing = all.filter((candidate) => candidate.id !== entry.id);

    const next = [entry, ...existing]
      .sort((a, b) => b.updatedAt - a.updatedAt)
      .slice(0, MAX_CONVERSATIONS);

    return writeConversations(next);
  } catch {
    return [];
  }
}

/** Sets or clears (empty title) the user's custom title for a chat. */
export function renameConversation(
  id: string,
  title: string,
): StoredConversation[] {
  try {
    const trimmed = title.trim().slice(0, 120);

    const next = loadConversations().map((entry) =>
      entry.id === id
        ? {
            ...entry,
            ...(trimmed ? { customTitle: trimmed } : { customTitle: undefined }),
          }
        : entry,
    );

    return writeConversations(next);
  } catch {
    return [];
  }
}

export function setConversationPinned(
  id: string,
  pinned: boolean,
): StoredConversation[] {
  try {
    const next = loadConversations().map((entry) =>
      entry.id === id ? { ...entry, pinned } : entry,
    );

    return writeConversations(next);
  } catch {
    return [];
  }
}

export function deleteConversation(id: string): StoredConversation[] {
  try {
    const next = loadConversations().filter((entry) => entry.id !== id);
    return writeConversations(next);
  } catch {
    return [];
  }
}

export function clearConversations(): void {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore: storage may be unavailable (private mode, disabled).
  }
}
