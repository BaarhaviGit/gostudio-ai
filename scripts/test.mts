import type { AgentResponseView } from "@fal-ai/client";
import { agent } from "../lib/fal.ts";

let last: AgentResponseView | null = null;

try {
  for await (const snapshot of agent.stream({
    input:
      "Generate a simple product photo of a blue ceramic mug. Use fal-ai/flux/schnell.",
    fal: {
      generation_settings_overrides: {
        preferredModels: { "text-to-image": "fal-ai/flux/schnell" },
      },
    },
  })) {
    last = snapshot;

    const phase = snapshot.fal?.phase ?? "(none)";
    const textLength = snapshot.output_text?.length ?? 0;

    console.log(
      `status=${snapshot.status} phase=${phase} output_text.length=${textLength}`,
    );
  }

  if (last) {
    // output_text, artifacts, final_artifacts and pending_inputs are
    // non-enumerable getters on the snapshot, so they must be spread
    // explicitly for JSON.stringify to include them.
    console.log(
      JSON.stringify(
        {
          ...last,
          output_text: last.output_text,
          artifacts: last.artifacts,
          final_artifacts: last.final_artifacts,
          pending_inputs: last.pending_inputs,
        },
        null,
        2,
      ),
    );
  }
} catch (error) {
  const message = error instanceof Error ? error.message : String(error);
  console.error("Agent call failed:", message);

  if (typeof error === "object" && error !== null) {
    const details = error as { status?: unknown; body?: unknown };

    if (details.status !== undefined) {
      console.error("status:", details.status);
    }
    if (details.body !== undefined) {
      console.error("body:", JSON.stringify(details.body, null, 2));
    }
  }

  process.exitCode = 1;
}
