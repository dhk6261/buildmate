import type { ReactNode } from "react";
import { Mountain, ShoppingBag, Sparkles, Store, Trees, Wheat, type LucideIcon } from "lucide-react";
import type { SiteConfig } from "@/lib/design-schema";
import type { PresetIndustry } from "@/lib/presets/types";
import type { SiteSection } from "@/lib/site/extensions";

/**
 * 구역 컴포넌트 공통 부품. 색·글꼴·모서리는 site-* 토큰(CSS 변수)으로만 쓴다.
 */

export type SectionContext = {
  industry: PresetIndustry | null;
  business: SiteConfig["business"];
  /** 구역 바탕: 번갈아 surface를 써서 구역 경계를 그림자 없이 구분한다 */
  tone: "base" | "surface";
};

export type SectionProps = { section: SiteSection; ctx: SectionContext };

const INDUSTRY_ICONS: Record<PresetIndustry, LucideIcon> = {
  lodging: Trees,
  retail: ShoppingBag,
  local_specialty: Wheat,
  beauty: Sparkles,
  tour_experience: Mountain,
};

export function industryIcon(industry: PresetIndustry | null): LucideIcon {
  return industry ? INDUSTRY_ICONS[industry] : Store;
}

export function SectionShell({ section, ctx, children, wide = false }: SectionProps & { children: ReactNode; wide?: boolean }) {
  return (
    <section
      id={section.id}
      data-section-id={section.id}
      aria-labelledby={section.heading ? `${section.id}-title` : undefined}
      className={`px-5 py-14 @2xl:px-8 @2xl:py-20 ${ctx.tone === "surface" ? "bg-site-surface" : "bg-site-bg"}`}
    >
      <div className={`mx-auto w-full ${wide ? "max-w-6xl" : "max-w-5xl"}`}>{children}</div>
    </section>
  );
}

export function SectionHeading({ section, center = false }: { section: SiteSection; center?: boolean }) {
  if (!section.heading) return null;
  return (
    <h2
      id={`${section.id}-title`}
      className={`mb-8 text-2xl font-bold leading-snug break-keep text-site-text @2xl:text-3xl ${center ? "text-center" : ""}`}
    >
      {section.heading}
    </h2>
  );
}

const BUTTON_TONES = {
  primary: "bg-site-primary text-site-on-primary",
  secondary: "bg-site-secondary text-site-on-secondary",
  outline: "border-2 border-site-primary text-site-primary bg-transparent",
} as const;

/** 누르는 영역 44px 이상, 키보드 초점 테두리 표시 */
export function ButtonLink({
  href,
  tone = "primary",
  children,
  ariaLabel,
}: {
  href: string;
  tone?: keyof typeof BUTTON_TONES;
  children: ReactNode;
  ariaLabel?: string;
}) {
  const external = /^https?:/i.test(href);
  return (
    <a
      href={href}
      aria-label={ariaLabel}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-site px-5 py-2 text-base font-semibold break-keep transition-opacity duration-200 hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-site-text motion-reduce:transition-none ${BUTTON_TONES[tone]}`}
    >
      {children}
    </a>
  );
}

const ASPECTS = { wide: "aspect-[16/9]", photo: "aspect-[4/3]", square: "aspect-square" } as const;

/**
 * 사진 자리. 주소가 있으면 사진을, 없으면 업종 아이콘이 있는 단색 블록을 보여 준다.
 * 비율을 미리 잡아 두어 사진이 늦게 와도 화면이 밀리지 않는다.
 */
export function SiteImage({
  src,
  alt,
  industry,
  aspect = "photo",
  className = "",
}: {
  src: string;
  alt: string;
  industry: PresetIndustry | null;
  aspect?: keyof typeof ASPECTS;
  className?: string;
}) {
  const box = `${ASPECTS[aspect]} w-full overflow-hidden rounded-site ${className}`;
  if (src && /^https?:\/\//i.test(src)) {
    return (
      // 사용자가 넣는 임의 주소라 next/image의 도메인 허용 목록을 쓸 수 없다
      // eslint-disable-next-line @next/next/no-img-element
      <img src={src} alt={alt} loading="lazy" className={`${box} object-cover`} />
    );
  }
  const Icon = industryIcon(industry);
  return (
    <div role="img" aria-label={alt || "사진 자리"} className={`${box} flex items-center justify-center bg-site-tint text-site-primary`}>
      <Icon aria-hidden="true" className="size-10 @2xl:size-12" strokeWidth={1.5} />
    </div>
  );
}

/** 여러 줄 글 (줄바꿈 유지, 한 줄 길이 제한) */
export function BodyText({ text, className = "" }: { text: string; className?: string }) {
  if (!text) return null;
  return <p className={`max-w-prose text-base leading-relaxed break-keep whitespace-pre-line ${className}`}>{text}</p>;
}
