"use client";

import { Plus, X } from "lucide-react";
import type { FieldErrors, FormState } from "@/lib/ui/form-state";
import { ErrorText, Field, errorProps, inputClass } from "@/components/ui/fields";
import { FieldGroup, addRowClass, removeRowClass } from "./FieldGroup";

type Props = {
  state: FormState;
  errors: FieldErrors;
  update: (patch: Partial<FormState>) => void;
};

const MAX_REFERENCES = 3;

export function StepDesign({ state, errors, update }: Props) {
  const setUrl = (index: number, value: string) =>
    update({ referenceUrls: state.referenceUrls.map((u, i) => (i === index ? value : u)) });

  return (
    <div className="space-y-6">
      <FieldGroup title="디자인" description="분위기와 대표 색상은 홈페이지 테마(site.config.json)에 들어갑니다.">
        <Field id="mood" label="원하는 분위기" error={errors["designPreference.mood"]}>
          <input
            id="mood"
            className={inputClass}
            placeholder="예: 밝고 시원한 바다 느낌"
            value={state.mood}
            maxLength={100}
            onChange={(e) => update({ mood: e.target.value })}
            {...errorProps("mood", errors["designPreference.mood"])}
          />
        </Field>

        <fieldset className="min-w-0">
          <legend className="mb-1 text-sm font-semibold text-ink">대표 색상</legend>
          <label className="mb-2 flex items-center gap-2 text-sm text-ink">
            <input
              type="checkbox"
              className="h-4 w-4 accent-brand"
              checked={state.useColor}
              onChange={(e) => update({ useColor: e.target.checked })}
            />
            대표 색상을 직접 고를게요
          </label>
          {state.useColor && (
            <div className="flex items-center gap-4">
              <input
                id="primaryColor"
                type="color"
                aria-label="대표 색상"
                className="h-10 w-16 cursor-pointer rounded-lg border border-line bg-surface p-1"
                value={state.primaryColor}
                onChange={(e) => update({ primaryColor: e.target.value })}
              />
              <span className="font-mono text-sm text-muted">{state.primaryColor}</span>
            </div>
          )}
          <ErrorText id="primaryColor-error" message={errors["designPreference.primaryColor"]} />
        </fieldset>
      </FieldGroup>

      <FieldGroup
        title="참고하고 싶은 사이트"
        description={`마음에 드는 사이트를 최대 ${MAX_REFERENCES}개까지 넣어 주세요. 구성과 분위기만 참고하고 문구는 가져오지 않습니다.`}
      >
        <fieldset className="min-w-0">
          <legend className="sr-only">참고 사이트 주소</legend>
          <ul className="space-y-2">
            {state.referenceUrls.map((url, i) => (
              <li key={i} className="min-w-0">
                <div className="flex min-w-0 gap-2">
                  <input
                    id={`ref-${i}`}
                    type="url"
                    aria-label={`참고 사이트 ${i + 1}`}
                    className={inputClass}
                    placeholder="https://"
                    value={url}
                    onChange={(e) => setUrl(i, e.target.value)}
                    {...errorProps(`ref-${i}`, errors[`referenceUrls.${i}`])}
                  />
                  {state.referenceUrls.length > 1 && (
                    <button
                      type="button"
                      className={removeRowClass}
                      onClick={() => update({ referenceUrls: state.referenceUrls.filter((_, j) => j !== i) })}
                    >
                      <X size={16} aria-hidden="true" />
                      <span className="sr-only">참고 사이트 {i + 1} 삭제</span>
                    </button>
                  )}
                </div>
                <ErrorText id={`ref-${i}-error`} message={errors[`referenceUrls.${i}`]} />
              </li>
            ))}
          </ul>
          {state.referenceUrls.length < MAX_REFERENCES && (
            <button
              type="button"
              className={addRowClass}
              onClick={() => update({ referenceUrls: [...state.referenceUrls, ""] })}
            >
              <Plus size={16} aria-hidden="true" /> 사이트 추가
            </button>
          )}
          <ErrorText id="referenceUrls-error" message={errors.referenceUrls} />
        </fieldset>
      </FieldGroup>
    </div>
  );
}
