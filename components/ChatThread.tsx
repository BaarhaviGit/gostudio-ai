"use client";

import type { AnswerPayload, ChatMessage } from "@/lib/chat-types";
import { ArtifactCard } from "./ArtifactCard";
import { PendingInputCard } from "./PendingInputCard";
import { ProgressCard } from "./ProgressCard";

type Props = {
  messages: ChatMessage[];
  running: boolean;
  retryDisabled: boolean;
  onRetry: (messageId: string) => void;
  onEdit: (url: string) => void;
  onAnswer: (
    messageId: string,
    responseId: string,
    pendingId: string,
    answer: AnswerPayload,
  ) => void;
};

export function ChatThread({
  messages,
  running,
  retryDisabled,
  onRetry,
  onEdit,
  onAnswer,
}: Props) {
  return (
    <div className="flex flex-1 flex-col gap-4 py-4">
      {messages.map((message, index) => {
        const isLast = index === messages.length - 1;

        if (message.role === "user") {
          return (
            <div
              key={message.id}
              id={`message-${message.id}`}
              className="flex scroll-mt-20 flex-col items-end gap-2"
            >
              {message.imageUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={message.imageUrl}
                  alt="Attached image"
                  className="max-h-40 rounded-xl border border-line object-contain"
                />
              ) : null}
              <div className="max-w-[85%] whitespace-pre-wrap rounded-2xl rounded-br-md bg-[var(--accent-soft)] px-4 py-2.5 text-sm text-foreground">
                {message.text}
              </div>
            </div>
          );
        }

        const waiting =
          isLast &&
          running &&
          !message.text &&
          message.activities.length === 0 &&
          !message.error;

        return (
          <div
            key={message.id}
            id={`message-${message.id}`}
            className="flex scroll-mt-20 flex-col gap-2"
          >
            <ProgressCard
              activities={message.activities}
              running={isLast && running}
            />

            {waiting ? (
              <div className="flex items-center gap-1.5 text-sm text-muted">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-accent" />
                Working…
              </div>
            ) : null}

            {message.text ? (
              <p className="whitespace-pre-wrap text-sm leading-relaxed text-foreground/90">
                {message.text}
              </p>
            ) : null}

            {message.artifacts.length > 0 ? (
              <div className="grid gap-3 sm:grid-cols-2">
                {message.artifacts.map((artifact) => (
                  <ArtifactCard
                    key={artifact.id}
                    artifact={artifact}
                    onEdit={onEdit}
                  />
                ))}
              </div>
            ) : null}

            {message.pending.length > 0 && message.responseId ? (
              <div className="flex flex-col gap-2">
                {message.pending.map((pending) => (
                  <PendingInputCard
                    key={pending.id}
                    input={pending}
                    disabled={running || message.submitting}
                    onSubmit={(answer) =>
                      onAnswer(
                        message.id,
                        message.responseId as string,
                        pending.id,
                        answer,
                      )
                    }
                  />
                ))}
              </div>
            ) : null}

            {message.error ? (
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300">
                <span>{message.error}</span>
                {message.retryable && !message.receivedSnapshot ? (
                  <button
                    type="button"
                    onClick={() => onRetry(message.id)}
                    disabled={running || retryDisabled}
                    title={
                      retryDisabled
                        ? "You've reached today's generation limit."
                        : undefined
                    }
                    className="rounded-full border border-red-300 px-3 py-1 text-xs font-medium transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-40 dark:border-red-400/40 dark:hover:bg-red-500/20"
                  >
                    Retry
                  </button>
                ) : null}
                {message.retryable ? (
                  <span className="w-full text-[11px] opacity-80">
                    {message.receivedSnapshot
                      ? "This run already started, so Retry is disabled to avoid spending credit again."
                      : "Retrying may use credit again."}
                  </span>
                ) : null}
              </div>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}
