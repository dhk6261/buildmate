"use client";

import { useState } from "react";
import { renderPhaseInstruction, type BuildDesign } from "@/lib/design-schema";
import { METHOD_LABELS } from "@/lib/ui/labels";
import { Badge, Card, CopyButton } from "./common";

function PhaseCard({ design, phase }: { design: BuildDesign; phase: BuildDesign["phases"][number] }) {
  const instruction = renderPhaseInstruction(design, phase.id);
  const [checked, setChecked] = useState<string[]>([]);
  const toggle = (id: string) => setChecked((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

  return (
    <Card
      title={
        <>
          <span className="mr-2 text-blue-700">{phase.id}</span>
          {phase.title}
        </>
      }
      actions={<CopyButton text={instruction} label="지시문 복사" />}
    >
      <p className="mb-3 break-words text-slate-700">{phase.goal}</p>
      <div className="mb-4 flex flex-wrap items-center gap-2 text-sm">
        <span className="text-slate-500">선행 페이즈</span>
        {phase.dependsOn.length === 0 ? (
          <Badge>없음 (바로 시작)</Badge>
        ) : (
          phase.dependsOn.map((dep) => (
            <Badge key={dep} tone="blue">
              {dep}
            </Badge>
          ))
        )}
      </div>

      <fieldset className="mb-4 min-w-0">
        <legend className="mb-2 text-sm font-semibold text-slate-800">
          완료 조건 ({checked.length}/{phase.doneCriteria.length})
        </legend>
        <ul className="space-y-2">
          {phase.doneCriteria.map((c) => (
            <li key={c.id}>
              <label className="flex min-w-0 cursor-pointer items-start gap-2">
                <input
                  type="checkbox"
                  className="mt-1 h-4 w-4 shrink-0 accent-blue-600"
                  checked={checked.includes(c.id)}
                  onChange={() => toggle(c.id)}
                />
                <span className="min-w-0 break-words text-sm text-slate-800">
                  <span className="font-mono text-slate-500">[{c.id}]</span> {c.check}{" "}
                  <Badge>{METHOD_LABELS[c.method] ?? c.method}</Badge>
                </span>
              </label>
            </li>
          ))}
        </ul>
      </fieldset>

      <pre
        data-phase-instruction={phase.id}
        className="max-h-[32rem] overflow-auto whitespace-pre-wrap break-words rounded-lg bg-slate-900 p-4 text-sm leading-relaxed text-slate-100"
      >
        {instruction}
      </pre>
    </Card>
  );
}

export function PhasesTab({ design }: { design: BuildDesign }) {
  return (
    <div className="space-y-4">
      <p className="text-sm text-slate-600">
        페이즈 순서대로 지시문을 복사해 AI 코딩 에이전트(Claude Code 등)에 붙여 넣으세요. 한 페이즈가 끝나면 완료 조건을
        확인한 뒤 다음 페이즈로 넘어갑니다.
      </p>
      {design.phases.map((phase) => (
        <PhaseCard key={phase.id} design={design} phase={phase} />
      ))}
    </div>
  );
}
