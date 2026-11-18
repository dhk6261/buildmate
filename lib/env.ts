import "server-only";
import { z } from "zod";

const ServerEnvSchema = z
  .object({
    ANTHROPIC_API_KEY: z.string().min(1).optional(),
    ANTHROPIC_MODEL_MAIN: z.string().min(1).default("claude-sonnet-5-5"),
    ANTHROPIC_MODEL_LIGHT: z.string().min(1).default("claude-haiku-5-5"),
    DEMO_MODE: z
      .enum(["true", "false"])
      .default("false")
      .transform((v) => v === "true"),
    NEXT_PUBLIC_SUPABASE_URL: z.url().optional(),
    NEXT_PUBLIC_SUPABASE_ANON_KEY: z.string().min(1).optional(),
  })
  .superRefine((env, ctx) => {
    if (!env.DEMO_MODE && !env.ANTHROPIC_API_KEY) {
      ctx.addIssue({
        code: "custom",
        path: ["ANTHROPIC_API_KEY"],
        message: "DEMO_MODE가 true가 아니면 ANTHROPIC_API_KEY가 필요합니다.",
      });
    }
  });

export type ServerEnv = z.infer<typeof ServerEnvSchema>;

let cached: ServerEnv | undefined;

/** 서버 환경변수를 검증해 반환한다. 서버 코드에서만 호출한다. */
export function getServerEnv(): ServerEnv {
  if (cached) return cached;
  const emptyToUndefined = Object.fromEntries(
    Object.entries(process.env).map(([k, v]) => [k, v === "" ? undefined : v]),
  );
  const parsed = ServerEnvSchema.safeParse(emptyToUndefined);
  if (!parsed.success) {
    const detail = parsed.error.issues
      .map((i) => `${i.path.join(".")}: ${i.message}`)
      .join("\n");
    throw new Error(`환경변수 검증 실패\n${detail}`);
  }
  cached = parsed.data;
  return cached;
}
