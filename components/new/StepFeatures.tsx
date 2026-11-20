"use client";

import {
  CalendarDays,
  Check,
  Images,
  LayoutDashboard,
  MapPin,
  Megaphone,
  MessageSquare,
  Star,
  UtensilsCrossed,
  type LucideIcon,
} from "lucide-react";
import { FEATURE_KEYS } from "@/lib/design-schema";
import type { FeatureKey, FieldErrors, FormState } from "@/lib/ui/form-state";
import { FEATURE_INFO } from "@/lib/ui/labels";
import { ErrorText, Field, errorProps, inputClass } from "@/components/ui/fields";
import { FieldGroup } from "./FieldGroup";

type Props = {
  state: FormState;
  errors: FieldErrors;
  update: (patch: Partial<FormState>) => void;
};

const FEATURE_ICONS: Record<FeatureKey, LucideIcon> = {
  reservation: CalendarDays,
  inquiry: MessageSquare,
  notice_board: Megaphone,
  menu_management: UtensilsCrossed,
  gallery_management: Images,
  map: MapPin,
  reviews: Star,
  admin_dashboard: LayoutDashboard,
};

export function StepFeatures({ state, errors, update }: Props) {
  const toggle = (key: FeatureKey) =>
    update({
      features: state.features.includes(key)
        ? state.features.filter((f) => f !== key)
        : FEATURE_KEYS.filter((f) => f === key || state.features.includes(f)),
    });

  return (
    <div className="space-y-6">
      <FieldGroup title="필요한 기능" description="고른 기능마다 홈페이지에 섹션이 하나씩 생깁니다. 1개 이상 골라 주세요.">
        <fieldset className="min-w-0" {...errorProps("features", errors.features)}>
          <legend className="sr-only">
            필요한 기능 (필수)
          </legend>
          <div className="grid gap-2 sm:grid-cols-2 sm:gap-4">
            {FEATURE_KEYS.map((key) => {
              const checked = state.features.includes(key);
              const Icon = FEATURE_ICONS[key];
              return (
                <label
                  key={key}
                  className={`relative flex min-w-0 cursor-pointer items-start gap-3 rounded-card border p-4 transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-brand/40 ${
                    checked ? "border-brand bg-brand-soft" : "border-line bg-surface hover:bg-canvas"
                  }`}
                >
                  <input type="checkbox" className="sr-only" checked={checked} onChange={() => toggle(key)} />
                  <span
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                      checked ? "bg-brand text-white" : "bg-canvas text-muted"
                    }`}
                  >
                    <Icon size={16} aria-hidden="true" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold text-ink">{FEATURE_INFO[key].label}</span>
                    <span className="block break-keep text-sm text-muted">{FEATURE_INFO[key].description}</span>
                  </span>
                  {checked && <Check size={16} className="shrink-0 text-brand" aria-hidden="true" />}
                </label>
              );
            })}
          </div>
          <ErrorText id="features-error" message={errors.features} />
        </fieldset>
      </FieldGroup>

      <FieldGroup title="추가 요청" description="목록에 없는 바람이 있으면 적어 주세요. 설계에 함께 반영합니다.">
        <Field id="extraRequests" label="추가 요청 (500자 이내)" error={errors.extraRequests}>
          <textarea
            id="extraRequests"
            className={`${inputClass} min-h-24`}
            value={state.extraRequests}
            maxLength={500}
            onChange={(e) => update({ extraRequests: e.target.value })}
            {...errorProps("extraRequests", errors.extraRequests)}
          />
        </Field>
      </FieldGroup>
    </div>
  );
}
