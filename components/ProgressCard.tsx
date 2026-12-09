"use client";

import type { ActivityWire } from "@/lib/chat-types";

type Props = {
  activities: ActivityWire[];
  running: boolean;
};

export function ProgressCard({ activities, running }: Props) {
  if (activities.length === 0) return null;

  return (
    <div className="rounded-xl border border-line bg-surface px-3 py-2">
      <p className="mb-1.5 font-poppins text-[11px] font-medium uppercase tracking-wide text-muted">
        {running ? "Working" : "Done"}
      </p>
      <ul className="flex flex-col gap-1">
        {activities.map((activity, index) => (
          <li
            key={`${activity.label}-${index}`}
            className="flex items-center gap-2 text-xs text-secondary-foreground"
          >
            <span
              className={
                activity.status === "completed"
                  ? "h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500"
                  : "h-1.5 w-1.5 shrink-0 animate-pulse rounded-full bg-amber-500"
              }
            />
            <span className="min-w-0 flex-1 truncate">{activity.label}</span>
            {activity.durationMs !== null ? (
              <span className="shrink-0 tabular-nums text-muted">
                {(activity.durationMs / 1000).toFixed(1)}s
              </span>
            ) : null}
          </li>
        ))}
      </ul>
    </div>
  );
}
