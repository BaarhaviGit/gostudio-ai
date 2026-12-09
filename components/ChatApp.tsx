"use client";

import {
  DEFAULT_MODEL,
  MAX_IMAGE_BYTES,
  isAllowedImageMime,
  type AllowedTextToImageModel,
  type AnswerPayload,
  type Attachment,
  type ChatMessage,
  type SnapshotWire,
} from "@/lib/chat-types";
import {
  deleteConversation as removeStoredConversation,
  loadConversations,
  renameConversation,
  saveConversation,
  setConversationPinned,
  type StoredConversation,
} from "@/lib/history";
import {
  accessHeaders,
  clearStoredAccessCode,
  getStoredAccessCode,
  setStoredAccessCode,
} from "@/lib/access";
import {
  DAILY_GENERATION_LIMIT,
  getDailyLimit,
  recordGeneration,
  type DailyLimitState,
} from "@/lib/daily-limit";
import { buildGallery, type GalleryItem } from "@/lib/gallery";
import { findTool, toolPrompt, type StudioTool } from "@/lib/tools";
import {
  clampSidebarWidth,
  loadSidebarCollapsed,
  loadSidebarWidth,
  saveSidebarCollapsed,
  saveSidebarWidth,
  SIDEBAR_DEFAULT_WIDTH,
  SIDEBAR_MAX_WIDTH,
  SIDEBAR_MIN_WIDTH,
} from "@/lib/layout-prefs";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { AccessCodeModal } from "./AccessCodeModal";
import { ChatThread } from "./ChatThread";
import { ConversationSidebar } from "./ConversationSidebar";
import { GenerationsView } from "./GenerationsView";
import { ArrowDownIcon, MenuIcon } from "./icons";
import { PromptBox } from "./PromptBox";
import { SearchPalette } from "./SearchPalette";
import { WelcomeScreen } from "./WelcomeScreen";

function newId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return Math.random().toString(36).slice(2);
}

function revokePreviewUrl(url: string) {
  // Remote reference images (e.g. fal media URLs) are not object URLs.
  if (url.startsWith("blob:")) URL.revokeObjectURL(url);
}

async function readJsonError(response: Response): Promise<string> {
  try {
    const data = (await response.json()) as { error?: unknown };
    if (typeof data.error === "string" && data.error) return data.error;
  } catch {
    // Fall through to the generic message.
  }
  return "Something went wrong";
}

async function readNdjson(
  response: Response,
  onSnapshot: (snapshot: SnapshotWire) => void,
  onError: (message: string) => void,
): Promise<void> {
  const reader = response.body?.getReader();
  if (!reader) {
    onError("Something went wrong");
    return;
  }

  const decoder = new TextDecoder();
  let buffer = "";

  const handleLine = (line: string) => {
    const trimmed = line.trim();
    if (!trimmed) return;

    let parsed: unknown;
    try {
      parsed = JSON.parse(trimmed);
    } catch {
      return;
    }

    if (typeof parsed !== "object" || parsed === null) return;

    if (typeof (parsed as { error?: unknown }).error === "string") {
      onError((parsed as { error: string }).error);
      return;
    }

    onSnapshot(parsed as SnapshotWire);
  };

  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });

    let index = buffer.indexOf("\n");
    while (index !== -1) {
      handleLine(buffer.slice(0, index));
      buffer = buffer.slice(index + 1);
      index = buffer.indexOf("\n");
    }
  }

  buffer += decoder.decode();
  if (buffer.trim()) handleLine(buffer);
}

type RetryAction =
  | {
      kind: "chat";
      messageId: string;
      input: string;
      imageUrl: string | null;
      model: AllowedTextToImageModel;
    }
  | {
      kind: "answer";
      messageId: string;
      responseId: string;
      inputRequestId: string;
      answer: AnswerPayload;
      idempotencyKey: string;
    };

