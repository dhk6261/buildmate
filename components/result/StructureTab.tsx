"use client";

import type { BuildDesign } from "@/lib/design-schema";
import { RADIUS_LABELS, ROLE_LABELS, SECTION_LABELS } from "@/lib/ui/labels";
import { Card, TableScroll, tdClass, thClass } from "./common";

const COLOR_LABELS: { key: "primaryColor" | "secondaryColor" | "backgroundColor" | "textColor"; label: string }[] = [
  { key: "primaryColor", label: "대표색" },
  { key: "secondaryColor", label: "보조색" },
  { key: "backgroundColor", label: "배경색" },
  { key: "textColor", label: "글자색" },
];

export function StructureTab({ design }: { design: BuildDesign }) {
  const { pages, theme } = design.siteConfig;
  return (
    <div className="space-y-4">
      <Card title={`페이지 (${pages.length}개)`}>
        <TableScroll>
          <table className="w-full min-w-[560px] border-collapse">
            <thead>
              <tr>
                <th className={thClass}>경로</th>
                <th className={thClass}>이름</th>
                <th className={thClass}>접근</th>
                <th className={thClass}>섹션 순서</th>
              </tr>
            </thead>
            <tbody>
              {pages.map((page) => (
                <tr key={page.id}>
                  <td className={`${tdClass} whitespace-nowrap font-mono`}>{page.path}</td>
                  <td className={`${tdClass} whitespace-nowrap`}>
                    {page.title}
                    {!page.showInNav && <span className="block text-xs text-slate-500">메뉴에 숨김</span>}
                  </td>
                  <td className={`${tdClass} whitespace-nowrap`}>{page.access.map((r) => ROLE_LABELS[r]).join(", ")}</td>
                  <td className={tdClass}>{page.sections.map((s) => SECTION_LABELS[s.type]).join(" → ")}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </TableScroll>
      </Card>

      <Card title="테마">
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {COLOR_LABELS.map(({ key, label }) => (
            <li key={key} className="min-w-0">
              <div
                className="h-14 rounded-lg border border-slate-200"
                style={{ backgroundColor: theme[key] }}
                aria-hidden
              />
              <p className="mt-1 text-sm font-semibold text-slate-800">{label}</p>
              <p className="font-mono text-xs text-slate-500">{theme[key]}</p>
            </li>
          ))}
        </ul>
        <dl className="mt-4 grid gap-2 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-slate-500">글꼴</dt>
            <dd className="font-semibold text-slate-800">{theme.font}</dd>
          </div>
          <div>
            <dt className="text-slate-500">모서리</dt>
            <dd className="font-semibold text-slate-800">{RADIUS_LABELS[theme.radius]}</dd>
          </div>
        </dl>
        <div
          className="mt-4 rounded-lg border border-slate-200 p-4"
          style={{ backgroundColor: theme.backgroundColor, color: theme.textColor }}
        >
          <p className="font-bold" style={{ color: theme.primaryColor }}>
            {design.siteConfig.business.name}
          </p>
          <p className="break-words text-sm">{design.siteConfig.business.tagline}</p>
        </div>
      </Card>
    </div>
  );
}
