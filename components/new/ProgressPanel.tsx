"use client";

import { STAGE_LABELS, type StageKey, type StageState, type StageStatus } from "@/lib/ui/submit";

const ORDER: StageKey[] = ["references", "generate", "validate"];

const STATUS_STYLE: Record<StageStatus, { icon: string; className: string; text: string }> = {
  pending: { icon: "○", className: "text-slate-400", text: "대기" },
  active: { icon: "◌", className: "text-blue-600 animate-pulse", text: "진행 중" },
  done: { icon: "✓", className: "text-green-600", text: "완료" },
  skipped: { icon: "–", className: "text-slate-400", text: "건너뜀" },
  error: { icon: "!", className: "text-red-600", text: "실패" },
};

export function ProgressPanel({ stages }: { stages: StageState }) {
  return (
    <ol className="space-y-3" aria-live="polite">
      {ORDER.map((key) => {
        const { status, note } = stages[key];
        const style = STATUS_STYLE[status];
        return (
          <li key={key} className="flex min-w-0 items-start gap-3">
            <span
              aria-hidden
              className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border font-bold ${style.className}`}
            >
              {style.icon}
            </span>
            <div className="min-w-0">
              <p className={`font-medium ${status === "pending" ? "text-slate-500" : "text-slate-900"}`}>
                {STAGE_LABELS[key]}
                <span className="sr-only"> ({style.text})</span>
              </p>
              {note && <p className="break-words text-sm text-slate-600">{note}</p>}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
