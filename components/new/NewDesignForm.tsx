"use client";

import { ArrowLeft, ArrowRight, Sparkles, Wand2 } from "lucide-react";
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
import { SitePreview } from "@/components/preview/SitePreview";
import type { PreviewInput } from "@/components/preview/preview-model";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { PreviewSheet } from "./PreviewSheet";
import { ProgressPanel } from "./ProgressPanel";
import { StepBusiness } from "./StepBusiness";
import { StepDesign } from "./StepDesign";
import { StepFeatures } from "./StepFeatures";
import { StepIndicator } from "./StepIndicator";

const STEPS = ["업체 정보", "필요 기능", "디자인·참고"] as const;

type Phase = { kind: "editing" } | { kind: "running" } | { kind: "failed"; messages: string[] };

const errorsForSteps = (errors: FieldErrors, upTo: number) =>
  Object.fromEntries(Object.entries(errors).filter(([key]) => stepOfField(key) <= upTo));

/** 미리보기에 넘길 값. 검증 전 입력도 그대로 보여준다. */
function toPreviewInput(s: FormState): PreviewInput {
  return {
    businessName: s.businessName,
    description: s.description,
    features: s.features,
    coreInfo: { address: s.address, phone: s.phone, hours: s.hours, priceItems: s.priceItems },
    designPreference: { primaryColor: s.useColor ? s.primaryColor : undefined },
  };
}

export function NewDesignForm() {
  const router = useRouter();
  const [state, setState] = useState<FormState>(EMPTY_FORM);
  const [step, setStep] = useState(0);
  const [checkedUpTo, setCheckedUpTo] = useState(-1);
  const [serverErrors, setServerErrors] = useState<FieldErrors>({});
  const [phase, setPhase] = useState<Phase>({ kind: "editing" });
  const [stages, setStages] = useState<StageState>(INITIAL_STAGES);

  const validation = useMemo(() => validateForm(state), [state]);
  const previewInput = useMemo(() => toPreviewInput(state), [state]);
  const clientErrors = validation.ok ? {} : validation.errors;
  const errors = { ...serverErrors, ...errorsForSteps(clientErrors, checkedUpTo) };
  const stepHasErrors = Object.keys(errors).some((key) => stepOfField(key) === step);
  const running = phase.kind === "running";
  const isLast = step === STEPS.length - 1;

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

  return (
    <div className="grid gap-8 lg:grid-cols-12">
      <div className="min-w-0 space-y-4 lg:col-span-7">
        {phase.kind !== "editing" && (
          <Card as="section" className="p-4 sm:p-6">
            <h2 className="mb-4 text-base font-bold text-ink">
              {running ? "설계를 만들고 있어요" : "설계를 만들지 못했어요"}
            </h2>
            <ProgressPanel stages={stages} />
            {running && <p className="mt-4 text-sm text-muted">AI가 설계를 만드는 데 1분 가까이 걸릴 수 있어요.</p>}
            {phase.kind === "failed" && (
              <div className="mt-4 space-y-4">
                <ul className="list-disc space-y-1 rounded-lg bg-danger/10 p-4 pl-8 text-sm text-danger">
                  {phase.messages.slice(0, 10).map((m, i) => (
                    <li key={i} className="break-words">
                      {m}
                    </li>
                  ))}
                </ul>
                <div className="flex flex-wrap gap-2">
                  <Button onClick={handleSubmit}>다시 시도</Button>
                  <Button variant="secondary" onClick={() => setPhase({ kind: "editing" })}>
                    입력 고치기
                  </Button>
                </div>
              </div>
            )}
          </Card>
        )}

        <form
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            if (running) return;
            if (!isLast) handleNext();
            else void handleSubmit();
          }}
        >
          <Card className="p-4 sm:p-8">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
              <div className="min-w-0 flex-1">
                <StepIndicator steps={STEPS} current={step} onSelect={(i) => !running && goTo(i)} />
              </div>
              <Button variant="ghost" onClick={fillSample} disabled={running}>
                <Wand2 size={16} aria-hidden="true" /> 샘플로 채우기
              </Button>
            </div>

            <h2 className="mb-6 text-xl font-bold text-ink">
              {step + 1}단계. {STEPS[step]}
            </h2>

            {stepHasErrors && (
              <p role="alert" className="mb-6 rounded-lg bg-danger/10 p-4 text-sm text-danger">
                입력하지 않았거나 잘못된 항목이 있어요. 빨간 글씨를 확인해 주세요.
              </p>
            )}

            <fieldset disabled={running} className="min-w-0">
              <legend className="sr-only">{STEPS[step]}</legend>
              {step === 0 && <StepBusiness state={state} errors={errors} update={update} />}
              {step === 1 && <StepFeatures state={state} errors={errors} update={update} />}
              {step === 2 && <StepDesign state={state} errors={errors} update={update} />}
            </fieldset>
          </Card>

          <div className="sticky bottom-0 z-10 -mx-4 mt-4 border-t border-line bg-surface/95 px-4 py-4 backdrop-blur sm:mx-0 sm:rounded-card sm:border sm:shadow-card">
            <div className="flex items-center justify-between gap-2">
              {step > 0 ? (
                <Button variant="secondary" onClick={() => goTo(step - 1)} disabled={running}>
                  <ArrowLeft size={16} aria-hidden="true" /> 이전
                </Button>
              ) : (
                <span className="w-16" />
              )}
              <p className="min-w-0 truncate text-center text-sm text-muted">
                <span className="font-semibold text-ink tabular-nums">
                  {step + 1} / {STEPS.length}
                </span>{" "}
                {STEPS[step]}
              </p>
              <Button type="submit" disabled={running}>
                {isLast ? (
                  <>
                    <Sparkles size={16} aria-hidden="true" /> 설계 만들기
                  </>
                ) : (
                  <>
                    다음 <ArrowRight size={16} aria-hidden="true" />
                  </>
                )}
              </Button>
            </div>
          </div>
        </form>

        <PreviewSheet input={previewInput} />
      </div>

      <aside className="hidden min-w-0 lg:col-span-5 lg:block" aria-label="사이트 미리보기">
        <div className="sticky top-[88px]">
          <SitePreview input={previewInput} bodyClassName="max-h-[calc(100svh-200px)]" />
        </div>
      </aside>
    </div>
  );
}
