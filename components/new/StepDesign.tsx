"use client";

import type { FieldErrors, FormState } from "@/lib/ui/form-state";
import { ErrorText, Field, errorProps, inputClass } from "@/components/ui/fields";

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
    <div className="space-y-5">
      <Field
        id="mood"
        label="원하는 분위기"
        hint="예: 밝고 시원한 바다 느낌, 따뜻한 원목 느낌"
        error={errors["designPreference.mood"]}
      >
        <input
          id="mood"
          className={inputClass}
          value={state.mood}
          maxLength={100}
          onChange={(e) => update({ mood: e.target.value })}
          {...errorProps("mood", errors["designPreference.mood"])}
        />
      </Field>

      <fieldset className="min-w-0">
        <legend className="mb-1 text-sm font-semibold text-slate-800">대표 색상</legend>
        <label className="mb-2 flex items-center gap-2 text-sm text-slate-700">
          <input
            type="checkbox"
            className="h-4 w-4 accent-blue-600"
            checked={state.useColor}
            onChange={(e) => update({ useColor: e.target.checked })}
          />
          대표 색상을 직접 고를게요
        </label>
        {state.useColor && (
          <div className="flex items-center gap-3">
            <input
              id="primaryColor"
              type="color"
              aria-label="대표 색상"
              className="h-11 w-16 cursor-pointer rounded-lg border border-slate-300 bg-white p-1"
              value={state.primaryColor}
              onChange={(e) => update({ primaryColor: e.target.value })}
            />
            <span className="font-mono text-sm text-slate-700">{state.primaryColor}</span>
          </div>
        )}
        <ErrorText id="primaryColor-error" message={errors["designPreference.primaryColor"]} />
      </fieldset>

      <fieldset className="min-w-0">
        <legend className="mb-1 text-sm font-semibold text-slate-800">참고하고 싶은 사이트</legend>
        <p className="mb-2 text-sm text-slate-500">
          마음에 드는 사이트 주소를 최대 {MAX_REFERENCES}개까지 넣어 주세요. 구성과 분위기만 참고하고 문구는 가져오지
          않습니다.
        </p>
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
                    className="shrink-0 rounded-lg border border-slate-300 px-3 text-sm text-slate-700 hover:bg-slate-100"
                    onClick={() => update({ referenceUrls: state.referenceUrls.filter((_, j) => j !== i) })}
                  >
                    삭제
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
            className="mt-2 rounded-lg border border-dashed border-slate-400 px-3 py-2 text-sm text-slate-700 hover:bg-slate-100"
            onClick={() => update({ referenceUrls: [...state.referenceUrls, ""] })}
          >
            + 사이트 추가
          </button>
        )}
        <ErrorText id="referenceUrls-error" message={errors.referenceUrls} />
      </fieldset>
    </div>
  );
}
