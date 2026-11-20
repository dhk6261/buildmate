import { ArrowRight } from "lucide-react";
import { gangneungCafeDesign } from "@/lib/samples/gangneung-cafe";
import { ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ExampleResultButton } from "./ExampleResultButton";
import { SitePreview } from "@/components/preview/SitePreview";

export function Hero() {
  return (
    <Card as="section" className="flex items-center p-6 sm:p-8 lg:min-h-[calc(100svh-128px)] lg:p-16">
      <div className="grid w-full items-center gap-8 lg:grid-cols-2 lg:gap-16">
        <div className="min-w-0">
          <p className="mb-4 inline-flex rounded-full bg-brand-soft px-3 py-1 text-sm font-semibold text-brand">
            강원 소상공인 홈페이지 설계 도우미
          </p>
          <h1 className="break-keep text-3xl font-bold leading-tight text-ink sm:text-4xl lg:text-5xl">
            가게 정보만 입력하면, 홈페이지 설계도와 AI 구축 지시문이 나옵니다
          </h1>
          <p className="mt-4 break-keep text-base text-muted sm:text-lg">
            필요한 페이지·데이터·기술 스택을 정리하고, AI 코딩 도구에 붙여넣을 단계별 지시문까지 만들어 드립니다.
          </p>
          <div className="mt-8 flex flex-col gap-2 sm:flex-row sm:gap-4">
            <ButtonLink href="/new" size="lg">
              설계 시작하기 <ArrowRight size={18} aria-hidden="true" />
            </ButtonLink>
            <ExampleResultButton />
          </div>
        </div>
        <SitePreview config={gangneungCafeDesign.siteConfig} bodyClassName="max-h-[480px]" />
      </div>
    </Card>
  );
}
