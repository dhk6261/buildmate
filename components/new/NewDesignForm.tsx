"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { gangneungCafeInput } from "@/lib/samples/gangneung-cafe";
import {
  EMPTY_FORM,
  fromBusinessInput,
  stepOfField,
  validateForm,
  type FieldErrors,
  type FormState,
} from "@/lib/ui/form-state";
import { saveResult } from "@/lib/ui/session";
import { INITIAL_STAGES, runDesignPipeline, type StageState } from "@/lib/ui/submit";
import { ProgressPanel } from "./ProgressPanel";
import { StepBusiness } from "./StepBusiness";
import { StepDesign } from "./StepDesign";
import { StepFeatures } from "./StepFeatures";

const STEPS = ["업체 정보", "필요한 기능", "디자인·참고"] as const;

type Phase = { kind: "editing" } | { kind: "running" } | { kind: "failed"; messages: string[] };

const errorsForSteps = (errors: FieldErrors, upTo: number) =>
  Object.fromEntries(Object.entries(errors).filter(([key]) => stepOfField(key) <= upTo));

export function NewDesignForm() {
  const router = useRouter();
  const [state, setState] = useState<FormState>(EMPTY_FORM);
  const [step, setStep] = useState(0);
  const [checkedUpTo, setCheckedUpTo] = useState(-1);
  const [serverErrors, setServerErrors] = useState<FieldErrors>({});
  const [phase, setPhase] = useState<Phase>({ kind: "editing" });
  const [stages, setStages] = useState<StageState>(INITIAL_STAGES);

  const validation = useMemo(() => validateForm(state), [state]);
  const clientErrors = validation.ok ? {} : validation.errors;
  const errors = { ...serverErrors, ...errorsForSteps(clientErrors, checkedUpTo) };
  const stepHasErrors = Object.keys(errors).some((key) => stepOfField(key) === step);

  const update = (patch: Partial<FormState>) => {
    setState((prev) => ({ ...prev, ...patch }));
    setServerErrors({});
  };

  const goTo = (next: number) => {
    setStep(next);
    window.scrollTo({ top: 0 });
  };

  const handleNext = () => {
    setCheckedUpTo((c) => Math.max(c, step));
    const hasErrors = Object.keys(clientErrors).some((key) => stepOfField(key) === step);
    if (!hasErrors) goTo(step + 1);
  };

  const fillSample = () => {
    setState(fromBusinessInput(gangneungCafeInput));
    setServerErrors({});
    setCheckedUpTo(-1);
  };

  const handleSubmit = async () => {
    setCheckedUpTo(STEPS.length - 1);
    if (!validation.ok) {
      const firstStep = Math.min(...Object.keys(validation.errors).map(stepOfField));
      goTo(firstStep);
      return;
    }
    setStages(INITIAL_STAGES);
    setPhase({ kind: "running" });
    window.scrollTo({ top: 0 });
    const result = await runDesignPipeline(validation.input, (key, status, note) =>
      setStages((prev) => ({ ...prev, [key]: { status, note } })),
    );
    if (result.ok) {
      saveResult(result.result);
      router.push("/result");
      return;
    }
    if (result.kind === "fields") {
      setServerErrors(result.errors);
      setPhase({ kind: "editing" });
      goTo(Math.min(...Object.keys(result.errors).map(stepOfField)));
      return;
    }
    setPhase({ kind: "failed", messages: result.messages });
  };

  if (phase.kind !== "editing") {
    return (
      <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-8">
        <h2 className="mb-5 text-xl font-bold text-slate-900">
          {phase.kind === "running" ? "설계를 만들고 있어요" : "설계를 만들지 못했어요"}
        </h2>
        <ProgressPanel stages={stages} />
        {phase.kind === "running" && (
          <p className="mt-5 text-sm text-slate-600">AI가 설계를 만드는 데 1분 가까이 걸릴 수 있어요.</p>
        )}
        {phase.kind === "failed" && (
          <div className="mt-6 space-y-4">
            <ul className="list-disc space-y-1 rounded-lg bg-red-50 p-4 pl-8 text-sm text-red-700">
              {phase.messages.slice(0, 10).map((m, i) => (
                <li key={i} className="break-words">
                  {m}
                </li>
              ))}
            </ul>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                className="rounded-lg bg-blue-600 px-4 py-2 font-semibold text-white hover:bg-blue-700"
                onClick={handleSubmit}
              >
                다시 시도
              </button>
              <button
                type="button"
                className="rounded-lg border border-slate-300 px-4 py-2 font-semibold text-slate-700 hover:bg-slate-100"
                onClick={() => setPhase({ kind: "editing" })}
              >
                입력 고치기
              </button>
            </div>
          </div>
        )}
      </section>
    );
  }

  return (
    <form
      noValidate
      className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-8"
      onSubmit={(e) => {
        e.preventDefault();
        if (step < STEPS.length - 1) handleNext();
        else void handleSubmit();
      }}
    >
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <ol className="flex min-w-0 flex-wrap gap-x-4 gap-y-1 text-sm">
          {STEPS.map((label, i) => (
            <li
              key={label}
              aria-current={i === step ? "step" : undefined}
              className={i === step ? "font-bold text-blue-700" : "text-slate-500"}
            >
              {i + 1}. {label}
            </li>
          ))}
        </ol>
        <button
          type="button"
          className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm text-slate-700 hover:bg-slate-100"
          onClick={fillSample}
        >
          샘플로 채우기
        </button>
      </div>

      <h2 className="mb-5 text-xl font-bold text-slate-900">
        {step + 1}단계. {STEPS[step]}
      </h2>

      {stepHasErrors && (
        <p role="alert" className="mb-5 rounded-lg bg-red-50 p-3 text-sm text-red-700">
          입력하지 않았거나 잘못된 항목이 있어요. 빨간 글씨를 확인해 주세요.
        </p>
      )}

      {step === 0 && <StepBusiness state={state} errors={errors} update={update} />}
      {step === 1 && <StepFeatures state={state} errors={errors} update={update} />}
      {step === 2 && <StepDesign state={state} errors={errors} update={update} />}

      <div className="mt-8 flex justify-between gap-3">
        {step > 0 ? (
          <button
            type="button"
            className="rounded-lg border border-slate-300 px-4 py-2 font-semibold text-slate-700 hover:bg-slate-100"
            onClick={() => goTo(step - 1)}
          >
            이전
          </button>
        ) : (
          <span />
        )}
        <button type="submit" className="rounded-lg bg-blue-600 px-5 py-2 font-semibold text-white hover:bg-blue-700">
          {step < STEPS.length - 1 ? "다음" : "설계 만들기"}
        </button>
      </div>
    </form>
  );
}
