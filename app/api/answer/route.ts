import { agent } from "@/lib/fal";
import { toWire } from "@/lib/agent-wire";
import type { AnswerEntry, AnswerPayload } from "@/lib/chat-types";
import { ndjsonResponse } from "@/lib/ndjson-response";
import { guardAccess, guardDailyCap } from "@/lib/guard";

export const maxDuration = 300;

type AnswerBody = {
  responseId?: unknown;
  inputRequestId?: unknown;
  answer?: unknown;
  idempotencyKey?: unknown;
};

function badRequest(message: string): Response {
  return Response.json({ error: message }, { status: 400 });
}

function readString(value: unknown, maxLength: number): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (!trimmed || trimmed.length > maxLength) return null;
  return trimmed;
}

function parseAnswer(value: unknown): AnswerPayload | null {
  if (typeof value !== "object" || value === null) return null;

  const candidate = value as {
    kind?: unknown;
    decision?: unknown;
    answers?: unknown;
  };

  if (candidate.kind === "approval") {
    if (candidate.decision !== "approve" && candidate.decision !== "reject") {
      return null;
    }
    return { kind: "approval", decision: candidate.decision };
  }

  if (candidate.kind !== "answers") return null;
  if (!Array.isArray(candidate.answers)) return null;
  if (candidate.answers.length < 1 || candidate.answers.length > 20) return null;

  const answers: AnswerEntry[] = [];

  for (const entry of candidate.answers) {
    if (typeof entry !== "object" || entry === null) return null;

    const question = entry as {
      question_id?: unknown;
      selected_option_ids?: unknown;
      text?: unknown;
    };

    const questionId = readString(question.question_id, 200);
    if (!questionId) return null;

    if (!Array.isArray(question.selected_option_ids)) return null;

    const optionIds: string[] = [];
    for (const optionId of question.selected_option_ids) {
      const parsed = readString(optionId, 200);
      if (!parsed) return null;
      optionIds.push(parsed);
    }

    if (optionIds.length > 20) return null;

    let text: string | undefined;
    if (question.text !== undefined && question.text !== null) {
      if (typeof question.text !== "string") return null;
      if (question.text.length > 2000) return null;
      const trimmed = question.text.trim();
      text = trimmed || undefined;
    }

    if (optionIds.length === 0 && !text) return null;

    answers.push({
      question_id: questionId,
      selected_option_ids: optionIds,
      ...(text ? { text } : {}),
    });
  }

  return { kind: "answers", answers };
}

export async function POST(request: Request) {
  const denied = guardAccess(request);
  if (denied) return denied;

  let body: AnswerBody;

  try {
    body = (await request.json()) as AnswerBody;
  } catch {
    return badRequest("Request body must be valid JSON.");
  }

  const responseId = readString(body.responseId, 200);
  const inputRequestId = readString(body.inputRequestId, 200);

  if (!responseId) return badRequest("`responseId` is required.");
  if (!inputRequestId) return badRequest("`inputRequestId` is required.");

  const answer = parseAnswer(body.answer);
  if (!answer) return badRequest("`answer` is not a valid Agent answer.");

  let idempotencyKey: string | undefined;
  if (body.idempotencyKey !== undefined && body.idempotencyKey !== null) {
    const parsed = readString(body.idempotencyKey, 200);
    if (!parsed) return badRequest("`idempotencyKey` must be a non-empty string.");
    idempotencyKey = parsed;
  }

  const capped = guardDailyCap();
  if (capped) return capped;

  return ndjsonResponse(request.signal, async function* run(signal) {
    await agent.responses.answer(
      responseId,
      { input_request_id: inputRequestId, answer },
      idempotencyKey ? { idempotencyKey } : undefined,
    );

    for await (const snapshot of agent.responses.stream(responseId, { signal })) {
      yield toWire(snapshot);
    }
  });
}
