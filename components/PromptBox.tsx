"use client";

import {
  IMAGE_ACCEPT,
  MODEL_OPTIONS,
  type AllowedTextToImageModel,
  type Attachment,
} from "@/lib/chat-types";
import type { DailyLimitState } from "@/lib/daily-limit";
import { useRef, useState, type RefObject } from "react";

type Props = {
  value: string;
  onValueChange: (value: string) => void;
  onSend: (value: string) => void;
  disabled: boolean;
  model: AllowedTextToImageModel;
  onModelChange: (model: AllowedTextToImageModel) => void;
  attachment: Attachment | null;
  attachmentError: string | null;
  hint: string | null;
  placeholder: string | null;
  dailyLimit: DailyLimitState;
  onSelectFile: (file: File) => void;
  onRemoveAttachment: () => void;
  textareaRef: RefObject<HTMLTextAreaElement | null>;
  attachButtonRef: RefObject<HTMLButtonElement | null>;
};

export function PromptBox({
  value,
  onValueChange,
  onSend,
  disabled,
  model,
  onModelChange,
  attachment,
  attachmentError,
  hint,
  placeholder,
  dailyLimit,
  onSelectFile,
  onRemoveAttachment,
  textareaRef,
  attachButtonRef,
}: Props) {
  const [dragging, setDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const uploading = attachment?.uploading ?? false;
  const busy = disabled || uploading;

  function submit() {
    const trimmed = value.trim();
    if (!trimmed || busy || dailyLimit.reached) return;
    onSend(trimmed);
  }

  function pickFile(file: File | null | undefined) {
    if (!file) return;
    onSelectFile(file);
  }

  return (
    <div className="w-full">
      {hint ? (
        <p className="mb-2 rounded-xl bg-[var(--accent-soft)] px-3 py-2 text-xs font-medium text-accent">
          {hint}
        </p>
      ) : null}

      {attachment || attachmentError ? (
        <div className="mb-2 flex items-center gap-3 rounded-xl border border-line bg-surface p-2">
          {attachment ? (
            <>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={attachment.previewUrl}
                alt={attachment.name}
                className="h-14 w-14 shrink-0 rounded-lg border border-line object-cover"
              />
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-medium text-foreground">
                  {attachment.name}
                </p>
                <p className="text-[11px] text-muted">
                  {attachment.uploading
                    ? "Uploading…"
                    : attachment.remoteUrl
                      ? "Ready to edit"
                      : "Upload failed"}
                </p>
              </div>
              <button
                type="button"
                onClick={onRemoveAttachment}
                disabled={disabled}
                className="shrink-0 rounded-full border border-line px-2.5 py-1 text-xs font-medium text-secondary-foreground transition hover:bg-surface-strong disabled:opacity-40"
              >
                Remove
              </button>
            </>
          ) : null}

          {attachmentError ? (
            <p className="min-w-0 flex-1 text-xs text-red-600 dark:text-red-400">
              {attachmentError}
            </p>
          ) : null}
        </div>
      ) : null}

      <div
        onDragOver={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          setDragging(false);
          pickFile(event.dataTransfer.files?.[0]);
        }}
        className={
          dragging
            ? "flex flex-col gap-2 rounded-2xl border-2 border-dashed border-[var(--accent)] bg-[var(--accent-soft)] p-2 shadow-card"
            : "flex flex-col gap-2 rounded-2xl border border-line bg-background p-2 shadow-card transition focus-within:border-[var(--accent)]"
        }
      >
        <textarea
          ref={textareaRef}
          value={value}
          onChange={(event) => onValueChange(event.target.value)}
          onKeyDown={(event) => {
            if (
              event.key === "Enter" &&
              !event.shiftKey &&
              !event.nativeEvent.isComposing
            ) {
              event.preventDefault();
              submit();
            }
          }}
          onPaste={(event) => {
            const pastedFile = event.clipboardData.files?.[0];
            if (pastedFile) {
              event.preventDefault();
              pickFile(pastedFile);
            }
          }}
          disabled={busy}
          rows={2}
          maxLength={2000}
          placeholder={
            disabled
              ? "Waiting for the agent…"
              : (placeholder ??
                "Describe an image… (Enter to send, Shift+Enter for a new line)")
          }
          className="max-h-40 min-h-11 w-full resize-none bg-transparent px-2 py-1.5 text-sm text-foreground outline-none placeholder:text-muted disabled:opacity-60"
        />

        <div className="flex items-center gap-2 px-1">
          <input
            ref={fileInputRef}
            type="file"
            accept={IMAGE_ACCEPT}
            className="hidden"
            onChange={(event) => {
              pickFile(event.target.files?.[0]);
              event.target.value = "";
            }}
          />
          <button
            ref={attachButtonRef}
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={busy}
            title="Attach an image (JPG, PNG, WebP · max 8 MB)"
            aria-label="Attach an image"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-line text-secondary-foreground transition hover:bg-surface-strong disabled:opacity-40"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              className="h-4 w-4"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M18.4 12.6 11.9 19a4.5 4.5 0 0 1-6.4-6.4l7.1-7.1a3 3 0 0 1 4.3 4.3l-7.1 7.1a1.5 1.5 0 0 1-2.2-2.2l6.4-6.4"
              />
            </svg>
          </button>

          <label className="min-w-0 flex-1">
            <span className="sr-only">Model</span>
            <select
              value={model}
              onChange={(event) =>
                onModelChange(event.target.value as AllowedTextToImageModel)
              }
              disabled={busy}
              className="h-8 w-full max-w-[19rem] truncate rounded-lg border border-line bg-transparent px-2 text-xs text-secondary-foreground outline-none transition disabled:opacity-40 dark:bg-surface"
            >
              {MODEL_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>

          <button
            type="button"
            onClick={submit}
            disabled={busy || dailyLimit.reached || value.trim().length === 0}
            className="shrink-0 rounded-lg bg-gradient-to-r from-[#9333ea] to-[#4f46e5] px-3.5 py-2 font-poppins text-sm font-medium text-white transition-all duration-200 hover:from-[#7e22ce] hover:to-[#4338ca] hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:shadow-none"
          >
            Send
          </button>
        </div>
      </div>

      <p className="mt-1.5 text-center text-[11px] leading-relaxed text-muted">
        {value.length > 1800 ? `${value.length}/2000 characters · ` : ""}
        Paste an image URL or use Edit this · Each generation uses limited
        credit.
      </p>
      <p
        className={
          dailyLimit.reached
            ? "text-center text-[11px] font-medium text-amber-600 dark:text-amber-400"
            : "text-center text-[11px] text-muted"
        }
      >
        {dailyLimit.reached
          ? `You've reached today's limit of ${dailyLimit.limit} generations. Try again tomorrow.`
          : `${dailyLimit.remaining} of ${dailyLimit.limit} left today`}
      </p>
    </div>
  );
}
