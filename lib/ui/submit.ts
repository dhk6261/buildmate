import {
  BuildDesignSchema,
  ReferenceAnalysisSchema,
  validateDesignIntegrity,
  type BusinessInput,
  type ReferenceAnalysis,
} from "@/lib/design-schema";
import { z } from "zod";
import { fromServerFieldErrors, type FieldErrors } from "./form-state";
import type { StoredResult } from "./session";

export type StageKey = "references" | "generate" | "validate";
export type StageStatus = "pending" | "active" | "done" | "skipped" | "error";
export type StageState = Record<StageKey, { status: StageStatus; note?: string }>;

export const STAGE_LABELS: Record<StageKey, string> = {
  references: "참고 사이트 읽는 중",
  generate: "설계 생성 중",
  validate: "검증 중",
};

export const INITIAL_STAGES: StageState = {
  references: { status: "pending" },
  generate: { status: "pending" },
  validate: { status: "pending" },
};

export type PipelineResult =
  | { ok: true; result: StoredResult }
  | { ok: false; kind: "fields"; errors: FieldErrors }
  | { ok: false; kind: "failed"; messages: string[] };

type OnStage = (key: StageKey, status: StageStatus, note?: string) => void;

const GenerateResponseSchema = z.object({
  ok: z.boolean(),
  design: z.unknown().optional(),
  errors: z.array(z.string()).optional(),
  attempts: z.number(),
  usage: z.object({ inputTokens: z.number(), outputTokens: z.number() }),
  elapsedMs: z.number(),
});

async function postJson(url: string, body: unknown): Promise<{ status: number; data: unknown }> {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  let data: unknown = null;
  try {
    data = await res.json();
  } catch {
    data = null;
  }
  return { status: res.status, data };
}

async function readReferences(urls: string[]): Promise<{ references: ReferenceAnalysis[]; error?: string }> {
  try {
    const { status, data } = await postJson("/api/analyze-url", { urls });
    const parsed = z.array(ReferenceAnalysisSchema).safeParse(data);
    if (status === 200 && parsed.success) return { references: parsed.data };
  } catch {
    // 네트워크 오류는 아래 안내로 처리한다.
  }
  return { references: [], error: "참고 사이트를 읽지 못해 직접 입력한 정보로 설계했습니다." };
}

/** 참고 URL 분석 → 설계 생성 → 결과 검증을 차례로 실행한다. */
export async function runDesignPipeline(input: BusinessInput, onStage: OnStage): Promise<PipelineResult> {
  const startedAt = performance.now();

  let references: ReferenceAnalysis[] = [];
  let referenceError: string | undefined;
  if (input.referenceUrls.length === 0) {
    onStage("references", "skipped", "참고 사이트 없음");
  } else {
    onStage("references", "active");
    const read = await readReferences(input.referenceUrls);
    references = read.references;
    referenceError = read.error;
    const okCount = references.filter((r) => r.status === "ok").length;
    onStage("references", "done", read.error ?? `${input.referenceUrls.length}개 중 ${okCount}개 읽음`);
  }

  onStage("generate", "active");
  let response: { status: number; data: unknown };
  try {
    response = await postJson("/api/generate-design", { input, references });
  } catch {
    onStage("generate", "error");
    return { ok: false, kind: "failed", messages: ["서버에 연결하지 못했습니다. 인터넷 연결을 확인해 주세요."] };
  }
  if (response.status === 400) {
    onStage("generate", "error");
    const fieldErrors = (response.data as { fieldErrors?: Record<string, string[]> } | null)?.fieldErrors;
    if (fieldErrors) return { ok: false, kind: "fields", errors: fromServerFieldErrors(fieldErrors) };
    return { ok: false, kind: "failed", messages: ["입력값을 서버에서 확인하지 못했습니다."] };
  }
  const generated = GenerateResponseSchema.safeParse(response.data);
  if (!generated.success || !generated.data.ok) {
    onStage("generate", "error");
    const messages = generated.success ? (generated.data.errors ?? []) : [];
    return { ok: false, kind: "failed", messages: messages.length ? messages : ["설계를 생성하지 못했습니다."] };
  }
  onStage("generate", "done", generated.data.attempts === 0 ? "데모 모드 샘플" : `${generated.data.attempts}회 시도`);

  onStage("validate", "active");
  const design = BuildDesignSchema.safeParse(generated.data.design);
  const integrity = design.success ? validateDesignIntegrity(design.data) : [];
  if (!design.success || integrity.length > 0) {
    onStage("validate", "error");
    const messages = design.success ? integrity : design.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`);
    return { ok: false, kind: "failed", messages };
  }
  onStage("validate", "done", "형식·일관성 검사 통과");

  return {
    ok: true,
    result: {
      saveId: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
      input,
      references,
      referenceError,
      design: design.data,
      meta: {
        attempts: generated.data.attempts,
        usage: generated.data.usage,
        elapsedMs: generated.data.elapsedMs,
        clientElapsedMs: Math.round(performance.now() - startedAt),
      },
    },
  };
}
