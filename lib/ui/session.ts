import { z } from "zod";
import { BuildDesignSchema, BusinessInputSchema, ReferenceAnalysisSchema } from "@/lib/design-schema";

const STORAGE_KEY = "buildmate:last-result";
/** 로그인하러 다녀오는 동안(매직링크는 새 탭에서 열릴 수 있다) 결과를 잠시 맡겨 두는 곳 */
const LOGIN_STASH_KEY = "buildmate:pending-save";
const LOGIN_STASH_TTL_MS = 60 * 60 * 1000;

/** sessionStorage에 두는 설계 결과. 저장된 값은 다시 읽을 때 스키마로 검증한다. */
export const StoredResultSchema = z.object({
  saveId: z.uuid(),
  createdAt: z.string(),
  input: BusinessInputSchema,
  references: z.array(ReferenceAnalysisSchema),
  referenceError: z.string().optional(),
  design: BuildDesignSchema,
  meta: z.object({
    attempts: z.number(),
    usage: z.object({ inputTokens: z.number(), outputTokens: z.number() }),
    elapsedMs: z.number(),
    clientElapsedMs: z.number(),
  }),
});
export type StoredResult = z.infer<typeof StoredResultSchema>;

/** 결과 화면이 보여주는 값. 저장된 프로젝트에는 토큰·소요 시간 기록이 없다. */
export type ResultData = Omit<StoredResult, "saveId" | "meta"> & {
  meta: { attempts: number; usage?: StoredResult["meta"]["usage"]; elapsedMs?: number; clientElapsedMs?: number };
};

function parse(raw: string | null): StoredResult | null {
  if (!raw) return null;
  try {
    const parsed = StoredResultSchema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

export function saveResult(result: StoredResult): void {
  sessionStorage.setItem(STORAGE_KEY, JSON.stringify(result));
}

/** 현재 탭의 결과를 읽는다. 없으면 로그인하러 가기 전에 맡겨 둔 결과를 되찾는다. */
export function loadResult(): StoredResult | null {
  const current = parse(sessionStorage.getItem(STORAGE_KEY));
  if (current) return current;

  const stashRaw = localStorage.getItem(LOGIN_STASH_KEY);
  if (!stashRaw) return null;
  localStorage.removeItem(LOGIN_STASH_KEY);
  try {
    const { stashedAt, result } = JSON.parse(stashRaw) as { stashedAt: number; result: unknown };
    if (Date.now() - stashedAt > LOGIN_STASH_TTL_MS) return null;
    const restored = parse(JSON.stringify(result));
    if (restored) saveResult(restored);
    return restored;
  } catch {
    return null;
  }
}

export function stashForLogin(result: StoredResult): void {
  localStorage.setItem(LOGIN_STASH_KEY, JSON.stringify({ stashedAt: Date.now(), result }));
}
