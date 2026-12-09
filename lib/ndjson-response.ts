import { friendlyError } from "./agent-wire";
import type { SnapshotWire } from "./chat-types";

/**
 * Wrap an async sequence of snapshots in an NDJSON response: one JSON object
 * per line. Failures inside the sequence become a final `{ error }` line with a
 * safe, generic message.
 */
export function ndjsonResponse(
  signal: AbortSignal,
  run: (signal: AbortSignal) => AsyncIterable<SnapshotWire>,
): Response {
  const encoder = new TextEncoder();
  let closed = false;

  const body = new ReadableStream<Uint8Array>({
    async start(controller) {
      const send = (value: unknown) => {
        if (closed) return;
        try {
          controller.enqueue(encoder.encode(`${JSON.stringify(value)}\n`));
        } catch {
          closed = true;
        }
      };

      try {
        for await (const snapshot of run(signal)) {
          if (signal.aborted) break;
          send(snapshot);
        }
      } catch (error) {
        // A client disconnect aborts the stream; nothing left to report to.
        if (!signal.aborted) {
          send({ error: friendlyError(error) });
        }
      } finally {
        if (!closed) {
          try {
            controller.close();
          } catch {
            closed = true;
          }
        }
      }
    },
    cancel() {
      closed = true;
    },
  });

  return new Response(body, {
    headers: {
      "Content-Type": "application/x-ndjson; charset=utf-8",
      "Cache-Control": "no-store, no-transform",
      "X-Accel-Buffering": "no",
    },
  });
}
