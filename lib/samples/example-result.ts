import type { StoredResult } from "@/lib/ui/session";
import { gangneungCafeDesign, gangneungCafeInput } from "./gangneung-cafe";

/**
 * "예시 결과 보기"용 결과. AI를 호출하지 않은 샘플이므로 데모 모드와 같이 attempts 0, 토큰 0으로 둔다.
 */
export function createExampleResult(): StoredResult {
  return {
    saveId: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
    input: gangneungCafeInput,
    references: [],
    design: gangneungCafeDesign,
    meta: { attempts: 0, usage: { inputTokens: 0, outputTokens: 0 }, elapsedMs: 0, clientElapsedMs: 0 },
  };
}
