export const ALLOWED_TEXT_TO_IMAGE = [
  "fal-ai/flux/schnell",
  "fal-ai/flux/dev",
  "fal-ai/nano-banana",
  "fal-ai/nano-banana-2",
  "openai/gpt-image-2",
] as const;

export type AllowedTextToImageModel = (typeof ALLOWED_TEXT_TO_IMAGE)[number];

export const ALLOWED_EDIT_MODELS = [
  "fal-ai/nano-banana/edit",
  "fal-ai/nano-banana-2/edit",
  "openai/gpt-image-2/edit",
] as const;

export const DEFAULT_MODEL: AllowedTextToImageModel = "fal-ai/flux/schnell";

export const MODEL_OPTIONS: Array<{
  value: AllowedTextToImageModel;
  label: string;
}> = [
  { value: "fal-ai/flux/schnell", label: "Auto (fast) — cheaper" },
  { value: "fal-ai/flux/dev", label: "FLUX Dev — higher quality, slower" },
  { value: "fal-ai/nano-banana", label: "Nano Banana — balanced" },
  { value: "fal-ai/nano-banana-2", label: "Nano Banana 2 — higher quality" },
  { value: "openai/gpt-image-2", label: "GPT Image 2 — highest quality, slowest" },
];

export const MAX_INPUT_LENGTH = 2000;

export const MAX_IMAGE_BYTES = 8 * 1024 * 1024;

export const IMAGE_MIME_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;

export type ImageMimeType = (typeof IMAGE_MIME_TYPES)[number];

export const IMAGE_ACCEPT = IMAGE_MIME_TYPES.join(",");

export function isAllowedImageMime(value: string): value is ImageMimeType {
  return (IMAGE_MIME_TYPES as readonly string[]).includes(value);
}

export type ActivityWire = {
  label: string;
  status: string;
  durationMs: number | null;
};

export type ArtifactWire = {
  id: string;
  mediaType: string | null;
  url: string | null;
  model: string | null;
};

export type PendingQuestion = {
  id: string;
  text: string;
  multiple: boolean;
  allow_text: boolean;
  options: Array<{ id: string; label: string; description?: string }>;
};

export type PendingInput = {
  id: string;
  kind: "clarification" | "approval";
  status: string;
  prompt: string;
  questions?: PendingQuestion[];
  accepted_answers?: Array<"approve" | "reject">;
};

export type SnapshotWire = {
  status: string;
  phase: string | null;
  text: string;
  conversationId: string | null;
  responseId: string;
  activities: ActivityWire[];
  artifacts: ArtifactWire[];
  pendingInputs: PendingInput[];
  error: { code: string; message: string } | null;
};

export type ErrorWire = { error: string };

export type AnswerEntry = {
  question_id: string;
  selected_option_ids: string[];
  text?: string;
};

export type AnswerPayload =
  | { kind: "answers"; answers: AnswerEntry[] }
  | { kind: "approval"; decision: "approve" | "reject" };

export function isAllowedModel(model: string): model is AllowedTextToImageModel {
  return (ALLOWED_TEXT_TO_IMAGE as readonly string[]).includes(model);
}

export type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  text: string;
  /** Remote URL of an uploaded image attached to a user message. */
  imageUrl: string | null;
  artifacts: ArtifactWire[];
  activities: ActivityWire[];
  status: string | null;
  phase: string | null;
  error: string | null;
  retryable: boolean;
  pending: PendingInput[];
  responseId: string | null;
  submitting: boolean;
  /** True once at least one snapshot arrived for this assistant turn. */
  receivedSnapshot: boolean;
};

export type Attachment = {
  name: string;
  previewUrl: string;
  remoteUrl: string | null;
  uploading: boolean;
};