function createMessage(
  role: ChatMessage["role"],
  text: string,
  overrides: Partial<ChatMessage> = {},
): ChatMessage {
  return {
    id: newId(),
    role,
    text,
    imageUrl: null,
    artifacts: [],
    activities: [],
    status: null,
    phase: null,
    error: null,
    retryable: false,
    pending: [],
    responseId: null,
    submitting: false,
    receivedSnapshot: false,
    ...overrides,
  };
}

export function ChatApp({
  initialTool = null,
}: {
  initialTool?: string | null;
}) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [running, setRunning] = useState(false);
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [conversations, setConversations] = useState<StoredConversation[]>([]);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [sidebarState, setSidebarState] = useState({
    width: SIDEBAR_DEFAULT_WIDTH,
    collapsed: false,
  });
  const [resizing, setResizing] = useState(false);
  const [model, setModel] = useState<AllowedTextToImageModel>(DEFAULT_MODEL);
  const [attachment, setAttachment] = useState<Attachment | null>(null);
  const [attachmentError, setAttachmentError] = useState<string | null>(null);
  const [promptValue, setPromptValue] = useState("");
  const [inputHint, setInputHint] = useState<string | null>(null);
  const [placeholder, setPlaceholder] = useState<string | null>(null);
  const [scrollTarget, setScrollTarget] = useState<string | null>(null);
  const [view, setView] = useState<"chat" | "generations">("chat");
  const [searchOpen, setSearchOpen] = useState(false);
  const [showScrollDown, setShowScrollDown] = useState(false);
  const [accessOpen, setAccessOpen] = useState(false);
  const [accessError, setAccessError] = useState<string | null>(null);
  const [dailyLimit, setDailyLimit] = useState<DailyLimitState>({
    used: 0,
    remaining: DAILY_GENERATION_LIMIT,
    limit: DAILY_GENERATION_LIMIT,
    reached: false,
  });

  const runningRef = useRef(false);
  const conversationRef = useRef<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const retryRef = useRef<RetryAction | null>(null);
  const attachmentRef = useRef<Attachment | null>(null);
  const persistSuppressedRef = useRef(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const attachButtonRef = useRef<HTMLButtonElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const stickToBottomRef = useRef(true);
  const lastScrollTargetRef = useRef<string | null>(null);
  const sidebarWidthRef = useRef(SIDEBAR_DEFAULT_WIDTH);
  const resizeStartRef = useRef<{
    startX: number;
    startWidth: number;
    pointerId: number;
  } | null>(null);

  const { width: sidebarWidth, collapsed: sidebarCollapsed } = sidebarState;

  const gallery = useMemo(() => buildGallery(conversations), [conversations]);

  const resetThreadRef = useRef<() => void>(() => {});

  useEffect(() => {
    // Keep the keyboard-shortcut handler pointing at the latest action.
    resetThreadRef.current = resetThread;
  });

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      const mod = event.metaKey || event.ctrlKey;
      if (!mod) return;

      const key = event.key.toLowerCase();

      if (key === "k") {
        event.preventDefault();
        setSearchOpen((open) => !open);
        return;
      }

      if (key === "b") {
        event.preventDefault();
        setSidebarState((previous) => {
          const collapsed = !previous.collapsed;
          saveSidebarCollapsed(collapsed);
          return { ...previous, collapsed };
        });
        return;
      }

      if (key === "o" && event.shiftKey) {
        event.preventDefault();
        setSearchOpen(false);
        resetThreadRef.current();
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    // localStorage only exists in the browser, so history is read after mount;
    // reading it during render would cause a hydration mismatch.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setConversations(loadConversations());
    setDailyLimit(getDailyLimit());
  }, []);

  useEffect(() => {
    const width = loadSidebarWidth();
    sidebarWidthRef.current = width;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSidebarState({ width, collapsed: loadSidebarCollapsed() });
  }, []);

  useEffect(() => {
    if (!drawerOpen) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setDrawerOpen(false);
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [drawerOpen]);

  useEffect(() => {
    // Pre-fill from /chat?tool=<id> once. Never auto-sends.
    const tool = findTool(initialTool);
    if (!tool) return;

    // eslint-disable-next-line react-hooks/set-state-in-effect
    setPromptValue(toolPrompt(tool));

    if (tool.needsImage) {
      setInputHint("Attach the image you want to edit");
      window.requestAnimationFrame(() => attachButtonRef.current?.focus());
    } else {
      window.requestAnimationFrame(() => textareaRef.current?.focus());
    }
  }, [initialTool]);

  useEffect(() => {
    let cancelled = false;

    async function checkAccess() {
      const stored = getStoredAccessCode();

      try {
        const response = await fetch("/api/access", {
          headers: accessHeaders(stored),
          cache: "no-store",
        });

        if (cancelled) return;

        if (response.status === 401) {
          clearStoredAccessCode();
          setAccessError("That access code is not correct. Enter it again.");
          setAccessOpen(true);
          return;
        }

        if (!response.ok) return;

        const data = (await response.json()) as { required?: unknown };

        if (data.required === true && !stored) {
          setAccessError(null);
          setAccessOpen(true);
        }
      } catch {
        // Offline or a transient error: leave the app usable and let the
        // actual requests surface their own messages.
      }
    }

    void checkAccess();

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    attachmentRef.current = attachment;
  }, [attachment]);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
      if (attachmentRef.current) {
        revokePreviewUrl(attachmentRef.current.previewUrl);
      }
    };
  }, []);

  // Persist the current thread once it has settled.
  useEffect(() => {
    if (running) return;
    if (!conversationId) return;
    if (persistSuppressedRef.current) {
      persistSuppressedRef.current = false;
      return;
    }

    const firstUser = messages.find((message) => message.role === "user");
    if (!firstUser) return;
    if (!messages.some((message) => message.role === "assistant")) return;

    const title =
      firstUser.text.replace(/\s+/g, " ").trim().slice(0, 80) || "Untitled";

    const next = saveConversation({
      id: conversationId,
      title,
      messages,
      updatedAt: Date.now(),
    });

    if (next.length > 0) {
      // Refresh the sidebar from the store we just wrote to.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setConversations(next);
    }
  }, [running, conversationId, messages]);

  // Follow the latest message only while the reader is at the bottom; scrolling
  // up in the thread opts out of auto-scroll until they return to the bottom.
  useEffect(() => {
    if (!stickToBottomRef.current) return;
    const scroller = scrollRef.current;
    if (scroller) scroller.scrollTop = scroller.scrollHeight;
  }, [messages, running]);

  useEffect(() => {
    const scroller = scrollRef.current;
    if (scroller) {
      stickToBottomRef.current = true;
      scroller.scrollTop = scroller.scrollHeight;
    }
  }, [activeId, conversationId]);

  useEffect(() => {
    if (!scrollTarget || lastScrollTargetRef.current === scrollTarget) return;
    lastScrollTargetRef.current = scrollTarget;
    const scroller = scrollRef.current;
    const target = document.getElementById(`message-${scrollTarget}`);
    if (scroller && target) {
      stickToBottomRef.current = false;
      target.scrollIntoView({ block: "center", behavior: "smooth" });
    }
  }, [scrollTarget, messages]);

  function patchMessage(id: string, patch: Partial<ChatMessage>) {
    setMessages((prev) =>
      prev.map((message) =>
        message.id === id ? { ...message, ...patch } : message,
      ),
    );
  }

  function setRunningState(value: boolean) {
    runningRef.current = value;
    setRunning(value);
  }

  function failMessage(id: string, message: string) {
    patchMessage(id, {
      error: message,
      retryable: true,
      submitting: false,
      status: "failed",
    });
  }

  function handleUnauthorized(message: string) {
    clearStoredAccessCode();
    setAccessError(message || "Enter the access code to continue.");
    setAccessOpen(true);
  }

  async function submitAccessCode(code: string): Promise<string | null> {
    try {
      const response = await fetch("/api/access", {
        method: "GET",
        headers: accessHeaders(code),
        cache: "no-store",
      });

      if (response.status === 401) {
        return "That access code is not correct.";
      }

      if (!response.ok) {
        return "Could not check the code. Try again.";
      }

      const data = (await response.json()) as { required?: unknown };

      if (data.required === false) {
        clearStoredAccessCode();
      } else {
        setStoredAccessCode(code);
      }

      setAccessError(null);
      setAccessOpen(false);
      return null;
    } catch {
      return "Could not check the code. Check your connection and try again.";
    }
  }

  function applySnapshot(id: string, snapshot: SnapshotWire) {
    if (snapshot.conversationId) {
      conversationRef.current = snapshot.conversationId;
      setConversationId(snapshot.conversationId);
      setActiveId(snapshot.conversationId);
    }

    // Snapshots are complete states: replace, never append.
    patchMessage(id, {
      text: snapshot.text,
      artifacts: snapshot.artifacts,
      activities: snapshot.activities,
      status: snapshot.status,
      phase: snapshot.phase,
      pending: snapshot.pendingInputs,
      responseId: snapshot.responseId,
      receivedSnapshot: true,
      error: snapshot.error ? "Something went wrong" : null,
      retryable: Boolean(snapshot.error),
      submitting: false,
    });
  }

  async function runChat(
    messageId: string,
    input: string,
    imageUrl: string | null,
    requestedModel: AllowedTextToImageModel,
  ) {
    setRunningState(true);
    const controller = new AbortController();
    abortRef.current = controller;

    patchMessage(messageId, {
      activities: [],
      status: "starting",
      phase: null,
      error: null,
      retryable: false,
      text: "",
      artifacts: [],
      receivedSnapshot: false,
    });

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json", ...accessHeaders() },
        body: JSON.stringify({
          input,
          conversationId: conversationRef.current ?? undefined,
          model: requestedModel,
          imageUrl: imageUrl ?? undefined,
        }),
        signal: controller.signal,
      });

      if (!response.ok) {
        const message = await readJsonError(response);
        if (response.status === 401) handleUnauthorized(message);
        failMessage(messageId, message);
        return;
      }

      await readNdjson(
        response,
        (snapshot) => applySnapshot(messageId, snapshot),
        (message) => failMessage(messageId, message),
      );
    } catch {
      if (!controller.signal.aborted) {
        failMessage(
          messageId,
          "Connection dropped. Check your network and try again.",
        );
      }
    } finally {
      if (abortRef.current === controller) {
        abortRef.current = null;
        setRunningState(false);
      }
    }
  }

  async function runAnswer(
    messageId: string,
    responseId: string,
    inputRequestId: string,
    answer: AnswerPayload,
    idempotencyKey: string,
  ) {
    setRunningState(true);
    const controller = new AbortController();
    abortRef.current = controller;

    patchMessage(messageId, {
      activities: [],
      status: "starting",
      phase: null,
      error: null,
      retryable: false,
      submitting: true,
    });

    try {
      const response = await fetch("/api/answer", {
        method: "POST",
        headers: { "Content-Type": "application/json", ...accessHeaders() },
        body: JSON.stringify({
          responseId,
          inputRequestId,
          answer,
          idempotencyKey,
        }),
        signal: controller.signal,
      });

      if (!response.ok) {
        const message = await readJsonError(response);
        if (response.status === 401) handleUnauthorized(message);
        failMessage(messageId, message);
        return;
      }

      await readNdjson(
        response,
        (snapshot) => applySnapshot(messageId, snapshot),
        (message) => failMessage(messageId, message),
      );
    } catch {
      if (!controller.signal.aborted) {
        failMessage(
          messageId,
          "Connection dropped. Check your network and try again.",
        );
      }
    } finally {
      if (abortRef.current === controller) {
        abortRef.current = null;
        setRunningState(false);
      }
    }
  }

  function clearAttachment() {
    setAttachment((previous) => {
      if (previous) revokePreviewUrl(previous.previewUrl);
      return null;
    });
    setAttachmentError(null);
  }

  async function selectFile(file: File) {
    setAttachmentError(null);

    if (!isAllowedImageMime(file.type)) {
      setAttachmentError("Use a JPG, PNG or WebP image.");
      return;
    }

    if (file.size > MAX_IMAGE_BYTES) {
      setAttachmentError("Image must be 8 MB or smaller.");
      return;
    }

    setInputHint(null);
    setPlaceholder(null);

    const previewUrl = URL.createObjectURL(file);

    setAttachment((previous) => {
      if (previous) revokePreviewUrl(previous.previewUrl);
      return {
        name: file.name || "image",
        previewUrl,
        remoteUrl: null,
        uploading: true,
      };
    });

    const form = new FormData();
    form.append("file", file);

    try {
      const response = await fetch("/api/upload", {
        method: "POST",
        headers: accessHeaders(),
        body: form,
      });

      if (!response.ok) {
        const message = await readJsonError(response);
        if (response.status === 401) handleUnauthorized(message);
        throw new Error(message);
      }

      const data = (await response.json()) as { url?: unknown };
      if (typeof data.url !== "string" || !data.url) {
        throw new Error("Upload failed. Try again.");
      }

      const uploadedUrl = data.url;
      setAttachment((previous) =>
        previous && previous.previewUrl === previewUrl
          ? { ...previous, remoteUrl: uploadedUrl, uploading: false }
          : previous,
      );
    } catch (error) {
      setAttachment((previous) => {
        if (previous) revokePreviewUrl(previous.previewUrl);
        return null;
      });
      setAttachmentError(
        error instanceof Error && error.message
          ? error.message
          : "Upload failed. Try again.",
      );
    }
  }

  function send(input: string) {
    const trimmed = input.trim();
    if (!trimmed || runningRef.current || dailyLimit.reached) return;

    setScrollTarget(null);
    stickToBottomRef.current = true;
    setDailyLimit(recordGeneration());

    const imageUrl = attachment?.remoteUrl ?? null;
    const userMessage = createMessage("user", trimmed, { imageUrl });
    const assistantMessage = createMessage("assistant", "");

    setMessages((prev) => [...prev, userMessage, assistantMessage]);
    retryRef.current = {
      kind: "chat",
      messageId: assistantMessage.id,
      input: trimmed,
      imageUrl,
      model,
    };

    setPromptValue("");
    setInputHint(null);
    setPlaceholder(null);
    clearAttachment();
    void runChat(assistantMessage.id, trimmed, imageUrl, model);
  }

  function focusPromptAtPlaceholder(text: string) {
    const match = /\[([^\]]+)\]/.exec(text);
    const start = match ? match.index + 1 : text.length;
    const end = match ? start + match[1].length : text.length;

    window.requestAnimationFrame(() => {
      const element = textareaRef.current;
      if (!element) return;
      element.focus();
      element.setSelectionRange(start, end);
    });
  }

  function pickStarter(tool: StudioTool) {
    if (runningRef.current) return;

    const text = toolPrompt(tool);

    setPromptValue(text);
    setPlaceholder(null);

    if (tool.needsImage) {
      setInputHint("Attach the image you want to edit");
      window.requestAnimationFrame(() => attachButtonRef.current?.focus());
      return;
    }

    setInputHint(null);
    focusPromptAtPlaceholder(text);
  }

  function editArtifact(url: string) {
    if (!url.startsWith("https://")) {
      setAttachmentError("That image can't be used as an edit reference.");
      return;
    }

    // fal media URLs are already public and hosted, so reuse them directly
    // instead of uploading the same image back to storage.
    setAttachment((previous) => {
      if (previous) revokePreviewUrl(previous.previewUrl);
      return {
        name: "Image to edit",
        previewUrl: url,
        remoteUrl: url,
        uploading: false,
      };
    });
    setAttachmentError(null);
    setInputHint(null);
    setPlaceholder("Describe what to change...");
    setDrawerOpen(false);

    window.requestAnimationFrame(() => {
      const element = textareaRef.current;
      if (!element) return;
      element.focus();
      element.setSelectionRange(element.value.length, element.value.length);
    });
  }

  function retry(messageId: string) {
    const action = retryRef.current;
    if (!action || runningRef.current || dailyLimit.reached) return;
    if (action.messageId !== messageId) return;

    // Only re-send when the previous attempt got nothing back. A started run
    // may still be executing server-side, and re-sending spends credit again.
    const message = messages.find((entry) => entry.id === messageId);
    if (!message || message.receivedSnapshot) return;

    setDailyLimit(recordGeneration());

    if (action.kind === "chat") {
      patchMessage(action.messageId, { error: null, retryable: false });
      void runChat(
        action.messageId,
        action.input,
        action.imageUrl,
        action.model,
      );
      return;
    }

    patchMessage(action.messageId, { error: null, retryable: false });
    void runAnswer(
      action.messageId,
      action.responseId,
      action.inputRequestId,
      action.answer,
      action.idempotencyKey,
    );
  }

  function answerPending(
    messageId: string,
    responseId: string,
    pendingId: string,
    answer: AnswerPayload,
  ) {
    if (runningRef.current) return;

    const idempotencyKey = newId();
    retryRef.current = {
      kind: "answer",
      messageId,
      responseId,
      inputRequestId: pendingId,
      answer,
      idempotencyKey,
    };

    patchMessage(messageId, { pending: [], error: null, retryable: false });
    void runAnswer(messageId, responseId, pendingId, answer, idempotencyKey);
  }

  function resetThread() {
    abortRef.current?.abort();
    abortRef.current = null;
    retryRef.current = null;
    conversationRef.current = null;
    persistSuppressedRef.current = false;
    setConversationId(null);
    setActiveId(null);
    setRunningState(false);
    setMessages([]);
    setPromptValue("");
    setInputHint(null);
    setPlaceholder(null);
    setScrollTarget(null);
    setView("chat");
    setSearchOpen(false);
    setShowScrollDown(false);
    clearAttachment();
    setDrawerOpen(false);
  }

  function openConversation(
    conversation: StoredConversation,
    focusMessageId?: string,
  ) {
    abortRef.current?.abort();
    abortRef.current = null;
    retryRef.current = null;
    conversationRef.current = conversation.id;
    persistSuppressedRef.current = true;
    lastScrollTargetRef.current = null;

    setConversationId(conversation.id);
    setActiveId(conversation.id);
    setRunningState(false);
    setMessages(
      conversation.messages.map((message) => ({
        ...message,
        activities: [],
        submitting: false,
      })),
    );
    setPromptValue("");
    setInputHint(null);
    setPlaceholder(null);
    setScrollTarget(focusMessageId ?? null);
    setView("chat");
    setSearchOpen(false);
    setShowScrollDown(false);
    clearAttachment();
    setDrawerOpen(false);
  }

  function openGalleryItem(item: GalleryItem) {
    const conversation =
      conversations.find((entry) => entry.id === item.conversationId) ??
      loadConversations().find((entry) => entry.id === item.conversationId);

    if (!conversation) {
      setConversations(loadConversations());
      return;
    }

    openConversation(conversation, item.messageId);
  }

  function deleteConversation(id: string) {
    const next = removeStoredConversation(id);
    setConversations(next);

    if (id === activeId) {
      resetThread();
    }
  }

  function toggleSidebar() {
    setSidebarState((previous) => {
      const collapsed = !previous.collapsed;
      saveSidebarCollapsed(collapsed);
      return { ...previous, collapsed };
    });
  }

  function handleThreadScroll() {
    const element = scrollRef.current;
    if (!element) return;
    const atBottom =
      element.scrollHeight - element.scrollTop - element.clientHeight < 48;
    stickToBottomRef.current = atBottom;
    setShowScrollDown(!atBottom);
  }

  function scrollToBottom() {
    const element = scrollRef.current;
    if (!element) return;
    stickToBottomRef.current = true;
    setShowScrollDown(false);
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    element.scrollTo({
      top: element.scrollHeight,
      behavior: reduced ? "auto" : "smooth",
    });
  }

  function renameChat(id: string, title: string) {
    const next = renameConversation(id, title);
    setConversations(next.length > 0 ? next : loadConversations());
  }

  function pinChat(id: string, pinned: boolean) {
    const next = setConversationPinned(id, pinned);
    setConversations(next.length > 0 ? next : loadConversations());
  }

  function applySidebarWidth(width: number) {
    sidebarWidthRef.current = width;
    setSidebarState((previous) => ({ ...previous, width }));
  }

  function startResize(event: ReactPointerEvent<HTMLDivElement>) {
    if (event.button !== 0) return;
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    resizeStartRef.current = {
      startX: event.clientX,
      startWidth: sidebarWidthRef.current,
      pointerId: event.pointerId,
    };
    setResizing(true);
    document.body.style.cursor = "col-resize";
    document.body.style.userSelect = "none";
  }

  function moveResize(event: ReactPointerEvent<HTMLDivElement>) {
    const start = resizeStartRef.current;
    if (!start) return;
    applySidebarWidth(
      clampSidebarWidth(start.startWidth + event.clientX - start.startX),
    );
  }

  function endResize(event: ReactPointerEvent<HTMLDivElement>) {
    if (!resizeStartRef.current) return;
    resizeStartRef.current = null;
    setResizing(false);
    document.body.style.cursor = "";
    document.body.style.userSelect = "";
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    saveSidebarWidth(sidebarWidthRef.current);
  }

  function resetSidebarWidth() {
    applySidebarWidth(SIDEBAR_DEFAULT_WIDTH);
    saveSidebarWidth(SIDEBAR_DEFAULT_WIDTH);
  }

  function resizeKeyDown(event: ReactKeyboardEvent<HTMLDivElement>) {
    const step = 16;
    let next: number | null = null;

    if (event.key === "ArrowLeft") next = sidebarWidthRef.current - step;
    else if (event.key === "ArrowRight") next = sidebarWidthRef.current + step;
    else if (event.key === "Home") next = SIDEBAR_MIN_WIDTH;
    else if (event.key === "End") next = SIDEBAR_MAX_WIDTH;

    if (next === null) return;
    event.preventDefault();
    const width = clampSidebarWidth(next);
    applySidebarWidth(width);
    saveSidebarWidth(width);
  }

  const desktopSidebar = (
    <ConversationSidebar
      conversations={conversations}
      activeId={activeId}
      view={view}
      collapsed={sidebarCollapsed}
      onToggle={toggleSidebar}
      onOpen={openConversation}
      onNew={resetThread}
      onSearch={() => setSearchOpen(true)}
      onShowGenerations={() => {
        setView("generations");
        setDrawerOpen(false);
      }}
      onRename={renameChat}
      onPin={pinChat}
      onDelete={deleteConversation}
    />
  );

  return (
    <div className="flex h-dvh overflow-hidden">
      <aside
        aria-label="Chats and generations"
        className={`relative hidden shrink-0 border-r border-line bg-surface md:flex md:flex-col ${
          resizing ? "" : "transition-[width] duration-200 ease-out"
        }`}
        style={{ width: sidebarCollapsed ? 64 : sidebarWidth }}
      >
        {desktopSidebar}

        {sidebarCollapsed ? null : (
          <div
            role="separator"
            aria-orientation="vertical"
            aria-label="Resize sidebar"
            aria-valuemin={SIDEBAR_MIN_WIDTH}
            aria-valuemax={SIDEBAR_MAX_WIDTH}
            aria-valuenow={sidebarWidth}
            tabIndex={0}
            onPointerDown={startResize}
            onPointerMove={moveResize}
            onPointerUp={endResize}
            onPointerCancel={endResize}
            onDoubleClick={resetSidebarWidth}
            onKeyDown={resizeKeyDown}
            title="Drag to resize · double-click to reset"
            className="group absolute inset-y-0 -right-1 z-20 w-2 cursor-col-resize touch-none"
          >
            <span className="absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-zinc-400 transition group-hover:w-0.5 group-hover:bg-[var(--accent)] group-focus-visible:w-0.5 group-focus-visible:bg-[var(--accent)] dark:bg-zinc-500" />
          </div>
        )}
      </aside>

      {drawerOpen ? (
        <div className="fixed inset-0 z-40 md:hidden">
          <button
            type="button"
            aria-label="Close sidebar"
            onClick={() => setDrawerOpen(false)}
            className="absolute inset-0 bg-black/50"
          />
          <aside
            role="dialog"
            aria-modal="true"
            aria-label="Chats and generations"
            className="absolute inset-y-0 left-0 flex w-[min(20rem,85vw)] flex-col border-r border-line bg-background shadow-2xl"
          >
            <ConversationSidebar
              conversations={conversations}
              activeId={activeId}
              view={view}
              collapsed={false}
              mobile
              onToggle={() => setDrawerOpen(false)}
              onOpen={openConversation}
              onNew={resetThread}
              onSearch={() => setSearchOpen(true)}
              onShowGenerations={() => {
                setView("generations");
                setDrawerOpen(false);
              }}
              onRename={renameChat}
              onPin={pinChat}
              onDelete={deleteConversation}
            />
          </aside>
        </div>
      ) : null}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="shrink-0 md:hidden">
          <div className="flex items-center gap-1 px-3 py-2">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open sidebar"
              className="flex h-9 w-9 items-center justify-center rounded-lg text-secondary-foreground transition hover:bg-surface-strong hover:text-foreground"
            >
              <MenuIcon />
            </button>
          </div>
        </header>

        {view === "generations" ? (
          <GenerationsView
            items={gallery}
            onOpen={openGalleryItem}
            onEdit={editArtifact}
            onBack={() => setView("chat")}
          />
        ) : (
          <div className="flex min-h-0 flex-1 flex-col">
            {messages.length === 0 ? (
              <div className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden">
                <div className="mx-auto flex min-h-full w-full max-w-3xl flex-col justify-center px-3 py-6 sm:px-6">
                  <WelcomeScreen onPick={pickStarter} />
                </div>
              </div>
            ) : (
              <div
                ref={scrollRef}
                onScroll={handleThreadScroll}
                className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden overscroll-contain"
              >
                <div className="mx-auto w-full max-w-3xl px-3 sm:px-6">
                  <ChatThread
                    messages={messages}
                    running={running}
                    retryDisabled={dailyLimit.reached}
                    onRetry={retry}
                    onEdit={editArtifact}
                    onAnswer={answerPending}
                  />
                </div>
              </div>
            )}

            <div className="shrink-0">
              <div className="relative mx-auto w-full max-w-3xl px-3 pb-3 pt-2 sm:px-6">
                {showScrollDown ? (
                  <button
                    type="button"
                    onClick={scrollToBottom}
                    aria-label="Scroll to bottom"
                    title="Scroll to bottom"
                    className="absolute bottom-full left-1/2 z-10 mb-2 flex h-8 w-8 -translate-x-1/2 items-center justify-center rounded-full border border-line bg-background text-secondary-foreground shadow-card transition hover:bg-surface-strong hover:text-foreground"
                  >
                    <ArrowDownIcon className="h-4 w-4" />
                  </button>
                ) : null}

                <PromptBox
                  value={promptValue}
                  onValueChange={setPromptValue}
                  onSend={send}
                  disabled={running}
                  model={model}
                  onModelChange={setModel}
                  attachment={attachment}
                  attachmentError={attachmentError}
                  hint={inputHint}
                  placeholder={placeholder}
                  dailyLimit={dailyLimit}
                  onSelectFile={selectFile}
                  onRemoveAttachment={clearAttachment}
                  textareaRef={textareaRef}
                  attachButtonRef={attachButtonRef}
                />
              </div>
            </div>
          </div>
        )}
      </div>

      {searchOpen ? (
        <SearchPalette
          conversations={conversations}
          onClose={() => setSearchOpen(false)}
          onOpen={(conversation, messageId) =>
            openConversation(conversation, messageId ?? undefined)
          }
        />
      ) : null}

      {accessOpen ? (
        <AccessCodeModal
          initialError={accessError}
          onSubmit={submitAccessCode}
        />
      ) : null}
    </div>
  );
}
