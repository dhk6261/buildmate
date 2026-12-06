"use client";

import { Check } from "lucide-react";
import { FONT_OPTIONS } from "@/lib/design-schema";
import { FONT_DESCRIPTIONS } from "@/lib/editor/labels";
import { FONT_STACKS, SITE_FONT_CLASSES } from "@/lib/theme/fonts";
import type { PanelProps } from "./types";

/** "글꼴": 4가지 글꼴을 실제 글꼴로 쓴 문장으로 보여 주고 고르게 한다 */
export function FontPanel({ config, update }: PanelProps) {
  const name = config.business.name || "우리 가게";
  return (
    <fieldset className={SITE_FONT_CLASSES}>
      <legend className="mb-3 text-lg font-bold text-ink">글꼴 고르기</legend>
      <div className="space-y-3">
        {FONT_OPTIONS.map((font) => {
          const checked = config.theme.font === font;
          return (
            <label
              key={font}
              className={`flex cursor-pointer items-start gap-3 rounded-lg border-2 bg-surface p-4 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-brand ${
                checked ? "border-brand" : "border-line hover:border-muted"
              }`}
            >
              <input
                type="radio"
                name="font"
                value={font}
                checked={checked}
                onChange={() => update((d) => void (d.theme.font = font))}
                className="sr-only"
              />
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-semibold text-muted">
                  {FONT_DESCRIPTIONS[font]} <span className="font-normal">({font})</span>
                </span>
                <span className="mt-1 block text-xl break-keep text-ink" style={{ fontFamily: FONT_STACKS[font] }}>
                  {name}에 오신 것을 환영합니다
                </span>
                <span className="mt-1 block text-base break-keep text-ink" style={{ fontFamily: FONT_STACKS[font] }}>
                  가격 30,000원 · 오전 10시 ~ 오후 7시
                </span>
              </span>
              {checked && <Check aria-hidden="true" className="mt-1 size-6 shrink-0 text-brand" />}
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
