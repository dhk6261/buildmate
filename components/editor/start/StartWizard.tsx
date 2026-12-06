"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { getPreset } from "@/lib/presets";
import { draftToConfig, validateStep, type DraftErrors, type StartDraft } from "@/lib/editor/start";
import type { SiteConfig } from "@/lib/design-schema";
import { editorButton } from "../ui";
import { StepBusiness } from "./StepBusiness";
import { StepInfo } from "./StepInfo";
import { StepMood } from "./StepMood";

const STEPS = [
  { n: 1, title: "어떤 가게인가요?" },
  { n: 2, title: "분위기를 골라주세요" },
  { n: 3, title: "기본 정보" },
] as const;

type Props = {
  step: 1 | 2 | 3;
  draft: StartDraft;
  onDraft: (d: StartDraft) => void;
  onStep: (s: 1 | 2 | 3) => void;
  onDone: (config: SiteConfig, presetId: string) => void;
};

/** 시작 3단계. 단계마다 한 화면, 위에 진행 표시 */
export function StartWizard({ step, draft, onDraft, onStep, onDone }: Props) {
  const [errors, setErrors] = useState<DraftErrors>({});
  const heading = useRef<HTMLHeadingElement>(null);
  const firstRender = useRef(true);

  // 단계가 바뀌면 제목으로 초점을 옮겨 화면 읽기 프로그램이 새 단계를 읽게 한다
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    heading.current?.focus();
    window.scrollTo({ top: 0 });
  }, [step]);

  const change = (patch: Partial<StartDraft>) => {
    onDraft({ ...draft, ...patch });
    const keys = Object.keys(patch);
    if (keys.some((k) => errors[k])) setErrors((e) => Object.fromEntries(Object.entries(e).filter(([k]) => !keys.includes(k))));
  };

  const next = () => {
    const found = validateStep(step, draft);
    setErrors(found);
    if (Object.keys(found).length > 0) {
      // 첫 번째 잘못된 칸으로 이동
      const first = Object.keys(found)[0];
      requestAnimationFrame(() => document.getElementById(first)?.focus());
      return;
    }
    if (step < 3) {
      onStep((step + 1) as 2 | 3);
      return;
    }
    const preset = draft.presetId ? getPreset(draft.presetId) : undefined;
    if (!preset) {
      onStep(2);
      return;
    }
    onDone(draftToConfig(draft, preset), preset.id);
  };

  const current = STEPS[step - 1];
  return (
    <main className="mx-auto w-full max-w-4xl px-4 pt-6 pb-16 sm:px-6">
      <nav aria-label="진행 단계">
        <ol className="flex gap-2">
          {STEPS.map((s) => (
            <li key={s.n} className="flex-1" aria-current={s.n === step ? "step" : undefined}>
              <span className={`block h-1.5 rounded-full ${s.n <= step ? "bg-brand" : "bg-line"}`} />
              <span className={`mt-2 block text-xs font-semibold sm:text-sm ${s.n === step ? "text-brand" : "text-muted"}`}>
                {s.n}단계<span className="hidden sm:inline"> · {s.title}</span>
              </span>
            </li>
          ))}
        </ol>
      </nav>

      <h1 ref={heading} tabIndex={-1} className="mt-8 mb-6 text-2xl font-bold text-ink outline-none sm:text-3xl">
        {current.title}
      </h1>

      <form
        noValidate
        onKeyDown={(e) => {
          // 한글 입력 조합 중 Enter는 글자 확정용이므로 다음 단계로 넘기지 않는다
          if (e.key === "Enter" && (e.nativeEvent.isComposing || e.keyCode === 229)) e.preventDefault();
        }}
        onSubmit={(e) => {
          e.preventDefault();
          next();
        }}
      >
        {step === 1 && <StepBusiness draft={draft} errors={errors} onChange={change} />}
        {step === 2 && <StepMood draft={draft} errors={errors} onChange={change} />}
        {step === 3 && <StepInfo draft={draft} errors={errors} onChange={change} />}

        <div className="mt-10 flex flex-col-reverse gap-3 border-t border-line pt-6 sm:flex-row sm:justify-between">
          {step > 1 ? (
            <button type="button" className={editorButton.secondary} onClick={() => onStep((step - 1) as 1 | 2)}>
              <ArrowLeft aria-hidden="true" className="size-5" /> 이전
            </button>
          ) : (
            <span />
          )}
          <button type="submit" className={editorButton.primary}>
            {step === 3 ? "홈페이지 만들기" : "다음"} <ArrowRight aria-hidden="true" className="size-5" />
          </button>
        </div>
      </form>
    </main>
  );
}
