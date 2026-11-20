"use client";

import { Database } from "lucide-react";
import type { BuildDesign } from "@/lib/design-schema";
import { ROLE_LABELS } from "@/lib/ui/labels";
import { Badge } from "@/components/ui/Badge";
import { Card } from "./common";

function RoleBadges({ label, ids }: { label: string; ids: BuildDesign["dataModel"][number]["readAccess"] }) {
  return (
    <div className="flex flex-wrap items-center gap-1">
      <span className="mr-1 text-xs text-muted">{label}</span>
      {ids.map((id) => (
        <Badge key={id} tone="brand">
          {ROLE_LABELS[id]}
        </Badge>
      ))}
    </div>
  );
}

export function DataModelTab({ design }: { design: BuildDesign }) {
  if (design.dataModel.length === 0) {
    return (
      <Card>
        <p className="text-ink">이 설계에는 데이터베이스 테이블이 필요하지 않습니다.</p>
      </Card>
    );
  }
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
      {design.dataModel.map((table) => (
        <section key={table.name} className="min-w-0 rounded-card border border-line bg-surface p-4 shadow-card">
          <div className="mb-2 flex min-w-0 items-center gap-2">
            <Database size={16} className="shrink-0 text-brand" aria-hidden="true" />
            <h3 className="min-w-0 break-all font-mono text-base font-bold text-ink">{table.name}</h3>
          </div>
          <p className="mb-4 break-keep text-sm text-muted">{table.purpose}</p>
          <ul className="mb-4 divide-y divide-line rounded-lg border border-line">
            {table.columns.map((col) => (
              <li key={col.name} className="flex min-w-0 flex-wrap items-baseline gap-x-2 px-3 py-1.5 text-sm">
                <span className="min-w-0 break-all font-mono font-semibold text-ink">{col.name}</span>
                <span className="font-mono text-xs text-muted">{col.type}</span>
                {col.required && <span className="text-xs text-danger">필수</span>}
                {col.references && (
                  <span className="ml-auto break-all font-mono text-xs font-semibold text-brand">→ {col.references}</span>
                )}
              </li>
            ))}
          </ul>
          <div className="space-y-2">
            <RoleBadges label="읽기" ids={table.readAccess} />
            <RoleBadges label="쓰기" ids={table.writeAccess} />
          </div>
        </section>
      ))}
    </div>
  );
}
