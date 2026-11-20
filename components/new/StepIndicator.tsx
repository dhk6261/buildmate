"use client";

import { Check } from "lucide-react";

/** 숫자 원 + 연결선 단계 표시기. 지나온 단계는 체크로 바뀌고 눌러서 돌아갈 수 있다. */
export function StepIndicator({
  steps,
  current,
  onSelect,
}: {
  steps: readonly string[];
  current: number;
  onSelect: (index: number) => void;
}) {
  return (
    <ol className="flex min-w-0 items-center" aria-label="입력 단계">
      {steps.map((label, i) => {
        const done = i < current;
        const active = i === current;
        const circle = (
          <>
            <span
              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-bold ${
                done ? "bg-brand text-white" : active ? "border-2 border-brand bg-surface text-brand" : "border border-line bg-surface text-muted"
              }`}
            >
              {done ? <Check size={16} aria-hidden="true" /> : i + 1}
            </span>
            <span className={`hidden text-sm font-semibold sm:inline ${active ? "text-ink" : "text-muted"}`}>{label}</span>
            <span className="sr-only">
              {i + 1}단계 {label} {done ? "(완료)" : active ? "(현재 단계)" : ""}
            </span>
          </>
        );
        return (
          <li key={label} className={`flex min-w-0 items-center ${i < steps.length - 1 ? "flex-1" : ""}`} aria-current={active ? "step" : undefined}>
            {done ? (
              <button type="button" onClick={() => onSelect(i)} className="flex items-center gap-2 rounded-full hover:opacity-80">
                {circle}
              </button>
            ) : (
              <span className="flex items-center gap-2">{circle}</span>
            )}
            {i < steps.length - 1 && (
              <span aria-hidden="true" className={`mx-2 h-0.5 min-w-4 flex-1 rounded sm:mx-4 ${done ? "bg-brand" : "bg-line"}`} />
            )}
          </li>
        );
      })}
    </ol>
  );
}
