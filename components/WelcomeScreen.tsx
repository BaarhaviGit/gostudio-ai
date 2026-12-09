"use client";

import { TOOLS, type StudioTool } from "@/lib/tools";
import { ToolGlyph } from "./icons";

type Props = {
  onPick: (tool: StudioTool) => void;
};

export function WelcomeScreen({ onPick }: Props) {
  return (
    <section className="flex flex-1 flex-col justify-center gap-5 py-8 sm:py-12">
      <div className="flex flex-col gap-2">
        <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
          What should we make?
        </h2>
        <p className="max-w-lg text-sm text-muted sm:text-base">
          Describe an image or attach one, and the agent creates or edits it.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        {TOOLS.map((tool) => (
          <button
            key={tool.id}
            type="button"
            onClick={() => onPick(tool)}
            className="group flex items-center gap-3 rounded-2xl border border-line bg-background p-3 text-left shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-[var(--accent)] hover:shadow-card"
          >
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[var(--accent-soft)] text-accent">
              <ToolGlyph icon={tool.icon} className="h-[18px] w-[18px]" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="flex items-center gap-2">
                <span className="truncate text-sm font-semibold text-foreground">
                  {tool.title}
                </span>
                {tool.badge ? (
                  <span className="shrink-0 rounded-full border border-line px-1.5 py-0.5 font-poppins text-[9px] font-medium uppercase tracking-wide text-muted">
                    {tool.badge}
                  </span>
                ) : null}
              </span>
              <span className="mt-0.5 block truncate text-xs text-muted">
                {tool.description}
              </span>
            </span>
          </button>
        ))}
      </div>

      <p className="text-center text-[11px] text-muted">
        Clicking a card fills the prompt box — nothing runs until you press
        Send.
      </p>
    </section>
  );
}
