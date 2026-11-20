import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import {
  BuildDesignSchema,
  buildDesignJsonSchema,
  validateDesignIntegrity,
  type BuildDesign,
  type BusinessInput,
  type ReferenceAnalysis,
} from "@/lib/design-schema";
import { getServerEnv } from "@/lib/env";
import { gangneungCafeDesign } from "@/lib/samples/gangneung-cafe";
import { validateSectionContent } from "./section-content";
import { DESIGN_SYSTEM_PROMPT, DESIGN_TOOL_NAME, buildDesignUserPrompt, buildRetryPrompt } from "./prompt";

/** 라우트 maxDuration(60초) 안에 끝나도록 잡은 전체 시간 예산 */
const TOTAL_BUDGET_MS = 55_000;
/** 남은 시간이 이보다 적으면 재생성을 시도하지 않는다 */
const MIN_RETRY_BUDGET_MS = 15_000;
const MAX_TOKENS = 16_000;
const MAX_ATTEMPTS = 2;

export type GenerateDesignResult = {
  ok: boolean;
  design?: BuildDesign;
  errors?: string[];
  attempts: number;
  usage: { inputTokens: number; outputTokens: number };
  elapsedMs: number;
};

const designTool: Anthropic.Tool = {
  name: DESIGN_TOOL_NAME,
  description: "완성한 웹사이트 구축 설계(BuildDesign)를 제출한다.",
  input_schema: buildDesignJsonSchema as Anthropic.Tool.InputSchema,
};

/**
 * 도구 호출 방식. 강제 호출(forced)을 먼저 쓰고, 모델이 400으로 거부하면 다음 방식으로 내려간다.
 * - forced: tool_choice로 도구 강제. 강제 호출은 thinking과 함께 쓸 수 없어 끈다. (Haiku 5.5 등)
 * - auto_between_tools: 강제 호출과 thinking 끄기를 지원하지 않는 모델용. (Sonnet 5.5 등)
 * - auto: 위 두 방식을 모두 거부하는 모델용.
 */
type CallMode = "forced" | "auto_between_tools" | "auto";
const CALL_MODES: CallMode[] = ["forced", "auto_between_tools", "auto"];
const workingModeByModel = new Map<string, CallMode>();

function modeParams(mode: CallMode): Pick<Anthropic.MessageStreamParams, "tool_choice" | "thinking"> {
  if (mode === "forced") return { tool_choice: { type: "tool", name: DESIGN_TOOL_NAME }, thinking: { type: "disabled" } };
  if (mode === "auto_between_tools") return { tool_choice: { type: "auto" }, thinking: { type: "between_tools" } };
  return { tool_choice: { type: "auto" } };
}

async function callModel(
  client: Anthropic,
  model: string,
  messages: Anthropic.MessageParam[],
  deadline: number,
): Promise<Anthropic.Message> {
  const start = CALL_MODES.indexOf(workingModeByModel.get(model) ?? "forced");
  for (let i = start; i < CALL_MODES.length; i++) {
    const mode = CALL_MODES[i];
    const remaining = Math.max(1_000, deadline - Date.now());
    try {
      const message = await client.messages
        .stream(
          {
            model,
            max_tokens: MAX_TOKENS,
            system: DESIGN_SYSTEM_PROMPT,
            tools: [designTool],
            output_config: { effort: "low" },
            messages,
            ...modeParams(mode),
          },
          { timeout: remaining, signal: AbortSignal.timeout(remaining), maxRetries: 0 },
        )
        .finalMessage();
      workingModeByModel.set(model, mode);
      return message;
    } catch (err) {
      if (err instanceof Anthropic.BadRequestError && i < CALL_MODES.length - 1) continue;
      throw err;
    }
  }
  throw new Error("모델 호출 방식을 찾지 못했습니다");
}

type CheckOutcome = { design: BuildDesign; errors: [] } | { design?: undefined; errors: string[] };

