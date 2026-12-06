"use client";

import { Plus, X } from "lucide-react";
import type { EditorModel } from "@/lib/editor/model-ops";
import { Field, inputClass } from "@/components/ui/fields";

type Props = { model: EditorModel; onChange: (next: EditorModel) => void };

/** 업체 기본 정보: 이름·소개·버튼 문구·연락처·가격표 */
export function InfoPanel({ model, onChange }: Props) {
  const set = (patch: Partial<EditorModel>) => onChange({ ...model, ...patch });
  const setPrice = (index: number, key: "name" | "price", value: string) =>
    set({ priceItems: model.priceItems.map((p, i) => (i === index ? { ...p, [key]: value } : p)) });

  return (
    <div className="space-y-4">
      <Field id="ed-name" label="업체 이름">
        <input id="ed-name" className={inputClass} value={model.name} onChange={(e) => set({ name: e.target.value })} />
      </Field>
      <Field id="ed-intro" label="한 줄 소개" hint="첫 화면 제목 아래에 들어갑니다.">
        <textarea
          id="ed-intro"
          rows={2}
          className={`${inputClass} h-auto`}
          value={model.intro}
          onChange={(e) => set({ intro: e.target.value })}
        />
      </Field>
      <Field id="ed-cta" label="첫 화면 버튼 문구" hint="비우면 버튼 자리만 색으로 표시됩니다.">
        <input id="ed-cta" className={inputClass} value={model.ctaLabel} onChange={(e) => set({ ctaLabel: e.target.value })} />
      </Field>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="ed-phone" label="전화번호">
          <input id="ed-phone" className={inputClass} value={model.phone} onChange={(e) => set({ phone: e.target.value })} />
        </Field>
        <Field id="ed-hours" label="영업·운영 시간">
          <input id="ed-hours" className={inputClass} value={model.hours} onChange={(e) => set({ hours: e.target.value })} />
        </Field>
      </div>
      <Field id="ed-address" label="주소">
        <input id="ed-address" className={inputClass} value={model.address} onChange={(e) => set({ address: e.target.value })} />
      </Field>

      <fieldset className="min-w-0">
        <legend className="mb-1 text-sm font-semibold text-ink">가격·품목표</legend>
        <p className="mb-2 text-sm text-muted">객실 요금, 대표 상품, 취급 품목 등을 적습니다.</p>
        <ul className="space-y-2">
          {model.priceItems.map((p, i) => (
            <li key={i} className="flex gap-2">
              <input
                aria-label={`${i + 1}번 항목 이름`}
                className={inputClass}
                value={p.name}
                placeholder="항목 이름"
                onChange={(e) => setPrice(i, "name", e.target.value)}
              />
              <input
                aria-label={`${i + 1}번 항목 가격`}
                className={`${inputClass} max-w-[140px]`}
                value={p.price}
                placeholder="가격"
                onChange={(e) => setPrice(i, "price", e.target.value)}
              />
              <button
                type="button"
                aria-label={`${i + 1}번 항목 삭제`}
                className="shrink-0 rounded-lg px-2 text-muted hover:bg-canvas hover:text-danger"
                onClick={() => set({ priceItems: model.priceItems.filter((_, j) => j !== i) })}
              >
                <X size={16} />
              </button>
            </li>
          ))}
        </ul>
        <button
          type="button"
          className="mt-2 inline-flex items-center gap-1 text-sm font-semibold text-brand hover:underline"
          onClick={() => set({ priceItems: [...model.priceItems, { name: "", price: "" }] })}
        >
          <Plus size={14} aria-hidden="true" /> 항목 추가
        </button>
      </fieldset>
    </div>
  );
}
