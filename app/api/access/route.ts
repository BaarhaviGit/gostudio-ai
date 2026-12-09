import { connection } from "next/server";
import { ACCESS_CODE_HEADER } from "@/lib/access-contract";
import {
  isAccessCodeRequired,
  isValidAccessCode,
} from "@/lib/guard";

const NO_STORE = { "Cache-Control": "no-store" };

export async function GET(request: Request) {
  // Environment-dependent and per-request: keep this handler out of the
  // prerender so a build made without ACCESS_CODE cannot cache
  // `{ required: false }`.
  await connection();

  if (!isAccessCodeRequired()) {
    return Response.json({ required: false }, { headers: NO_STORE });
  }

  const provided = request.headers.get(ACCESS_CODE_HEADER);

  // No code supplied yet: tell the UI that one is needed.
  if (!provided) {
    return Response.json({ required: true }, { headers: NO_STORE });
  }

  if (!isValidAccessCode(provided)) {
    return Response.json(
      { error: "That access code is not correct." },
      { status: 401, headers: NO_STORE },
    );
  }

  return Response.json({ required: true, valid: true }, { headers: NO_STORE });
}
