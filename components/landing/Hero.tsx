import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getPreset } from "@/lib/presets";
import { buildSiteConfig } from "@/lib/presets/build-config";
import { ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ExampleResultButton } from "./ExampleResultButton";
import { PresetThumb } from "@/components/editor/start/PresetThumb";

const HERO_PRESET = getPreset("lodging-forest");

export function Hero() {
  return (
    <Card as="section" className="flex items-center p-6 sm:p-8 lg:min-h-[calc(100svh-128px)] lg:p-16">
      <div className="grid w-full items-center gap-8 lg:grid-cols-2 lg:gap-16">
        <div className="min-w-0">
          <p className="mb-4 inline-flex rounded-full bg-brand-soft px-3 py-1 text-sm font-semibold text-brand">
            강원 소상공인 홈페이지 만들기
          </p>
          <h1 className="break-keep text-3xl font-bold leading-tight text-ink sm:text-4xl lg:text-5xl">
            업종에 맞는 디자인을 고르고, 우리 가게 홈페이지를 직접 꾸며 보세요
          </h1>
          <p className="mt-4 break-keep text-base text-muted sm:text-lg">
            코딩 없이 색·글꼴·순서·문구를 바꾸고, 다 꾸미면 빌드메이트에 제작을 맡기면 됩니다.
          </p>
          <div className="mt-8 flex flex-col gap-2 sm:flex-row sm:gap-4">
            <ButtonLink href="/editor" size="lg">
              내 가게 홈페이지 만들기 <ArrowRight size={18} aria-hidden="true" />
            </ButtonLink>
            <ExampleResultButton />
          </div>
          <p className="mt-4 text-sm text-muted">
            개발자에게 맡길 구축 설계서가 필요하다면{" "}
            <Link href="/new" className="inline-flex min-h-11 items-center font-semibold text-brand underline underline-offset-4">
              AI 설계 지시문 만들기
            </Link>
          </p>
        </div>
        {HERO_PRESET && (
          <figure className="min-w-0">
            <PresetThumb config={buildSiteConfig(HERO_PRESET)} height={440} />
            <figcaption className="mt-3 flex flex-wrap items-center justify-between gap-2 text-sm text-muted">
              <span>예시: 평창 펜션 · {HERO_PRESET.name} 분위기</span>
              <Link href="/preview" className="inline-flex min-h-11 items-center font-semibold text-brand underline underline-offset-4">
                분위기 10가지 미리보기
              </Link>
            </figcaption>
          </figure>
        )}
      </div>
    </Card>
  );
}
