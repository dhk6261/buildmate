import { z } from "zod";
import { BuildDesignSchema, BusinessInputSchema, ReferenceAnalysisSchema } from "@/lib/design-schema";
import type { ResultData } from "@/lib/ui/session";

/** POST /api/projects 요청 본문 */
export const SaveProjectSchema = z.object({
  id: z.uuid(),
  input: BusinessInputSchema,
  references: z.array(ReferenceAnalysisSchema).max(3),
  design: BuildDesignSchema,
  attempts: z.number().int().min(0),
});
export type SaveProjectBody = z.infer<typeof SaveProjectSchema>;

/** projects 테이블 행 (목록에서 쓰는 열) */
export type ProjectListItem = { id: string; business_name: string; created_at: string };

const ProjectRowSchema = z.object({
  id: z.string(),
  created_at: z.string(),
  input: BusinessInputSchema,
  references: z.array(ReferenceAnalysisSchema),
  design: BuildDesignSchema,
  attempts: z.number(),
});

/** 저장된 행을 결과 화면 데이터로 바꾼다. 형식이 맞지 않으면 null. */
export function rowToResultData(row: unknown): ResultData | null {
  const parsed = ProjectRowSchema.safeParse(row);
  if (!parsed.success) return null;
  const { created_at, input, references, design, attempts } = parsed.data;
  return { createdAt: created_at, input, references, design, meta: { attempts } };
}
