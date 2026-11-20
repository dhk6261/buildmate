"use client";

import { ChevronRight } from "lucide-react";
import { Fragment, useState } from "react";
import { renderPhaseInstruction, type BuildDesign } from "@/lib/design-schema";
import { METHOD_LABELS, RISK_LABELS } from "@/lib/ui/labels";
import { Badge } from "@/components/ui/Badge";
import { Card, CopyButton } from "./common";

type Phase = BuildDesign["phases"][number];

/** P1 → P2 → … 가로 타임라인. 노드를 누르면 그 페이즈를 고른다. */
function PhaseStepper({ phases, selectedId, onSelect }: { phases: Phase[]; selectedId: string; onSelect: (id: string) => void }) {
  return (
    <div className="overflow-x-auto pb-2" tabIndex={-1}>
      <ol className="flex w-max min-w-full items-stretch gap-1" aria-label="구축 페이즈">
        {phases.map((phase, i) => {
          const selected = phase.id === selectedId;
          return (
            <Fragment key={phase.id}>
              {i > 0 && (
                <li aria-hidden="true" className="flex items-center text-muted">
                  <ChevronRight size={16} />
                </li>
              )}
              <li className="min-w-0 flex-1">
                <button
                  type="button"
                  data-phase-node={phase.id}
                  aria-pressed={selected}
                  onClick={() => onSelect(phase.id)}
                  className={`flex h-full w-36 flex-col items-start rounded-lg border p-2 text-left sm:w-full sm:min-w-24 ${
                    selected ? "border-brand bg-brand-soft" : "border-line bg-surface hover:bg-canvas"
                  }`}
                >
                  <span className={`text-sm font-bold ${selected ? "text-brand" : "text-muted"}`}>{phase.id}</span>
                  <span className="line-clamp-2 break-keep text-sm font-semibold text-ink">{phase.title}</span>
                  <span className="mt-auto pt-1 text-xs text-muted">완료 조건 {phase.doneCriteria.length}개</span>
                </button>
              </li>
            </Fragment>
          );
        })}
      </ol>
    </div>
  );
}

type DetailProps = { design: BuildDesign; phase: Phase; checked: string[]; toggle: (criterionId: string) => void };

function PhaseDetail({ design, phase, checked, toggle }: DetailProps) {
  const instruction = renderPhaseInstruction(design, phase.id);

  return (
    <div className="space-y-4">
      <Card
        title={
          <>
            <span className="mr-2 text-brand">{phase.id}</span>
            {phase.title}
          </>
        }
      >
        <p className="mb-4 break-keep text-ink">{phase.goal}</p>
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <span className="text-muted">선행</span>
          {phase.dependsOn.length === 0 ? (
            <Badge tone="brand">바로 시작</Badge>
          ) : (
            phase.dependsOn.map((dep) => <Badge key={dep}>{dep}</Badge>)
          )}
          {phase.riskFocus.length > 0 && <span className="ml-2 text-muted">주의할 위험</span>}
          {phase.riskFocus.map((r) => (
            <Badge key={r} tone="warning">
              {RISK_LABELS[r]}
            </Badge>
          ))}
        </div>
      </Card>

      <Card title="지시문" actions={<CopyButton text={instruction} label="지시문 복사" />}>
        <p className="mb-2 text-sm text-muted">그대로 복사해 AI 코딩 도구(Claude Code 등)에 붙여 넣으세요.</p>
        <pre
          data-phase-instruction={phase.id}
          className="max-h-[32rem] overflow-auto whitespace-pre-wrap break-words rounded-lg bg-ink p-4 font-mono text-xs leading-relaxed text-white"
        >
          {instruction}
        </pre>
      </Card>

      <Card title={`완료 조건 (${checked.length}/${phase.doneCriteria.length})`}>
        <ul className="space-y-2">
          {phase.doneCriteria.map((c) => (
            <li key={c.id}>
              <label className="flex min-w-0 cursor-pointer items-start gap-2">
                <input
                  type="checkbox"
                  className="mt-1 h-4 w-4 shrink-0 accent-brand"
                  checked={checked.includes(c.id)}
                  onChange={() => toggle(c.id)}
                />
                <span className={`min-w-0 break-words text-sm ${checked.includes(c.id) ? "text-muted line-through" : "text-ink"}`}>
                  <span className="font-mono text-muted">[{c.id}]</span> {c.check} <Badge>{METHOD_LABELS[c.method] ?? c.method}</Badge>
                </span>
              </label>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}

export function PhasesTab({ design }: { design: BuildDesign }) {
  const [selectedId, setSelectedId] = useState(design.phases[0]?.id ?? "");
  const phase = design.phases.find((p) => p.id === selectedId) ?? design.phases[0];
  // 페이즈를 오가도 체크한 완료 조건이 남도록 페이즈별로 보관한다.
  const [checked, setChecked] = useState<Record<string, string[]>>({});
  const phaseChecked = checked[phase.id] ?? [];
  const toggle = (criterionId: string) =>
    setChecked((prev) => {
      const list = prev[phase.id] ?? [];
      return { ...prev, [phase.id]: list.includes(criterionId) ? list.filter((x) => x !== criterionId) : [...list, criterionId] };
    });

  return (
    <div className="space-y-4">
      <Card title="구축 순서">
        <p className="mb-4 text-sm text-muted">
          페이즈를 눌러 지시문을 확인하세요. 한 페이즈의 완료 조건을 확인한 뒤 다음 페이즈로 넘어갑니다.
        </p>
        <PhaseStepper phases={design.phases} selectedId={phase.id} onSelect={setSelectedId} />
      </Card>
      <PhaseDetail design={design} phase={phase} checked={phaseChecked} toggle={toggle} />
    </div>
  );
}
