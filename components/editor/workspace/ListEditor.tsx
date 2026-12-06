"use client";

import { Plus, Trash2 } from "lucide-react";
import type { ListFieldDef } from "@/lib/editor/fields";
import { editorButton, editorInputClass, editorTextareaClass } from "../ui";

type Item = Record<string, unknown>;

/** 가격표·질문·소식처럼 여러 줄로 된 내용을 고친다 (추가·삭제) */
export function ListEditor({
  idPrefix,
  def,
  items,
  onChange,
}: {
  idPrefix: string;
  def: ListFieldDef;
  items: Item[];
  onChange: (next: Item[], mergeKey?: string) => void;
}) {
  const str = (v: unknown) => (typeof v === "string" ? v : "");
  const blank = () => Object.fromEntries(def.fields.map((f) => [f.key, ""]));

  return (
    <fieldset>
      <legend className="mb-2 text-base font-semibold text-ink">{def.label}</legend>
      {items.length === 0 && <p className="mb-2 text-sm text-muted">아직 없어요. 아래 버튼으로 추가해 주세요.</p>}
      <ol className="space-y-3">
        {items.map((item, i) => (
          <li key={i} className="rounded-lg border border-line bg-canvas p-3">
            <div className="mb-2 flex items-center justify-between gap-2">
              <span className="text-sm font-bold text-ink">
                {def.itemLabel} {i + 1}
              </span>
              <button
                type="button"
                className={editorButton.icon}
                aria-label={`${def.itemLabel} ${i + 1} 지우기`}
                onClick={() => onChange(items.filter((_, j) => j !== i))}
              >
                <Trash2 aria-hidden="true" className="size-5" />
              </button>
            </div>
            <div className="space-y-2">
              {def.fields.map((f) => {
                const id = `${idPrefix}-${i}-${f.key}`;
                const value = str(item[f.key]);
                const set = (v: string) =>
                  onChange(
                    items.map((it, j) => (j === i ? { ...it, [f.key]: v } : it)),
                    id,
                  );
                return (
                  <div key={f.key}>
                    <label htmlFor={id} className="mb-1 block text-sm text-muted">
                      {f.label}
                    </label>
                    {f.multiline ? (
                      <textarea id={id} className={editorTextareaClass} maxLength={f.maxLength} value={value} onChange={(e) => set(e.target.value)} />
                    ) : (
                      <input id={id} className={editorInputClass} maxLength={f.maxLength} value={value} onChange={(e) => set(e.target.value)} />
                    )}
                  </div>
                );
              })}
            </div>
          </li>
        ))}
      </ol>
      {items.length < def.max && (
        <button type="button" className={`${editorButton.ghost} mt-3`} onClick={() => onChange([...items, blank()])}>
          <Plus aria-hidden="true" className="size-5" /> {def.addLabel}
        </button>
      )}
    </fieldset>
  );
}
