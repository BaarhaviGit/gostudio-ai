import type { StoredConversation } from "./history";

export type GalleryItem = {
  key: string;
  conversationId: string;
  messageId: string;
  url: string;
  prompt: string;
  model: string | null;
  mediaType: string | null;
  /** Conversation update time; messages do not store their own timestamps. */
  date: number;
};

export function buildGallery(
  conversations: StoredConversation[],
): GalleryItem[] {
  const scored: Array<{ item: GalleryItem; messageIndex: number }> = [];

  for (const conversation of conversations) {
    let prompt = "";

    conversation.messages.forEach((message, messageIndex) => {
      if (message.role === "user") {
        prompt = message.text;
        return;
      }

      for (const artifact of message.artifacts) {
        if (!artifact.url) continue;

        scored.push({
          messageIndex,
          item: {
            key: `${conversation.id}:${message.id}:${artifact.id}`,
            conversationId: conversation.id,
            messageId: message.id,
            url: artifact.url,
            prompt: prompt || "Untitled prompt",
            model: artifact.model,
            mediaType: artifact.mediaType,
            date: conversation.updatedAt,
          },
        });
      }
    });
  }

  scored.sort(
    (a, b) =>
      b.item.date - a.item.date || b.messageIndex - a.messageIndex,
  );

  return scored.map((entry) => entry.item);
}
