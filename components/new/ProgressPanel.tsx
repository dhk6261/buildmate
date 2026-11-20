"use client";

import { AlertCircle, Check, Minus } from "lucide-react";
import { STAGE_LABELS, type StageKey, type StageState, type StageStatus } from "@/lib/ui/submit";

const ORDER: StageKey[] = ["references", "generate", "validate"];

const BAR: Record<StageStatus, string> = {
  pending: "bg-line",
  active: "bg-brand/60 animate-pulse",
  done: "bg-brand",
  skipped: "bg-line",
  error: "bg-danger",
};

const STATUS_TEXT: Record<StageStatus, string> = {
  pending: "대기",
  active: "진행 중",
  done: "완료",
  skipped: "건너뜀",
  error: "실패",
};

function StatusIcon({ status }: { status: StageStatus }) {
  if (status === "done") return <Check size={14} className="text-brand" aria-hidden="true" />;
  if (status === "error") return <AlertCircle size={14} className="text-danger" aria-hidden="true" />;
  if (status === "skipped") return <Minus size={14} className="text-muted" aria-hidden="true" />;
  return null;
}

/** 참고 사이트 읽기 → 설계 생성 → 검증 3단계 진행 바 */
export function ProgressPanel({ stages }: { stages: StageState }) {
  return (
    <ol className="grid grid-cols-3 gap-2" aria-live="polite">
      {ORDER.map((key) => {
        const { status, note } = stages[key];
        return (
          <li key={key} className="min-w-0">
            <span aria-hidden="true" className={`block h-2 rounded-full ${BAR[status]}`} />
            <p
              className={`mt-2 flex items-center gap-1 text-xs font-semibold sm:text-sm ${
                status === "active" ? "text-brand" : status === "pending" || status === "skipped" ? "text-muted" : "text-ink"
              }`}
            >
              <StatusIcon status={status} />
              <span className="min-w-0 break-keep">{STAGE_LABELS[key]}</span>
              <span className="sr-only"> ({STATUS_TEXT[status]})</span>
            </p>
            {note && <p className="mt-1 break-words text-xs text-muted">{note}</p>}
          </li>
        );
      })}
    </ol>
  );
}
