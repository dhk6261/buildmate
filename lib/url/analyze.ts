import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { z } from "zod";
import { ReferenceAnalysisSchema, SECTION_TYPES, type ReferenceAnalysis } from "@/lib/design-schema";
import { getServerEnv } from "@/lib/env";
import { fetchPage } from "./fetch-page";
import { extractPage, normalizeHex, type ExtractedPage } from "./extract";
import { buildRuleBasedAnalysis } from "./rule-based";

const TOOL_NAME = "submit_reference_analysis";

const analysisTool: Anthropic.Tool = {
  name: TOOL_NAME,
  description: "참고 웹사이트를 분석한 결과를 제출한다. 반드시 이 도구로만 답한다.",
  input_schema: z.toJSONSchema(ReferenceAnalysisSchema) as Anthropic.Tool.InputSchema,
};

const SYSTEM_PROMPT = `너는 소상공인 웹사이트 구축을 돕는 분석가다. 사용자가 참고하라고 준 웹사이트에서 추출한 정보를 보고, 새 사이트 설계에 참고할 점을 정리한다.
- navItems: 사이트의 주요 메뉴 이름. 추출된 링크 중 로그인·장바구니·언어 전환 같은 보조 링크는 뺀다. 최대 20개.
- detectedSections: 페이지에서 확인되는 섹션을 허용된 값 중에서만 고른다. 근거가 없으면 넣지 않는다.
- toneKeywords: 사이트의 분위기를 나타내는 한국어 키워드 최대 5개.
- colorHints: 추출된 색상 중 브랜드 색으로 보이는 #RRGGBB 최대 5개. 흰색·검정·회색만 있으면 빈 배열로 둔다.
- notes: 새 사이트에 참고할 만한 구성·특징을 한국어 300자 이내로 쓴다.
- url은 주어진 값을 그대로, status는 "ok"로 쓴다.
추출 정보에 없는 내용은 지어내지 않는다.`;

let client: Anthropic | undefined;
function getClient(apiKey: string): Anthropic {
  client ??= new Anthropic({ apiKey, timeout: 40_000, maxRetries: 1 });
  return client;
}

function emptyAnalysis(
  url: string,
  status: Exclude<ReferenceAnalysis["status"], "ok">,
  notes: string,
  title?: string,
): ReferenceAnalysis {
  return ReferenceAnalysisSchema.parse({
    url,
    status,
    title,
    navItems: [],
    detectedSections: [],
    toneKeywords: [],
    colorHints: [],
    notes: notes.slice(0, 300),
  });
}

/** 모델 출력의 사소한 초과(길이·개수)를 정리한 뒤 스키마로 검증한다. */
function normalizeModelOutput(raw: unknown, url: string): ReferenceAnalysis {
  const input = (typeof raw === "object" && raw !== null ? raw : {}) as Record<string, unknown>;
  const strings = (v: unknown) => (Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : []);
  const sections = new Set<string>(SECTION_TYPES);
  return ReferenceAnalysisSchema.parse({
    url,
    status: "ok",
    title: typeof input.title === "string" && input.title ? input.title : undefined,
    navItems: strings(input.navItems).slice(0, 20),
    detectedSections: [...new Set(strings(input.detectedSections).filter((s) => sections.has(s)))],
    toneKeywords: strings(input.toneKeywords).slice(0, 5),
    colorHints: [...new Set(strings(input.colorHints).map((c) => normalizeHex(c)).filter((c) => c !== null))].slice(0, 5),
    notes: typeof input.notes === "string" ? input.notes.slice(0, 300) : "",
  });
}

function buildUserMessage(url: string, page: ExtractedPage): string {
  return JSON.stringify(
    {
      url,
      title: page.title,
      metaDescription: page.description,
      themeColor: page.themeColor,
      navLinks: page.navLinks,
      headings: page.headings,
      colors: page.colors,
      bodyText: page.bodyText,
    },
    null,
    2,
  );
}

async function callModel(apiKey: string, model: string, url: string, page: ExtractedPage) {
  const base = {
    model,
    max_tokens: 2048,
    system: SYSTEM_PROMPT,
    tools: [analysisTool],
    messages: [{ role: "user" as const, content: buildUserMessage(url, page) }],
  };
  const anthropic = getClient(apiKey);
  try {
    // 도구 호출을 강제한다. 강제 호출은 thinking과 함께 쓸 수 없어 끈다.
    return await anthropic.messages.create({
      ...base,
      thinking: { type: "disabled" },
      tool_choice: { type: "tool", name: TOOL_NAME },
    });
  } catch (err) {
    // 강제 tool_choice를 지원하지 않는 모델(Sonnet 5.5 등)로 바뀐 경우 auto로 다시 요청한다.
    if (!(err instanceof Anthropic.BadRequestError)) throw err;
    return anthropic.messages.create({ ...base, tool_choice: { type: "auto" } });
  }
}

async function analyzeWithModel(
  apiKey: string,
  model: string,
  url: string,
  page: ExtractedPage,
): Promise<ReferenceAnalysis> {
  const response = await callModel(apiKey, model, url, page);
  if (response.stop_reason === "refusal") throw new Error("모델이 분석을 거절했습니다");
  const toolUse = response.content.find(
    (b): b is Anthropic.ToolUseBlock => b.type === "tool_use" && b.name === TOOL_NAME,
  );
  if (!toolUse) throw new Error(`도구 호출 없음 (stop_reason: ${response.stop_reason})`);
  return normalizeModelOutput(toolUse.input, url);
}

function describeLlmError(err: unknown): string {
  if (err instanceof Anthropic.RateLimitError) return "요청 한도 초과";
  if (err instanceof Anthropic.AuthenticationError) return "API 키 인증 실패";
  if (err instanceof Anthropic.APIConnectionError) return "API 연결 실패";
  if (err instanceof Anthropic.APIError) return `API 오류 ${err.status ?? ""}`.trim();
  if (err instanceof z.ZodError) return "모델 출력이 스키마와 맞지 않음";
  return err instanceof Error ? err.message : "알 수 없는 오류";
}

/** 참고 URL 하나를 읽어 ReferenceAnalysis로 요약한다. 예외를 던지지 않는다. */
export async function analyzeUrl(url: string): Promise<ReferenceAnalysis> {
  const fetched = await fetchPage(url);
  if (!fetched.ok) return emptyAnalysis(url, fetched.status, fetched.reason);

  const page = extractPage(fetched.html);
  if (page.status === "js_rendered") {
    return emptyAnalysis(
      url,
      "js_rendered",
      `본문 텍스트가 ${page.bodyTextLength}자뿐이라 자바스크립트로 그려지는 페이지로 판단했습니다. 서버에서 내용을 읽을 수 없습니다.`,
      page.title,
    );
  }

  const env = getServerEnv();
  const truncatedNote = fetched.truncated ? " (응답이 1MB를 넘어 앞부분만 분석)" : "";
  if (!env.ANTHROPIC_API_KEY) {
    return buildRuleBasedAnalysis(url, page, `데모 모드: 추출 결과만으로 만든 규칙 기반 분석입니다.${truncatedNote}`);
  }
  try {
    return await analyzeWithModel(env.ANTHROPIC_API_KEY, env.ANTHROPIC_MODEL_LIGHT, url, page);
  } catch (err) {
    return buildRuleBasedAnalysis(
      url,
      page,
      `AI 분석에 실패해(${describeLlmError(err)}) 규칙 기반으로 분석했습니다.${truncatedNote}`,
    );
  }
}
