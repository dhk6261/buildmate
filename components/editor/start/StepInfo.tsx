"use client";

import { Plus, Trash2 } from "lucide-react";
import type { DraftErrors, StartDraft } from "@/lib/editor/start";
import { MENU_HEADINGS } from "@/lib/editor/labels";
import { ErrorText, errorProps } from "@/components/ui/fields";
import { editorButton, editorInputClass, TextInput } from "../ui";

type Props = { draft: StartDraft; errors: DraftErrors; onChange: (patch: Partial<StartDraft>) => void };

const MAX_PRICES = 30;
const MAX_SNS = 5;

/** 3단계 "기본 정보". 모두 선택 사항이고, 비워 두면 그 구역은 꺼진 채로 시작한다 */
export function StepInfo({ draft, errors, onChange }: Props) {
  const priceTitle = draft.industry ? MENU_HEADINGS[draft.industry] : "가격표";
  const setPrice = (i: number, key: "name" | "price", value: string) =>
    onChange({ prices: draft.prices.map((p, j) => (j === i ? { ...p, [key]: value } : p)) });
  const setSns = (i: number, value: string) => onChange({ sns: draft.sns.map((u, j) => (j === i ? value : u)) });

  return (
    <div className="space-y-8">
      <p className="break-keep text-muted">모르는 칸은 비워 두세요. 나중에 언제든 채울 수 있어요.</p>

      <div className="grid gap-6 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <TextInput id="address" label="주소" autoComplete="street-address" maxLength={100} value={draft.address} onChange={(e) => onChange({ address: e.target.value })} />
        </div>
        <TextInput id="phone" label="전화번호" type="tel" inputMode="tel" autoComplete="tel" maxLength={20} value={draft.phone} onChange={(e) => onChange({ phone: e.target.value })} />
        <TextInput
          id="hours"
          label="영업시간"
          maxLength={60}
          hint="예: 매일 10:00 - 19:00"
          value={draft.hours}
          onChange={(e) => onChange({ hours: e.target.value })}
        />
      </div>

      <fieldset>
        <legend className="mb-2 text-base font-semibold text-ink">{priceTitle}</legend>
        <ul className="space-y-3">
          {draft.prices.map((p, i) => (
            <li key={i}>
              <div className="flex items-end gap-2">
                <div className="grid min-w-0 flex-1 grid-cols-1 gap-2 sm:grid-cols-[1fr_12rem]">
                  <label className="min-w-0">
                    <span className="mb-1 block text-sm text-muted">이름 {i + 1}</span>
                    <input id={`price-${i}`} className={editorInputClass} maxLength={40} value={p.name} {...errorProps(`price-${i}`, errors[`price-${i}`])} onChange={(e) => setPrice(i, "name", e.target.value)} />
                  </label>
                  <label className="min-w-0">
                    <span className="mb-1 block text-sm text-muted">가격 {i + 1}</span>
                    <input className={editorInputClass} maxLength={40} value={p.price} onChange={(e) => setPrice(i, "price", e.target.value)} />
                  </label>
                </div>
                <button
                  type="button"
                  className={editorButton.icon}
                  aria-label={`${i + 1}번째 줄 지우기`}
                  disabled={draft.prices.length === 1}
                  onClick={() => onChange({ prices: draft.prices.filter((_, j) => j !== i) })}
                >
                  <Trash2 aria-hidden="true" className="size-5" />
                </button>
              </div>
              <ErrorText id={`price-${i}-error`} message={errors[`price-${i}`]} />
            </li>
          ))}
        </ul>
        {draft.prices.length < MAX_PRICES && (
          <button type="button" className={`${editorButton.ghost} mt-3`} onClick={() => onChange({ prices: [...draft.prices, { name: "", price: "" }] })}>
            <Plus aria-hidden="true" className="size-5" /> 줄 추가
          </button>
        )}
      </fieldset>

      <fieldset>
        <legend className="mb-2 text-base font-semibold text-ink">SNS·블로그 주소</legend>
        <ul className="space-y-3">
          {draft.sns.map((u, i) => (
            <li key={i}>
              <div className="flex items-center gap-2">
                <input
                  id={`sns-${i}`}
                  type="url"
                  inputMode="url"
                  aria-label={`SNS 주소 ${i + 1}`}
                  placeholder="https://"
                  className={editorInputClass}
                  maxLength={200}
                  value={u}
                  {...errorProps(`sns-${i}`, errors[`sns-${i}`])}
                  onChange={(e) => setSns(i, e.target.value)}
                />
                <button
                  type="button"
                  className={editorButton.icon}
                  aria-label={`SNS 주소 ${i + 1} 지우기`}
                  disabled={draft.sns.length === 1}
                  onClick={() => onChange({ sns: draft.sns.filter((_, j) => j !== i) })}
                >
                  <Trash2 aria-hidden="true" className="size-5" />
                </button>
              </div>
              <ErrorText id={`sns-${i}-error`} message={errors[`sns-${i}`]} />
            </li>
          ))}
        </ul>
        {draft.sns.length < MAX_SNS && (
          <button type="button" className={`${editorButton.ghost} mt-3`} onClick={() => onChange({ sns: [...draft.sns, ""] })}>
            <Plus aria-hidden="true" className="size-5" /> 주소 추가
          </button>
        )}
      </fieldset>
    </div>
  );
}
