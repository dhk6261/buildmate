import { ArrowRight } from "lucide-react";
import { normalize, withNav } from "@/lib/editor/model-ops";
import { EDITOR_TEMPLATES } from "@/lib/samples/editor-templates";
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
            강원 소상공인 홈페이지 제작 도우미
          </p>
          <h1 className="break-keep text-3xl font-bold leading-tight text-ink sm:text-4xl lg:text-5xl">
            우리 가게 홈페이지, 직접 꾸미고 제작·배포는 맡기세요
          </h1>
          <p className="mt-4 break-keep text-base text-muted sm:text-lg">
            펜션·소매점·도매업체처럼 정보를 알리는 홈페이지가 필요한 곳을 위해, 업종별 틀에서 글·색·섹션을 직접 고르면 빌드메이트 팀이 AI로 빠르게 완성해 배포까지 해 드립니다.
          </p>
          <div className="mt-8 flex flex-col flex-wrap gap-2 sm:flex-row sm:gap-4">
            <ButtonLink href="/edit" size="lg">
              직접 꾸미기 시작 <ArrowRight size={18} aria-hidden="true" />
            </ButtonLink>
            <ButtonLink href="/new" size="lg" variant="secondary">
              AI 설계부터 받기
            </ButtonLink>
            <ExampleResultButton />
          </div>
        </div>
        <SitePreview model={withNav(normalize(EDITOR_TEMPLATES[0].model))} showNote={false} bodyClassName="max-h-[480px]" />
      </div>
    </Card>
  );
}
