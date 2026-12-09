import { ACCESS_CODE_HEADER } from "./access-contract";

const STORAGE_KEY = "gostudio:access-code";

export function getStoredAccessCode(): string | null {
  if (typeof window === "undefined") return null;

  try {
    return window.sessionStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

export function setStoredAccessCode(code: string): void {
  if (typeof window === "undefined") return;

  try {
    window.sessionStorage.setItem(STORAGE_KEY, code);
  } catch {
    // Private mode or blocked storage: the code still works for this page.
  }
}

export function clearStoredAccessCode(): void {
  if (typeof window === "undefined") return;

  try {
    window.sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore.
  }
}

/** Headers for an API call, including the access code when one is stored. */
export function accessHeaders(
  code: string | null = getStoredAccessCode(),
): Record<string, string> {
  return code ? { [ACCESS_CODE_HEADER]: code } : {};
}
