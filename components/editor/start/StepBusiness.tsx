"use client";

import { Mountain, ShoppingBag, Sparkles, Trees, Wheat, type LucideIcon } from "lucide-react";
import { GANGWON_REGIONS } from "@/lib/design-schema";
import { INDUSTRY_LABELS, PRESET_INDUSTRIES, type PresetIndustry } from "@/lib/presets/types";
import type { DraftErrors, Region, StartDraft } from "@/lib/editor/start";
import { ErrorText, Field, errorProps } from "@/components/ui/fields";
import { editorInputClass, TextInput } from "../ui";

const ICONS: Record<PresetIndustry, LucideIcon> = {
  lodging: Trees,
  retail: ShoppingBag,
  local_specialty: Wheat,
  beauty: Sparkles,
  tour_experience: Mountain,
};

const EXAMPLES: Record<PresetIndustry, string> = {
  lodging: "펜션, 민박, 한옥 스테이",
  retail: "소품 가게, 꽃집, 동네 상점",
  local_specialty: "산나물, 잡곡, 농산물 도매",
  beauty: "미용실, 네일, 피부 관리",
  tour_experience: "래프팅, 캠핑, 체험 농장",
};

type Props = { draft: StartDraft; errors: DraftErrors; onChange: (patch: Partial<StartDraft>) => void };

/** 1단계 "어떤 가게인가요?" */
export function StepBusiness({ draft, errors, onChange }: Props) {
  return (
    <div className="space-y-8">
      <fieldset>
        <legend className="mb-3 text-base font-semibold text-ink">
          가게 종류 <span className="text-danger">*</span>
        </legend>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3" {...errorProps("industry", errors.industry)}>
          {PRESET_INDUSTRIES.map((ind, i) => {
            const Icon = ICONS[ind];
            const checked = draft.industry === ind;
            return (
              <label
                key={ind}
                className={`flex min-h-16 cursor-pointer items-center gap-3 rounded-lg border-2 p-4 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-brand ${
                  checked ? "border-brand bg-brand-soft" : "border-line bg-surface hover:border-muted"
                }`}
              >
                <input
                  type="radio"
                  id={i === 0 ? "industry" : undefined}
                  name="industry"
                  value={ind}
                  checked={checked}
                  onChange={() => onChange({ industry: ind, presetId: null })}
                  className="sr-only"
                />
                <Icon aria-hidden="true" className={`size-6 shrink-0 ${checked ? "text-brand" : "text-muted"}`} />
                <span className="min-w-0">
                  <span className="block font-bold text-ink">{INDUSTRY_LABELS[ind]}</span>
                  <span className="block text-sm break-keep text-muted">{EXAMPLES[ind]}</span>
                </span>
              </label>
            );
          })}
        </div>
        <ErrorText id="industry-error" message={errors.industry} />
      </fieldset>

      <div className="grid gap-6 sm:grid-cols-2">
        <TextInput
          id="name"
          label="가게 이름"
          required
          maxLength={50}
          autoComplete="organization"
          value={draft.name}
          error={errors.name}
          onChange={(e) => onChange({ name: e.target.value })}
        />
        <Field id="region" label="가게가 있는 시군" required error={errors.region}>
          <select
            id="region"
            className={editorInputClass}
            value={draft.region}
            aria-required
            {...errorProps("region", errors.region)}
            onChange={(e) => onChange({ region: e.target.value as Region | "" })}
          >
            <option value="">골라 주세요</option>
            {GANGWON_REGIONS.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </Field>
      </div>

      <TextInput
        id="tagline"
        label="한 줄 소개"
        required
        maxLength={60}
        hint="홈페이지 첫 화면에 크게 나와요. 60자까지 쓸 수 있어요."
        value={draft.tagline}
        error={errors.tagline}
        onChange={(e) => onChange({ tagline: e.target.value })}
      />
    </div>
  );
}
