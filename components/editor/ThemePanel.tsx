"use client";

import { Check } from "lucide-react";
import { COLOR_PRESETS, isHex, type EditorModel } from "@/lib/editor/model-ops";

type Props = { model: EditorModel; onChange: (next: EditorModel) => void };

const COLOR_FIELDS = [
  { key: "primaryColor", label: "대표 색 (버튼·제목)" },
  { key: "backgroundColor", label: "배경 색" },
  { key: "textColor", label: "글자 색" },
] as const;

/** 색 조합 고르기: 추천 조합을 누르거나 색을 하나씩 바꾼다. */
export function ThemePanel({ model, onChange }: Props) {
  const current = COLOR_PRESETS.find(
    (p) => p.primary === model.primaryColor && p.background === model.backgroundColor && p.text === model.textColor,
  );

  return (
    <div className="space-y-6">
      <div>
        <p className="mb-2 text-sm font-semibold text-ink">추천 색 조합</p>
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
          {COLOR_PRESETS.map((p) => {
            const selected = current?.name === p.name;
            return (
              <button
                key={p.name}
                type="button"
                aria-pressed={selected}
                onClick={() =>
                  onChange({ ...model, primaryColor: p.primary, backgroundColor: p.background, textColor: p.text })
                }
                className={`rounded-lg border p-2 text-left text-sm transition-colors ${
                  selected ? "border-brand ring-2 ring-brand/20" : "border-line hover:bg-canvas"
                }`}
              >
                <span className="mb-1 flex h-8 overflow-hidden rounded" aria-hidden="true">
                  <span className="flex-1" style={{ backgroundColor: p.primary }} />
                  <span className="flex-1 border-y border-r border-line" style={{ backgroundColor: p.background }} />
                </span>
                <span className="flex items-center gap-1 font-semibold text-ink">
                  {selected && <Check size={14} className="text-brand" aria-hidden="true" />}
                  {p.name}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="space-y-2">
        <p className="text-sm font-semibold text-ink">색 직접 고르기</p>
        {COLOR_FIELDS.map((f) => (
          <label key={f.key} className="flex items-center justify-between gap-4 rounded-lg border border-line px-3 py-2">
            <span className="text-sm text-ink">{f.label}</span>
            <span className="flex items-center gap-2">
              <span className="font-mono text-xs text-muted">{model[f.key]}</span>
              <input
                type="color"
                className="h-8 w-12 cursor-pointer rounded border border-line bg-surface"
                value={isHex(model[f.key]) ? model[f.key] : "#000000"}
                onChange={(e) => onChange({ ...model, [f.key]: e.target.value })}
              />
            </span>
          </label>
        ))}
      </div>
    </div>
  );
}