function checkResponse(response: Anthropic.Message, toolUse: Anthropic.ToolUseBlock | undefined): CheckOutcome {
  if (response.stop_reason === "max_tokens") {
    return { errors: [`출력이 최대 길이(${MAX_TOKENS} 토큰)에서 잘렸습니다. 문구를 더 간결하게 써 주세요.`] };
  }
  if (response.stop_reason === "refusal") return { errors: ["모델이 요청을 거절했습니다."] };
  if (!toolUse) return { errors: [`${DESIGN_TOOL_NAME} 도구 호출이 없습니다. 반드시 도구로 제출해 주세요.`] };

  const parsed = BuildDesignSchema.safeParse(toolUse.input);
  if (!parsed.success) {
    return {
      errors: parsed.error.issues.map((i) => `형식 오류 ${i.path.join(".") || "(최상위)"}: ${i.message}`),
    };
  }
  // 섹션 content 필드 규격 위반도 무결성 오류로 묶어 같은 재생성 흐름을 탄다.
  const integrityErrors = [...validateDesignIntegrity(parsed.data), ...validateSectionContent(parsed.data)];
  if (integrityErrors.length > 0) return { errors: integrityErrors.map((e) => `무결성 오류: ${e}`) };
  return { design: parsed.data, errors: [] };
}

function describeApiError(err: unknown): string {
  if (err instanceof Anthropic.APIUserAbortError || (err instanceof Error && err.name === "TimeoutError")) {
    return "설계 생성 시간이 초과되었습니다.";
  }
  if (err instanceof Anthropic.APIConnectionTimeoutError) return "설계 생성 시간이 초과되었습니다.";
  if (err instanceof Anthropic.RateLimitError) return "AI 요청 한도를 초과했습니다. 잠시 후 다시 시도해 주세요.";
  if (err instanceof Anthropic.AuthenticationError) return "AI API 키 인증에 실패했습니다.";
  if (err instanceof Anthropic.APIConnectionError) return "AI 서버에 연결하지 못했습니다.";
  if (err instanceof Anthropic.APIError) return `AI API 오류가 발생했습니다 (HTTP ${err.status ?? "?"}).`;
  return err instanceof Error ? err.message : "알 수 없는 오류가 발생했습니다.";
}

let client: Anthropic | undefined;

/** 업체 입력과 참고 URL 분석으로 BuildDesign을 생성·검증한다. 예외를 던지지 않는다. */
export async function generateDesign(
  input: BusinessInput,
  references: ReferenceAnalysis[],
): Promise<GenerateDesignResult> {
  const startedAt = Date.now();
  const usage = { inputTokens: 0, outputTokens: 0 };
  const env = getServerEnv();

  if (!env.ANTHROPIC_API_KEY) {
    // DEMO_MODE=true이고 키가 없을 때만 여기에 온다 (getServerEnv가 그 외 경우를 막는다).
    return { ok: true, design: gangneungCafeDesign, attempts: 0, usage, elapsedMs: Date.now() - startedAt };
  }

  client ??= new Anthropic({ apiKey: env.ANTHROPIC_API_KEY });
  const model = env.ANTHROPIC_MODEL_MAIN;
  const deadline = startedAt + TOTAL_BUDGET_MS;
  const userPrompt = buildDesignUserPrompt(input, references);
  let messages: Anthropic.MessageParam[] = [{ role: "user", content: userPrompt }];
  let errors: string[] = [];
  let attempts = 0;

  while (attempts < MAX_ATTEMPTS) {
    if (attempts > 0 && deadline - Date.now() < MIN_RETRY_BUDGET_MS) {
      errors = [...errors, "남은 시간이 부족해 재생성을 시도하지 않았습니다."];
      break;
    }
    attempts++;

    let response: Anthropic.Message;
    try {
      response = await callModel(client, model, messages, deadline);
    } catch (err) {
      errors = [...errors, describeApiError(err)];
      break;
    }
    usage.inputTokens += response.usage.input_tokens;
    usage.outputTokens += response.usage.output_tokens;

    const toolUse = response.content.find(
      (b): b is Anthropic.ToolUseBlock => b.type === "tool_use" && b.name === DESIGN_TOOL_NAME,
    );
    const outcome = checkResponse(response, toolUse);
    if (outcome.design) {
      return { ok: true, design: outcome.design, attempts, usage, elapsedMs: Date.now() - startedAt };
    }
    errors = outcome.errors;

    // 재생성 요청: 도구 호출이 온전하면 그 결과에 오류를 돌려주고, 아니면 처음부터 다시 요청한다.
    if (toolUse && response.stop_reason !== "max_tokens") {
      messages = [
        ...messages,
        { role: "assistant", content: response.content },
        {
          role: "user",
          content: [{ type: "tool_result", tool_use_id: toolUse.id, is_error: true, content: buildRetryPrompt(errors) }],
        },
      ];
    } else {
      messages = [{ role: "user", content: `${userPrompt}\n\n${buildRetryPrompt(errors)}` }];
    }
  }

  return { ok: false, errors, attempts, usage, elapsedMs: Date.now() - startedAt };
}
