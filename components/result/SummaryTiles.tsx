import { Database, LayoutTemplate, ListChecks, Puzzle } from "lucide-react";
import type { BuildDesign } from "@/lib/design-schema";
import { StatTile } from "@/components/ui/StatTile";

/** 설계 결과 요약 숫자 4개 */
export function SummaryTiles({ design }: { design: BuildDesign }) {
  const navPages = design.siteConfig.pages.filter((p) => p.showInNav).length;
  const tiles = [
    { label: "페이지", value: `${design.siteConfig.pages.length}개`, detail: `메뉴에 보이는 페이지 ${navPages}개`, icon: <LayoutTemplate size={16} /> },
    { label: "데이터 테이블", value: `${design.dataModel.length}개`, detail: design.dataModel.map((t) => t.name).join(", ") || "없음", icon: <Database size={16} /> },
    { label: "추가 모듈", value: `${design.techStack.modules.length}개`, detail: "Next.js · Supabase 기본 구성 외", icon: <Puzzle size={16} /> },
    { label: "구축 페이즈", value: `${design.phases.length}단계`, detail: `완료 조건 ${design.phases.reduce((n, p) => n + p.doneCriteria.length, 0)}개`, icon: <ListChecks size={16} /> },
  ];
  return (
    <div className="grid grid-cols-2 gap-2 sm:gap-4 lg:grid-cols-4">
      {tiles.map((t) => (
        <StatTile key={t.label} {...t} />
      ))}
    </div>
  );
}
