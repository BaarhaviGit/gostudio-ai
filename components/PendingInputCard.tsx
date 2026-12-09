"use client";

import type { AnswerPayload, PendingInput, PendingQuestion } from "@/lib/chat-types";
import { useState } from "react";

type Props = {
  input: PendingInput;
  disabled: boolean;
  onSubmit: (answer: AnswerPayload) => void;
};

export function PendingInputCard({ input, disabled, onSubmit }: Props) {
  const [selected, setSelected] = useState<Record<string, string[]>>({});
  const [texts, setTexts] = useState<Record<string, string>>({});

  function toggleOption(question: PendingQuestion, optionId: string) {
    setSelected((prev) => {
      const current = prev[question.id] ?? [];
      const next = question.multiple
        ? current.includes(optionId)
          ? current.filter((id) => id !== optionId)
          : [...current, optionId]
        : [optionId];

      return { ...prev, [question.id]: next };
    });
  }

  if (input.kind === "approval") {
    const decisions = input.accepted_answers?.length
      ? input.accepted_answers
      : (["approve", "reject"] as const);

    return (
      <div className="rounded-2xl border border-amber-300/70 bg-amber-50 p-3 dark:border-amber-400/30 dark:bg-amber-400/10">
        <p className="text-xs font-semibold uppercase tracking-wide text-amber-700 dark:text-amber-300">
          Approval needed
        </p>
        <p className="mt-1 whitespace-pre-wrap text-sm text-amber-900 dark:text-amber-100">
          {input.prompt}
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          {decisions.map((decision) => (
            <button
              key={decision}
              type="button"
              disabled={disabled}
              onClick={() => onSubmit({ kind: "approval", decision })}
              className="rounded-full bg-amber-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-amber-700 disabled:opacity-40"
            >
              {decision === "approve" ? "Approve" : "Reject"}
            </button>
          ))}
        </div>
      </div>
    );
  }

  const questions = input.questions ?? [];

  const complete =
    questions.length > 0 &&
    questions.every(
      (question) =>
        (selected[question.id]?.length ?? 0) > 0 ||
        Boolean(texts[question.id]?.trim()),
    );

  function submit() {
    if (disabled || !complete) return;

    onSubmit({
      kind: "answers",
      answers: questions.map((question) => {
        const text = texts[question.id]?.trim();
        return {
          question_id: question.id,
          selected_option_ids: selected[question.id] ?? [],
          ...(text ? { text } : {}),
        };
      }),
    });
  }

  return (
    <div className="rounded-2xl border border-sky-300/70 bg-sky-50 p-3 dark:border-sky-400/30 dark:bg-sky-400/10">
      <p className="text-xs font-semibold uppercase tracking-wide text-sky-700 dark:text-sky-300">
        The agent has a question
      </p>
      <p className="mt-1 whitespace-pre-wrap text-sm text-sky-900 dark:text-sky-100">
        {input.prompt}
      </p>

      <div className="mt-3 flex flex-col gap-3">
        {questions.map((question) => (
          <div key={question.id} className="flex flex-col gap-2">
            <p className="text-sm font-medium text-foreground">
              {question.text}
            </p>

            {question.options.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {question.options.map((option) => {
                  const isSelected = (selected[question.id] ?? []).includes(
                    option.id,
                  );

                  return (
                    <button
                      key={option.id}
                      type="button"
                      disabled={disabled}
                      onClick={() => toggleOption(question, option.id)}
                      title={option.description}
                      className={
                        isSelected
                          ? "rounded-full bg-sky-600 px-3 py-1.5 text-xs font-medium text-white transition disabled:opacity-40"
                          : "rounded-full border border-sky-300 bg-background px-3 py-1.5 text-xs font-medium text-sky-800 transition hover:bg-sky-100 disabled:opacity-40 dark:border-sky-400/40 dark:text-sky-200 dark:hover:bg-sky-400/10"
                      }
                    >
                      {option.label}
                    </button>
                  );
                })}
              </div>
            ) : null}

            {question.allow_text ? (
              <textarea
                value={texts[question.id] ?? ""}
                onChange={(event) =>
                  setTexts((prev) => ({
                    ...prev,
                    [question.id]: event.target.value,
                  }))
                }
                disabled={disabled}
                rows={2}
                maxLength={2000}
                placeholder="Type your answer…"
                className="w-full resize-none rounded-xl border border-sky-200 bg-background px-3 py-2 text-sm text-foreground outline-none transition focus:border-sky-400 disabled:opacity-40 dark:border-sky-400/30"
              />
            ) : null}
          </div>
        ))}

        <div>
          <button
            type="button"
            onClick={submit}
            disabled={disabled || !complete}
            className="rounded-full bg-sky-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-sky-700 disabled:opacity-40"
          >
            Send answer
          </button>
        </div>
      </div>
    </div>
  );
}
