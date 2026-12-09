import type { AgentInputContent, AgentRequest } from "@fal-ai/client";
import { agent } from "@/lib/fal";
import { toWire } from "@/lib/agent-wire";
import {
  DEFAULT_MODEL,
  MAX_INPUT_LENGTH,
  isAllowedModel,
  type AllowedTextToImageModel,
} from "@/lib/chat-types";
import { ndjsonResponse } from "@/lib/ndjson-response";
import { extractImageUrls, isSafeImageUrl } from "@/lib/image";
import { guardAccess, guardDailyCap } from "@/lib/guard";

export const maxDuration = 300;

type ChatBody = {
  input?: unknown;
  conversationId?: unknown;
  model?: unknown;
  imageUrl?: unknown;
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

export async function POST(request: Request) {
  const denied = guardAccess(request);
  if (denied) return denied;

  let body: ChatBody;

  try {
    body = (await request.json()) as ChatBody;
  } catch {
    return badRequest("Request body must be valid JSON.");
  }

  if (typeof body.input !== "string") {
    return badRequest("`input` must be a string.");
  }

  const input = body.input.trim();

  if (!input) {
    return badRequest("`input` must not be empty.");
  }

  if (input.length > MAX_INPUT_LENGTH) {
    return badRequest(`\`input\` must be ${MAX_INPUT_LENGTH} characters or fewer.`);
  }

  let model: AllowedTextToImageModel = DEFAULT_MODEL;

  if (body.model !== undefined) {
    if (typeof body.model !== "string" || !isAllowedModel(body.model)) {
      return badRequest("`model` is not an allowed text-to-image model.");
    }
    model = body.model;
  }

  let conversationId: string | undefined;
  if (body.conversationId !== undefined && body.conversationId !== null) {
    const parsed = readString(body.conversationId, 200);
    if (!parsed) {
      return badRequest("`conversationId` must be a non-empty string.");
    }
    conversationId = parsed;
  }

  // One uploaded image plus any image URLs pasted into the prompt.
  const images: string[] = [];

  if (body.imageUrl !== undefined && body.imageUrl !== null) {
    if (typeof body.imageUrl !== "string" || !isSafeImageUrl(body.imageUrl)) {
      return badRequest("`imageUrl` must be a valid https image URL.");
    }
    images.push(body.imageUrl);
  }

  for (const pasted of extractImageUrls(input)) {
    if (!images.includes(pasted)) images.push(pasted);
  }

  const inputPayload: AgentRequest["input"] =
    images.length > 0
      ? [
          {
            role: "user",
            content: [
              { type: "input_text", text: input },
              ...images.map<AgentInputContent>((imageUrl) => ({
                type: "input_image",
                image_url: imageUrl,
              })),
            ],
          },
        ]
      : input;

  // Model preferences only make sense for text-to-image; when an image is
  // attached the agent chooses one of the account's editing models.
  const falPayload =
    images.length === 0
      ? {
          generation_settings_overrides: {
            preferredModels: { "text-to-image": model },
          },
        }
      : undefined;

  let payload: AgentRequest;

  if (conversationId) {
    payload = falPayload
      ? { input: inputPayload, fal: falPayload, conversation: conversationId }
      : { input: inputPayload, conversation: conversationId };
  } else {
    payload = falPayload
      ? { input: inputPayload, fal: falPayload }
      : { input: inputPayload };
  }

  const capped = guardDailyCap();
  if (capped) return capped;

  return ndjsonResponse(request.signal, (signal) =>
    mapSnapshots(agent.stream(payload, { signal })),
  );
}

async function* mapSnapshots(
  iterable: AsyncIterable<Parameters<typeof toWire>[0]>,
): AsyncGenerator<ReturnType<typeof toWire>> {
  for await (const snapshot of iterable) {
    yield toWire(snapshot);
  }
}
