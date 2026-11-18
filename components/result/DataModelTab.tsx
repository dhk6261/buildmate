"use client";

import type { BuildDesign } from "@/lib/design-schema";
import { ROLE_LABELS } from "@/lib/ui/labels";
import { Card, TableScroll, tdClass, thClass } from "./common";

const roles = (ids: string[]) => ids.map((id) => ROLE_LABELS[id as keyof typeof ROLE_LABELS] ?? id).join(", ");

export function DataModelTab({ design }: { design: BuildDesign }) {
  if (design.dataModel.length === 0) {
    return (
      <Card>
        <p className="text-slate-700">이 설계에는 데이터베이스 테이블이 필요하지 않습니다.</p>
      </Card>
    );
  }
  return (
    <div className="space-y-4">
      {design.dataModel.map((table) => (
        <Card key={table.name} title={<span className="font-mono">{table.name}</span>}>
          <p className="mb-3 break-words text-slate-700">{table.purpose}</p>
          <dl className="mb-4 grid gap-2 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-slate-500">읽기 권한</dt>
              <dd className="font-semibold text-slate-800">{roles(table.readAccess)}</dd>
            </div>
            <div>
              <dt className="text-slate-500">쓰기 권한</dt>
              <dd className="font-semibold text-slate-800">{roles(table.writeAccess)}</dd>
            </div>
          </dl>
          <TableScroll>
            <table className="w-full min-w-[420px] border-collapse">
              <thead>
                <tr>
                  <th className={thClass}>컬럼</th>
                  <th className={thClass}>타입</th>
                  <th className={thClass}>필수</th>
                  <th className={thClass}>참조</th>
                </tr>
              </thead>
              <tbody>
                {table.columns.map((col) => (
                  <tr key={col.name}>
                    <td className={`${tdClass} font-mono`}>{col.name}</td>
                    <td className={`${tdClass} font-mono`}>{col.type}</td>
                    <td className={tdClass}>{col.required ? "필수" : "선택"}</td>
                    <td className={`${tdClass} font-mono`}>{col.references ?? ""}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </TableScroll>
        </Card>
      ))}
    </div>
  );
}
