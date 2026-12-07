import { ArrowRight, Check } from "lucide-react";
import { getPreset, INDUSTRY_LABELS, type DesignPreset } from "@/lib/presets";
import { buildSiteConfig } from "@/lib/presets/build-config";
import { pyeongchangPension } from "@/lib/samples/pyeongchang-pension";
import { PresetThumb } from "@/components/editor/start/PresetThumb";
import { ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { SectionTitle } from "@/components/ui/SectionTitle";

/** 업종이 다른 분위기 3개 (히어로의 lodging-forest와 겹치지 않게 고름) */
const COMPARE_IDS = ["lodging-premium", "retail-friendly", "tour-active"];
const COMPARE = COMPARE_IDS.map(getPreset).filter((p): p is DesignPreset => Boolean(p));

const BENEFITS = [
  "업종에 맞춘 홈페이지",
  "휴대폰에서도 잘 보이는 화면",
  "분위기 10가지와 색상·글꼴을 직접 고른 디자인",
  "제작 후 내용 고치는 방법 안내",
];

/** 같은 가게(평창 펜션 샘플)를 분위기만 바꿔 그린 비교 + 받게 되는 것 */
export function ResultPreview() {
  return (
    <section aria-labelledby="preview-title">
      <SectionTitle
        id="preview-title"
        title="이런 결과를 받습니다"
        description={`같은 가게, 다른 분위기: ${pyeongchangPension.business.name}을 분위기만 바꿔 그려 봤습니다.`}
      />
      <Card className="space-y-8 p-4 sm:p-8">
        <ul className="grid gap-6 md:grid-cols-3 md:gap-4">
          {COMPARE.map((preset) => (
            <li key={preset.id} className="min-w-0">
              <PresetThumb config={buildSiteConfig(preset, pyeongchangPension)} height={260} />
              <p className="mt-3 break-keep text-sm text-muted">
                {INDUSTRY_LABELS[preset.industry]} · <span className="font-semibold text-ink">{preset.name}</span>
              </p>
            </li>
          ))}
        </ul>

        <div className="border-t border-line pt-6">
          <h3 className="mb-4 text-base font-bold text-ink">받게 되는 것</h3>
          <ul className="grid gap-3 sm:grid-cols-2">
            {BENEFITS.map((b) => (
              <li key={b} className="flex items-start gap-2 break-keep text-ink">
                <Check size={20} aria-hidden="true" className="mt-0.5 shrink-0 text-success" />
                {b}
              </li>
            ))}
          </ul>
        </div>

        <ButtonLink href="/editor" size="lg" className="w-full sm:w-auto">
          내 가게 홈페이지 만들기 <ArrowRight size={18} aria-hidden="true" />
        </ButtonLink>
      </Card>
    </section>
  );
}
