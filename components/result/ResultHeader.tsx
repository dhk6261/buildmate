"use client";

import { Database, Download, LayoutTemplate, ListChecks, Plus, Route, Users } from "lucide-react";
import type { ReactNode } from "react";
import type { ResultData } from "@/lib/ui/session";
import { CATEGORY_LABELS } from "@/lib/ui/labels";
import { Badge } from "@/components/ui/Badge";
import { Button, ButtonLink } from "@/components/ui/Button";
import { StatTile } from "@/components/ui/StatTile";
import { downloadText } from "./common";
import { siteConfigJson } from "./ConfigTab";

/** 결과 화면 상단: 제목·배지·동작 버튼 + 숫자 타일 5개 */
export function ResultHeader({ result, actions }: { result: ResultData; actions?: ReactNode }) {
  const { design, input } = result;
  const isDemo = result.meta.attempts === 0;
  const criteriaCount = design.phases.reduce((n, p) => n + p.doneCriteria.length, 0);

  const tiles = [
    { label: "페이지", value: `${design.siteConfig.pages.length}개`, icon: <LayoutTemplate size={16} /> },
    { label: "사용자 역할", value: `${design.roles.length}개`, icon: <Users size={16} /> },
    { label: "데이터 테이블", value: `${design.dataModel.length}개`, icon: <Database size={16} /> },
    { label: "구축 페이즈", value: `${design.phases.length}단계`, icon: <Route size={16} /> },
    { label: "완료 조건", value: `${criteriaCount}개`, icon: <ListChecks size={16} /> },
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <h1 className="break-words text-2xl font-bold text-ink">
            {design.siteConfig.business.name} <span className="font-semibold text-muted">설계 결과</span>
          </h1>
          <div className="mt-2 flex flex-wrap gap-1">
            <Badge>{input.region}</Badge>
            <Badge>{input.categoryDetail || CATEGORY_LABELS[input.category]}</Badge>
            {isDemo && <Badge tone="warning">데모 결과(샘플)</Badge>}
          </div>
        </div>
        <div className="flex flex-wrap items-start gap-2">
          {actions}
          <ButtonLink href="/new" variant="secondary">
            <Plus size={16} aria-hidden="true" /> 새로 만들기
          </ButtonLink>
          <Button variant="secondary" onClick={() => downloadText("site.config.json", `${siteConfigJson(design)}\n`)}>
            <Download size={16} aria-hidden="true" /> site.config.json
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-4 lg:grid-cols-5">
        {tiles.map((t) => (
          <StatTile key={t.label} {...t} />
        ))}
      </div>
    </div>
  );
}
