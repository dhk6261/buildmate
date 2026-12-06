"use client";

import { useMemo, useState } from "react";
import { Check } from "lucide-react";
import { INDUSTRY_LABELS, PRESETS, type DesignPreset } from "@/lib/presets";
import { draftToConfig, type DraftErrors, type StartDraft } from "@/lib/editor/start";
import { ErrorText } from "@/components/ui/fields";
import { editorButton } from "../ui";
import { PresetThumb } from "./PresetThumb";

type Props = { draft: StartDraft; errors: DraftErrors; onChange: (patch: Partial<StartDraft>) => void };

function MoodCard({ preset, draft, checked, onPick, first }: { preset: DesignPreset; draft: StartDraft; checked: boolean; onPick: () => void; first?: boolean }) {
  // 사장님이 넣은 가게 이름·소개로 그린 실제 미리보기
  const config = useMemo(() => draftToConfig(draft, preset), [draft, preset]);
  return (
    <label
      className={`relative flex cursor-pointer flex-col gap-3 rounded-lg border-2 bg-surface p-3 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-brand ${
        checked ? "border-brand" : "border-line hover:border-muted"
      }`}
    >
      <input type="radio" id={first ? "presetId" : undefined} name="preset" value={preset.id} checked={checked} onChange={onPick} className="sr-only" />
      <PresetThumb config={config} />
      <span className="flex items-start justify-between gap-2 px-1 pb-1">
        <span className="min-w-0">
          <span className="block font-bold text-ink">{preset.name}</span>
          <span className="block text-sm break-keep text-muted">{preset.description}</span>
          {preset.industry !== draft.industry && (
            <span className="mt-1 block text-xs font-semibold text-muted">{INDUSTRY_LABELS[preset.industry]} 분위기</span>
          )}
        </span>
        {checked && (
          <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-brand px-2 py-1 text-xs font-bold text-white">
            <Check aria-hidden="true" className="size-4" /> 선택함
          </span>
        )}
      </span>
    </label>
  );
}

/** 2단계 "분위기를 골라주세요" */
export function StepMood({ draft, errors, onChange }: Props) {
  const own = PRESETS.filter((p) => p.industry === draft.industry);
  const others = PRESETS.filter((p) => p.industry !== draft.industry);
  const pickedOther = others.some((p) => p.id === draft.presetId);
  const [showOthers, setShowOthers] = useState(pickedOther);

  const grid = (list: DesignPreset[], withFirst = false) => (
    <div className="grid gap-4 sm:grid-cols-2">
      {list.map((p, i) => (
        <MoodCard key={p.id} first={withFirst && i === 0} preset={p} draft={draft} checked={draft.presetId === p.id} onPick={() => onChange({ presetId: p.id })} />
      ))}
    </div>
  );

  return (
    <fieldset className="space-y-6">
      <legend className="sr-only">분위기 고르기</legend>
      <p className="break-keep text-muted">입력하신 가게 이름으로 미리 그려 봤어요. 색과 글꼴은 다음 화면에서 얼마든지 바꿀 수 있어요.</p>
      {grid(own, true)}
      <ErrorText id="presetId-error" message={errors.presetId} />
      {showOthers ? (
        <div className="space-y-4">
          <h3 className="font-bold text-ink">다른 업종 분위기</h3>
          {grid(others)}
        </div>
      ) : (
        <button type="button" className={editorButton.secondary} onClick={() => setShowOthers(true)}>
          다른 업종 분위기도 보기
        </button>
      )}
    </fieldset>
  );
}
