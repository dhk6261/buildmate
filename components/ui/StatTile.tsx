import type { ReactNode } from "react";

type StatTileProps = {
  label: string;
  value: ReactNode;
  /** 비교 기준값. 있으면 "기준 → 값" 형태로 보여준다. */
  before?: string;
  detail?: string;
  icon?: ReactNode;
};

/** 숫자 하나를 크게 보여주는 타일 */
export function StatTile({ label, value, before, detail, icon }: StatTileProps) {
  return (
    <div className="min-w-0 rounded-card border border-line bg-surface p-4 shadow-card sm:p-6">
      <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-muted">
        {icon && <span className="shrink-0 text-brand">{icon}</span>}
        <span className="min-w-0 break-words">{label}</span>
      </div>
      {before && (
        <p className="text-sm text-muted">
          <span className="line-through decoration-muted/60">{before}</span>
          <span aria-hidden="true"> →</span>
          <span className="sr-only">에서</span>
        </p>
      )}
      <p className="break-words text-2xl font-bold tabular-nums text-ink">{value}</p>
      {detail && <p className="mt-1 break-keep break-words text-sm text-muted">{detail}</p>}
    </div>
  );
}
