import type { ReactNode } from "react";

/** 목록 행 추가·삭제 버튼 */
export const addRowClass =
  "mt-2 inline-flex items-center gap-1 rounded-lg border border-dashed border-line px-3 py-2 text-sm font-semibold text-muted hover:border-brand hover:text-brand";
export const removeRowClass =
  "flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-line text-muted hover:bg-canvas hover:text-ink";

/** 필드 묶음: 소제목 + 한 줄 설명 */
export function FieldGroup({ title, description, children }: { title: string; description: string; children: ReactNode }) {
  return (
    <section className="min-w-0 border-t border-line pt-6 first:border-t-0 first:pt-0">
      <h3 className="text-base font-bold text-ink">{title}</h3>
      <p className="mb-4 mt-1 break-keep text-sm text-muted">{description}</p>
      <div className="space-y-4">{children}</div>
    </section>
  );
}
