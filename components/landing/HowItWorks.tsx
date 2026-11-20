import { ClipboardPaste, PenLine, Sparkles } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { SectionTitle } from "@/components/ui/SectionTitle";

const STEPS = [
  { icon: PenLine, title: "가게 정보 입력", body: "업종·지역·소개, 메뉴와 가격, 필요한 기능을 고르고 참고할 사이트 주소를 넣습니다." },
  { icon: Sparkles, title: "설계 자동 생성", body: "페이지 구성, 저장할 데이터, 기술 스택을 AI가 정리하고 서로 맞는지 자동으로 검사합니다." },
  { icon: ClipboardPaste, title: "단계별 지시문 붙여넣기", body: "페이즈별 지시문을 복사해 AI 코딩 도구에 붙여넣고, 완료 조건을 확인하며 한 단계씩 진행합니다." },
];

export function HowItWorks() {
  return (
    <section aria-labelledby="how-title">
      <SectionTitle id="how-title" title="이렇게 작동합니다" description="코드를 몰라도 세 단계면 홈페이지 구축을 시작할 수 있습니다." />
      <ol className="grid gap-4 md:grid-cols-3">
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
