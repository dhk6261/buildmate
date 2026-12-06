import { Fragment, type ComponentType, type ReactNode } from "react";
import { Phone } from "lucide-react";
import type { SiteConfig } from "@/lib/design-schema";
import { isHidden, readIndustry, telHref, type SiteSection } from "@/lib/site/extensions";
import { SITE_FONT_CLASSES } from "@/lib/theme/fonts";
import { themeToCssVars } from "@/lib/theme/to-css-vars";
import type { PresetSectionType } from "@/lib/presets/types";
import { AboutSection } from "@/components/sections/about";
import { ContactSection } from "@/components/sections/contact";
import { CtaBannerSection } from "@/components/sections/cta_banner";
import { FaqSection } from "@/components/sections/faq";
import { GallerySection } from "@/components/sections/gallery";
import { HeroSection } from "@/components/sections/hero";
import { HoursSection } from "@/components/sections/hours";
import { LocationMapSection } from "@/components/sections/location_map";
import { MenuPriceSection } from "@/components/sections/menu_price";
import { NoticeSection } from "@/components/sections/notice";
import { SnsLinksSection } from "@/components/sections/sns_links";
import type { SectionProps } from "@/components/sections/shared";

/**
 * site.config.json(SiteConfig) 하나로 페이지를 그린다.
 * 서버·클라이언트 어디서든 쓸 수 있도록 상태·서버 전용 코드를 두지 않는다.
 * 아직 만들지 않은 구역 종류(reviews, reservation_form, inquiry_form)와 content.hidden이 true인 구역은 건너뛴다.
 * 반응형은 화면 폭이 아니라 렌더러 자신의 폭(@container)을 기준으로 한다. 에디터의 휴대폰 보기·축소 썸네일도 같은 배치가 된다.
 */
const SECTION_COMPONENTS: Record<PresetSectionType, ComponentType<SectionProps>> = {
  hero: HeroSection,
  about: AboutSection,
  gallery: GallerySection,
  menu_price: MenuPriceSection,
  hours: HoursSection,
  location_map: LocationMapSection,
  contact: ContactSection,
  notice: NoticeSection,
  faq: FaqSection,
  sns_links: SnsLinksSection,
  cta_banner: CtaBannerSection,
};

const isRendered = (type: string): type is PresetSectionType => type in SECTION_COMPONENTS;

type Props = {
  config: SiteConfig;
  pageId: string;
  className?: string;
  /** 에디터가 구역마다 클릭·선택 표시를 덧씌울 때 쓴다. 숨긴 구역은 hidden이 true로 들어온다 */
  wrapSection?: (section: SiteSection, rendered: ReactNode, hidden: boolean) => ReactNode;
};

export function SiteRenderer({ config, pageId, className = "", wrapSection }: Props) {
  const page = config.pages.find((p) => p.id === pageId) ?? config.pages[0];
  const industry = readIndustry(config);
  const { business } = config;
  const tel = business.phone ? telHref(business.phone) : null;

  // hero·cta_banner는 자체 바탕을 쓰므로, 일반 구역끼리만 바탕을 번갈아 준다
  let plain = 0;
  // 에디터에서는 숨긴 구역도 자리를 보여 주도록 wrapSection에 넘긴다
  const sections = page.sections.filter((s) => isRendered(s.type) && (wrapSection || !isHidden(s)));

  return (
    <div
      className={`${SITE_FONT_CLASSES} @container min-w-0 overflow-x-clip bg-site-bg font-site text-site-text ${className}`}
      style={themeToCssVars(config.theme)}
    >
      <header className="border-b border-site-line bg-site-bg px-5 @2xl:px-8">
        <div className="mx-auto flex min-h-16 w-full max-w-6xl items-center justify-between gap-4">
          <p className="min-w-0 truncate text-lg font-bold">{business.name}</p>
          {tel && (
            <a
              href={tel}
              aria-label={`전화하기 ${business.phone}`}
              className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-site px-3 font-semibold text-site-primary focus-visible:outline-2 focus-visible:outline-site-text"
            >
              <Phone aria-hidden="true" className="size-5" />
              <span className="hidden @2xl:inline">{business.phone}</span>
              <span className="@2xl:hidden">전화</span>
            </a>
          )}
        </div>
      </header>

      <div>
        {sections.map((section) => {
          const Component = SECTION_COMPONENTS[section.type as PresetSectionType];
          const hidden = isHidden(section);
          const ownBackground = section.type === "hero" || hidden;
          const tone = ownBackground ? "base" : plain++ % 2 === 1 ? "surface" : "base";
          const rendered = hidden ? null : <Component section={section} ctx={{ industry, business, tone }} />;
          if (!wrapSection) return <Fragment key={section.id}>{rendered}</Fragment>;
          return <Fragment key={section.id}>{wrapSection(section, rendered, hidden)}</Fragment>;
        })}
      </div>

      <footer className="border-t border-site-line bg-site-surface px-5 py-10 @2xl:px-8">
        <div className="mx-auto w-full max-w-6xl space-y-1 text-sm text-site-muted">
          <p className="text-base font-bold text-site-text">{business.name}</p>
          {business.address && <p className="break-keep">{business.address}</p>}
          {business.phone && <p>전화 {business.phone}</p>}
          {business.hours && <p className="break-keep">{business.hours}</p>}
        </div>
      </footer>
    </div>
  );
}
