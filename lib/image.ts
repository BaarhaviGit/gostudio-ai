import type { ImageMimeType } from "./chat-types";

/** Detect an image type from magic bytes so a renamed file cannot slip through. */
export function detectImageMime(bytes: Uint8Array): ImageMimeType | null {
  if (
    bytes.length >= 3 &&
    bytes[0] === 0xff &&
    bytes[1] === 0xd8 &&
    bytes[2] === 0xff
  ) {
    return "image/jpeg";
  }

  if (
    bytes.length >= 8 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  ) {
    return "image/png";
  }

  if (bytes.length >= 12) {
    const riff =
      bytes[0] === 0x52 &&
      bytes[1] === 0x49 &&
      bytes[2] === 0x46 &&
      bytes[3] === 0x46;
    const webp =
      bytes[8] === 0x57 &&
      bytes[9] === 0x45 &&
      bytes[10] === 0x42 &&
      bytes[11] === 0x50;

    if (riff && webp) {
      return "image/webp";
    }
  }

  return null;
}

const IMAGE_URL_PATTERN =
  /\bhttps:\/\/[^\s<>"'`)\]]+?\.(?:png|jpe?g|webp)(?:\?[^\s<>"'`)\]]*)?/gi;

/**
 * Find image URLs pasted into a prompt. Only https URLs with a jpg/png/webp
 * extension are detected, since those can be handed to the agent as
 * `input_image` parts.
 */
export function extractImageUrls(text: string): string[] {
  const found = text.match(IMAGE_URL_PATTERN) ?? [];
  const urls: string[] = [];

  for (const raw of found) {
    const cleaned = raw.replace(/[.,;:!?]+$/, "");
    if (cleaned.length > 2048) continue;
    if (!urls.includes(cleaned)) urls.push(cleaned);
    if (urls.length >= 4) break;
  }

  return urls;
}

export function isSafeImageUrl(value: string): boolean {
  if (value.length > 2048) return false;

  try {
    const url = new URL(value);
    return url.protocol === "https:";
  } catch {
    return false;
  }
}
