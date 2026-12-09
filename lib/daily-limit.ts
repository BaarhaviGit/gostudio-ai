export const DAILY_GENERATION_LIMIT = 15;

const STORAGE_KEY = "gostudio:daily-usage:v1";

export type DailyLimitState = {
  used: number;
  remaining: number;
  limit: number;
  reached: boolean;
};

type Usage = {
  date: string;
  count: number;
};

/** Fallback when localStorage is unavailable (private mode, blocked, quota). */
let memoryUsage: Usage | null = null;

function localDayKey(now = new Date()): string {
  const month = `${now.getMonth() + 1}`.padStart(2, "0");
  const day = `${now.getDate()}`.padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

function normalize(value: unknown): Usage | null {
  if (typeof value !== "object" || value === null) return null;

  const usage = value as Partial<Usage>;
  if (typeof usage.date !== "string") return null;
  if (typeof usage.count !== "number" || !Number.isFinite(usage.count)) {
    return null;
  }

  return {
    date: usage.date,
    count: Math.max(0, Math.floor(usage.count)),
  };
}

function writeUsage(usage: Usage): void {
  memoryUsage = usage;

  if (typeof window === "undefined") return;

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(usage));
  } catch {
    // Quota exceeded or storage blocked: keep the in-memory fallback.
  }
}

function readUsage(): Usage {
  const today = localDayKey();

  if (typeof window === "undefined") {
    return memoryUsage ?? { date: today, count: 0 };
  }

  let stored: Usage | null = null;

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) stored = normalize(JSON.parse(raw));
  } catch {
    stored = null;
  }

  if (!stored) stored = memoryUsage;
  if (!stored || stored.date !== today) return { date: today, count: 0 };

  return stored;
}

function toState(usage: Usage): DailyLimitState {
  const used = Math.min(usage.count, DAILY_GENERATION_LIMIT);
  const remaining = Math.max(0, DAILY_GENERATION_LIMIT - used);

  return {
    used,
    remaining,
    limit: DAILY_GENERATION_LIMIT,
    reached: remaining === 0,
  };
}

export function getDailyLimit(): DailyLimitState {
  return toState(readUsage());
}

/** Count one sent generation request and return the updated state. */
export function recordGeneration(): DailyLimitState {
  const current = readUsage();
  const next: Usage = { date: current.date, count: current.count + 1 };

  writeUsage(next);
  return toState(next);
}
