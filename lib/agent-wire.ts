import type { AgentResponseView } from "@fal-ai/client";
import type {
  ActivityWire,
  ArtifactWire,
  PendingInput,
  SnapshotWire,
} from "./chat-types";

function stringOrNull(value: unknown): string | null {
  return typeof value === "string" ? value : null;
}

/**
 * Convert an SDK snapshot into plain, enumerable data.
 *
 * output_text, artifacts, final_artifacts and pending_inputs are
 * non-enumerable getters on the SDK view, so they are read explicitly here
 * and rebuilt as ordinary objects before JSON serialization.
 */
export function toWire(snapshot: AgentResponseView): SnapshotWire {
  const activities: ActivityWire[] = (snapshot.fal?.activities ?? []).map(
    (activity) => ({
      label: activity.label,
      status: activity.status,
      durationMs: activity.duration_ms ?? null,
    }),
  );

  const artifacts: ArtifactWire[] = snapshot.artifacts.map((artifact) => ({
    id: artifact.id,
    mediaType: stringOrNull(artifact.media_type),
    url: stringOrNull(artifact.files?.[0]?.url),
    model: stringOrNull(artifact.metadata?.model),
  }));

  const pendingInputs: PendingInput[] = snapshot.pending_inputs.map((input) =>
    input.kind === "clarification"
      ? {
          id: input.id,
          kind: input.kind,
          status: input.status,
          prompt: input.prompt,
          questions: input.questions,
        }
      : {
          id: input.id,
          kind: input.kind,
          status: input.status,
          prompt: input.prompt,
          accepted_answers: input.accepted_answers,
        },
  );

  return {
    status: snapshot.status,
    phase: snapshot.fal?.phase ?? null,
    text: snapshot.output_text,
    conversationId: stringOrNull(snapshot.fal?.conversation_id),
    responseId: snapshot.id,
    activities,
    artifacts: artifacts.filter((artifact) => artifact.url !== null),
    pendingInputs,
    error: snapshot.error
      ? { code: snapshot.error.code, message: snapshot.error.message }
      : null,
  };
}

/**
 * Map a server-side failure to a safe, user-facing message.
 * Never returns the SDK message, request body, or key material.
 */
export function friendlyError(error: unknown): string {
  const status =
    typeof error === "object" && error !== null
      ? (error as { status?: unknown }).status
      : undefined;

  if (status === 401 || status === 403) {
    return "Access problem with the API key";
  }

  if (status === 429) {
    return "Too many requests, try again shortly";
  }

  return "Something went wrong";
}
