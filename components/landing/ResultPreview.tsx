import type { BuildDesign } from "@/lib/design-schema";
import { Card } from "@/components/ui/Card";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { PhaseTimeline } from "@/components/result/PhaseTimeline";
import { SummaryTiles } from "@/components/result/SummaryTiles";

/** 결과 화면의 요약 타일·페이즈 타임라인을 샘플 데이터로 그대로 보여준다. */
export function ResultPreview({ design }: { design: BuildDesign }) {
  return (
    <section aria-labelledby="preview-title">
      <SectionTitle
        id="preview-title"
        title="이런 결과를 받습니다"
        description={`예시: ${design.siteConfig.business.name} (강릉 카페 샘플)`}
      />
      <Card className="space-y-8 p-4 sm:p-8">
        <div>
          <h3 className="mb-4 text-base font-bold text-ink">설계 요약</h3>
          <SummaryTiles design={design} />
        </div>
        <div>
          <h3 className="mb-4 text-base font-bold text-ink">구축 순서</h3>
          <PhaseTimeline design={design} />
        </div>
      </Card>
    </section>
  );
}
