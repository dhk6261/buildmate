import { Palette, Send, SlidersHorizontal, Store } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { SectionTitle } from "@/components/ui/SectionTitle";

/** 에디터(/editor) 실제 흐름: 시작 단계(가게 정보 → 분위기 → 기본 정보) → 꾸미기 → 제작 요청 */
const STEPS = [
  { icon: Store, title: "가게 정보 입력", body: "업종 5가지 중 하나를 고르고, 가게 이름·시군·한 줄 소개를 적습니다." },
  { icon: Palette, title: "분위기 고르기", body: "업종에 맞춘 디자인 10가지 중 마음에 드는 것을 고릅니다." },
  { icon: SlidersHorizontal, title: "직접 꾸미기", body: "색상·글꼴·구역 순서·문구를 바꾸고 바로 미리보기로 확인합니다." },
  { icon: Send, title: "제작 요청하기", body: "꾸민 디자인을 빌드메이트 팀이 다듬어 실제 홈페이지로 만들고 공개합니다." },
];

export function HowItWorks() {
  return (
    <section aria-labelledby="how-title">
      <SectionTitle id="how-title" title="이렇게 작동합니다" description="코딩을 몰라도 고르고 꾸미기만 하면 우리 가게 홈페이지가 완성됩니다." />
      <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {STEPS.map((step, i) => (
          <Card as="li" key={step.title} className="p-6">
            <div className="mb-4 flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-soft text-brand">
                <step.icon size={16} aria-hidden="true" />
              </span>
              <span className="text-sm font-semibold text-brand">{i + 1}단계</span>
            </div>
            <h3 className="break-keep text-lg font-bold text-ink">{step.title}</h3>
            <p className="mt-2 break-keep text-sm leading-relaxed text-muted">{step.body}</p>
          </Card>
        ))}
      </ol>
    </section>
  );
}
