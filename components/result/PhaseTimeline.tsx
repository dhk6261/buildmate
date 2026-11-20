import type { BuildDesign } from "@/lib/design-schema";
import { Badge } from "@/components/ui/Badge";

/** 페이즈 순서와 선행 관계를 한 줄 타임라인으로 보여준다. 모바일에서는 세로로 쌓는다. */
export function PhaseTimeline({ design }: { design: BuildDesign }) {
  return (
    <ol className="grid gap-4 md:auto-cols-fr md:grid-flow-col">
      {design.phases.map((phase, i) => (
        <li key={phase.id} className="relative min-w-0 pl-8 md:pl-0 md:pt-8">
          {/* 연결선 */}
          {i < design.phases.length - 1 && (
            <span
              aria-hidden="true"
              className="absolute left-3 top-8 h-[calc(100%-24px)] w-px bg-line md:left-8 md:top-3 md:h-px md:w-[calc(100%-24px)]"
            />
          )}
          <span
            aria-hidden="true"
            className="absolute left-0 top-0 flex h-6 w-6 items-center justify-center rounded-full bg-brand text-xs font-bold text-white"
          >
            {i + 1}
          </span>
          <p className="text-sm font-semibold text-brand">{phase.id}</p>
          <p className="break-keep font-semibold text-ink">{phase.title}</p>
          <p className="mt-1 line-clamp-2 break-keep text-sm text-muted">{phase.goal}</p>
          <div className="mt-2 flex flex-wrap gap-1">
            {phase.dependsOn.length === 0 ? (
              <Badge tone="brand">바로 시작</Badge>
            ) : (
              <Badge>{phase.dependsOn.join("·")} 다음</Badge>
            )}
            <Badge>완료 조건 {phase.doneCriteria.length}개</Badge>
          </div>
        </li>
      ))}
    </ol>
  );
}
