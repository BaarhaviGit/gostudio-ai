import { fal } from "@/lib/fal";
import { MAX_IMAGE_BYTES, isAllowedImageMime } from "@/lib/chat-types";
import { detectImageMime } from "@/lib/image";
import { guardAccess } from "@/lib/guard";

export const maxDuration = 60;

function errorResponse(message: string, status: number): Response {
  return Response.json({ error: message }, { status });
}

function safeFileName(name: string, mime: string): string {
  const extension =
    mime === "image/png" ? "png" : mime === "image/webp" ? "webp" : "jpg";
  const base = (name || "image")
    .replace(/\.[^.]*$/, "")
    .replace(/[^a-zA-Z0-9_-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);

  return `${base || "image"}-${Date.now()}.${extension}`;
}

export async function POST(request: Request) {
  const denied = guardAccess(request);
  if (denied) return denied;

  const declaredLength = Number(request.headers.get("content-length") ?? "0");
  if (Number.isFinite(declaredLength) && declaredLength > MAX_IMAGE_BYTES + 2_000_000) {
    return errorResponse("Image must be 8 MB or smaller.", 413);
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return errorResponse("Send the image as multipart/form-data.", 400);
  }

  const file = form.get("file");
  if (!(file instanceof File)) {
    return errorResponse("Attach an image in the `file` field.", 400);
  }

  if (file.size === 0) {
    return errorResponse("The image is empty.", 400);
  }

  if (file.size > MAX_IMAGE_BYTES) {
    return errorResponse("Image must be 8 MB or smaller.", 413);
  }

  if (!isAllowedImageMime(file.type)) {
    return errorResponse("Only JPG, PNG or WebP images are supported.", 415);
  }

  const bytes = new Uint8Array(await file.arrayBuffer());
  const detected = detectImageMime(bytes);

  if (!detected) {
    return errorResponse("That file is not a valid JPG, PNG or WebP image.", 415);
  }

  try {
    const upload = new File([bytes], safeFileName(file.name, detected), {
      type: detected,
    });

    const url = await fal.storage.upload(upload, {
      lifecycle: { expiresIn: "7d" },
    });

    return Response.json({ url });
  } catch {
    return errorResponse("Upload failed. Try again.", 502);
  }
}
