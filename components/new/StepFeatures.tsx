"use client";

import { FEATURE_KEYS } from "@/lib/design-schema";
import type { FieldErrors, FormState } from "@/lib/ui/form-state";
import { FEATURE_INFO } from "@/lib/ui/labels";
import { ErrorText, Field, errorProps, inputClass } from "@/components/ui/fields";

type Props = {
  state: FormState;
  errors: FieldErrors;
  update: (patch: Partial<FormState>) => void;
};

export function StepFeatures({ state, errors, update }: Props) {
  const toggle = (key: FormState["features"][number]) =>
    update({
      features: state.features.includes(key)
        ? state.features.filter((f) => f !== key)
        : FEATURE_KEYS.filter((f) => f === key || state.features.includes(f)),
    });

  return (
    <div className="space-y-5">
      <fieldset className="min-w-0" {...errorProps("features", errors.features)}>
        <legend className="mb-1 text-sm font-semibold text-slate-800">
          필요한 기능<span className="ml-1 text-red-600">*</span>
        </legend>
        <p className="mb-3 text-sm text-slate-500">홈페이지에 넣고 싶은 기능을 1개 이상 골라 주세요.</p>
        <div className="grid gap-3 sm:grid-cols-2">
          {FEATURE_KEYS.map((key) => {
            const checked = state.features.includes(key);
            return (
              <label
                key={key}
                className={`flex min-w-0 cursor-pointer items-start gap-3 rounded-xl border p-4 transition-colors ${
                  checked ? "border-blue-600 bg-blue-50" : "border-slate-300 bg-white hover:bg-slate-50"
                }`}
              >
                <input
                  type="checkbox"
                  className="mt-1 h-4 w-4 shrink-0 accent-blue-600"
                  checked={checked}
                  onChange={() => toggle(key)}
                />
                <span className="min-w-0">
                  <span className="block font-semibold text-slate-900">{FEATURE_INFO[key].label}</span>
                  <span className="block text-sm text-slate-600">{FEATURE_INFO[key].description}</span>
                </span>
              </label>
            );
          })}
        </div>
        <ErrorText id="features-error" message={errors.features} />
      </fieldset>

      <Field
        id="extraRequests"
        label="추가 요청"
        hint="목록에 없는 바람이 있으면 적어 주세요. (500자 이내)"
        error={errors.extraRequests}
      >
        <textarea
          id="extraRequests"
          className={`${inputClass} min-h-24`}
          value={state.extraRequests}
          maxLength={500}
          onChange={(e) => update({ extraRequests: e.target.value })}
          {...errorProps("extraRequests", errors.extraRequests)}
        />
      </Field>
    </div>
  );
}
