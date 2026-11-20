"use client";

import { Check, ChevronRight, EyeOff, Minus } from "lucide-react";
import type { BuildDesign } from "@/lib/design-schema";
import { RADIUS_LABELS, ROLE_LABELS, SECTION_LABELS } from "@/lib/ui/labels";
import { Card, TableScroll, tdClass, thClass } from "./common";

const COLOR_LABELS: { key: "primaryColor" | "secondaryColor" | "backgroundColor" | "textColor"; label: string }[] = [
  { key: "primaryColor", label: "대표색" },
  { key: "secondaryColor", label: "보조색" },
  { key: "backgroundColor", label: "배경색" },
  { key: "textColor", label: "글자색" },
];

type Props = {
  design: BuildDesign;
  selectedPageId: string;
  onSelectPage: (pageId: string) => void;
};

export function StructureTab({ design, selectedPageId, onSelectPage }: Props) {
  const { pages, theme } = design.siteConfig;
  const roleIds = design.roles.map((r) => r.id);

  return (
    <div className="space-y-4">
      <Card title={`사이트맵 (페이지 ${pages.length}개)`}>
        <p className="mb-4 text-sm text-muted">페이지를 누르면 미리보기가 그 페이지로 바뀝니다.</p>
        <ul className="space-y-2" aria-label="사이트맵">
          {pages.map((page) => {
            const selected = page.id === selectedPageId;
            return (
              <li key={page.id} className="min-w-0">
                <button
                  type="button"
                  aria-pressed={selected}
                  onClick={() => onSelectPage(page.id)}
                  className={`flex w-full min-w-0 items-center gap-2 rounded-lg border px-3 py-2 text-left ${
                    selected ? "border-brand bg-brand-soft" : "border-line bg-surface hover:bg-canvas"
                  }`}
                >
                  <ChevronRight size={14} className={selected ? "text-brand" : "text-muted"} aria-hidden="true" />
                  <span className="font-semibold text-ink">{page.title}</span>
                  <span className="min-w-0 truncate font-mono text-xs text-muted">{page.path}</span>
                  {!page.showInNav && (
                    <span className="ml-auto inline-flex shrink-0 items-center gap-1 text-xs text-muted">
                      <EyeOff size={12} aria-hidden="true" /> 메뉴에 숨김
                    </span>
                  )}
                </button>
                <ol className="ml-4 mt-1 border-l border-line pl-4">
                  {page.sections.map((s, i) => (
                    <li key={s.id} className="flex min-w-0 items-baseline gap-2 py-0.5 text-sm">
                      <span className="w-4 shrink-0 text-right text-xs tabular-nums text-muted">{i + 1}</span>
                      <span className="shrink-0 text-ink">{SECTION_LABELS[s.type]}</span>
                      <span className="min-w-0 truncate text-xs text-muted">{s.heading}</span>
                    </li>
                  ))}
                </ol>
              </li>
            );
          })}
        </ul>
      </Card>

      <Card title="페이지별 접근 권한">
        <TableScroll>
          <table className="w-full min-w-[320px] border-collapse">
            <thead>
              <tr>
                <th className={thClass}>페이지</th>
                {roleIds.map((r) => (
                  <th key={r} className={`${thClass} text-center`}>
                    {ROLE_LABELS[r]}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {pages.map((page) => (
                <tr key={page.id}>
                  <td className={`${tdClass} whitespace-nowrap`}>{page.title}</td>
                  {roleIds.map((r) => (
                    <td key={r} className={`${tdClass} text-center`}>
                      {page.access.includes(r) ? (
                        <Check size={16} className="inline text-success" aria-label="접근 가능" />
                      ) : (
                        <Minus size={16} className="inline text-line" aria-label="접근 불가" />
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </TableScroll>
      </Card>

      <Card title="테마">
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {COLOR_LABELS.map(({ key, label }) => (
            <li key={key} className="min-w-0">
              <div className="h-12 rounded-lg border border-line" style={{ backgroundColor: theme[key] }} aria-hidden="true" />
              <p className="mt-1 text-sm font-semibold text-ink">{label}</p>
              <p className="font-mono text-xs text-muted">{theme[key]}</p>
            </li>
          ))}
        </ul>
        <dl className="mt-4 grid gap-2 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-muted">글꼴</dt>
            <dd className="font-semibold text-ink">{theme.font}</dd>
          </div>
          <div>
            <dt className="text-muted">모서리</dt>
            <dd className="font-semibold text-ink">{RADIUS_LABELS[theme.radius]}</dd>
          </div>
        </dl>
      </Card>
    </div>
  );
}
