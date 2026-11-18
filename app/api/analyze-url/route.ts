import { NextResponse } from "next/server";
import { z } from "zod";
import { ReferenceAnalysisSchema, type ReferenceAnalysis } from "@/lib/design-schema";
import { analyzeUrl } from "@/lib/url/analyze";

export const runtime = "nodejs";
export const maxDuration = 60;

const RequestSchema = z.object({
  urls: z.array(z.url()).min(1).max(3),
});

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "JSON 본문이 필요합니다." }, { status: 400 });
  }

  const parsed = RequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "urls는 1~3개의 올바른 URL 배열이어야 합니다.", issues: parsed.error.issues },
      { status: 400 },
    );
  }

  const { urls } = parsed.data;
  const settled = await Promise.allSettled(urls.map((url) => analyzeUrl(url)));

  const results: ReferenceAnalysis[] = settled.map((r, i) =>
    r.status === "fulfilled"
      ? r.value
      : ReferenceAnalysisSchema.parse({
          url: urls[i],
          status: "failed",
          navItems: [],
          detectedSections: [],
          toneKeywords: [],
          colorHints: [],
          notes: "분석 중 예기치 않은 오류가 발생했습니다.",
        }),
  );

  return NextResponse.json(results);
}
