import { NextResponse } from "next/server";
import { z } from "zod";
import { BusinessInputSchema, ReferenceAnalysisSchema } from "@/lib/design-schema";
import { generateDesign } from "@/lib/design/generate";

export const runtime = "nodejs";
export const maxDuration = 60;

const koreanLocale = z.locales.ko().localeError;

/** 화면에 그대로 보여줄 수 있는 한국어 오류 메시지. 그 밖의 경우는 zod 한국어 로케일을 쓴다. */
function friendlyError(issue: z.core.$ZodRawIssue): string | undefined {
  if (issue.input === undefined) return "필수 항목입니다.";
  if (issue.code === "invalid_value") return "목록에 있는 값 중에서 선택해 주세요.";
  if (issue.code === "invalid_format" && issue.format === "url") return "올바른 URL을 입력해 주세요.";
  if (issue.code === "invalid_format" && issue.format === "regex") return "형식이 올바르지 않습니다.";
  if (issue.code === "too_small" && issue.origin === "string") return `${issue.minimum}자 이상 입력해 주세요.`;
  if (issue.code === "too_big" && issue.origin === "string") return `${issue.maximum}자 이하로 입력해 주세요.`;
  if (issue.code === "too_small" && issue.origin === "array") return `${issue.minimum}개 이상 선택해 주세요.`;
  if (issue.code === "too_big" && issue.origin === "array") return `${issue.maximum}개까지만 입력할 수 있습니다.`;
  const fallback = koreanLocale(issue);
  return typeof fallback === "string" ? fallback : fallback?.message;
}

const RequestSchema = z.object({
  input: BusinessInputSchema,
  references: z.array(ReferenceAnalysisSchema).max(3).default([]),
});

/** zod 오류를 "필드 경로 → 메시지 목록" 형태로 바꾼다. input 아래 필드는 접두어 없이 쓴다. */
function toFieldErrors(error: z.ZodError): Record<string, string[]> {
  const fieldErrors: Record<string, string[]> = {};
  for (const issue of error.issues) {
    const path = issue.path[0] === "input" ? issue.path.slice(1) : issue.path;
    const key = path.length > 0 ? path.join(".") : "(본문)";
    (fieldErrors[key] ??= []).push(issue.message);
  }
  return fieldErrors;
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "JSON 본문이 필요합니다." }, { status: 400 });
  }

  const parsed = RequestSchema.safeParse(body, { error: friendlyError });
  if (!parsed.success) {
    return NextResponse.json(
      { error: "입력값이 올바르지 않습니다.", fieldErrors: toFieldErrors(parsed.error) },
      { status: 400 },
    );
  }

  const result = await generateDesign(parsed.data.input, parsed.data.references);
  return NextResponse.json(result, { status: result.ok ? 200 : 502 });
}
