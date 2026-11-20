import { ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

export function BottomCta() {
  return (
    <Card as="section" className="flex flex-col items-start justify-between gap-4 bg-brand-soft p-6 sm:flex-row sm:items-center sm:p-8">
      <p className="break-keep text-lg font-bold text-ink">우리 가게 홈페이지 설계, 가게 정보만 있으면 바로 시작할 수 있습니다.</p>
      <ButtonLink href="/new" size="lg" className="w-full shrink-0 sm:w-auto">
        설계 시작하기
      </ButtonLink>
    </Card>
  );
}
