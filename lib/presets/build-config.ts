import { SiteConfigSchema, type SiteConfig } from "@/lib/design-schema";
import { chuncheonRetail } from "@/lib/samples/chuncheon-retail";
import { hongcheonTour } from "@/lib/samples/hongcheon-tour";
import { jeongseonSpecialty } from "@/lib/samples/jeongseon-specialty";
import { pyeongchangPension } from "@/lib/samples/pyeongchang-pension";
import type { SampleBusiness } from "@/lib/samples/site-types";
import { wonjuBeauty } from "@/lib/samples/wonju-beauty";
import type { DesignPreset, PresetIndustry, PresetSectionType } from "./types";

/**
 * 프리셋(디자인) + 업체 정보(글·가격) → SiteConfig.
 * 결과는 SiteConfigSchema.parse를 거치므로 그대로 site.config.json으로 저장할 수 있다.
 */

export const SAMPLE_BY_INDUSTRY: Record<PresetIndustry, SampleBusiness> = {
  lodging: pyeongchangPension,
  local_specialty: jeongseonSpecialty,
  retail: chuncheonRetail,
  beauty: wonjuBeauty,
  tour_experience: hongcheonTour,
};

/** 업체 정보에 제목이 없을 때 쓰는 구역 제목 */
export const DEFAULT_HEADINGS: Record<PresetSectionType, string> = {
  hero: "",
  about: "소개",
  gallery: "사진",
  menu_price: "가격 안내",
  hours: "영업시간",
  location_map: "오시는 길",
  contact: "연락처",
  notice: "알림",
  faq: "자주 묻는 질문",
  sns_links: "SNS",
  cta_banner: "문의하기",
};

/** 구역 id: 종류 이름의 _를 -로 바꾼 것 (예: menu_price → menu-price). 같은 종류가 또 있으면 -2, -3 */
export function sectionId(type: PresetSectionType, taken: Set<string>): string {
  const base = type.replace(/_/g, "-");
  let id = base;
  for (let n = 2; taken.has(id); n++) id = `${base}-${n}`;
  taken.add(id);
  return id;
}

export function buildSiteConfig(preset: DesignPreset, sample: SampleBusiness = SAMPLE_BY_INDUSTRY[preset.industry]): SiteConfig {
  const taken = new Set<string>();
  const sections = preset.sections.map(({ type, variant }) => ({
    id: sectionId(type, taken),
    type,
    heading: (type === "hero" ? sample.business.name : (sample.headings[type] ?? DEFAULT_HEADINGS[type])).slice(0, 60),
    content: {
      ...structuredClone(sample.content[type] ?? {}),
      variant,
      ...(type === "hero" ? { industry: sample.industry } : {}),
    },
  }));

  return SiteConfigSchema.parse({
    business: { ...sample.business },
    theme: { ...preset.theme },
    pages: [{ id: "home", title: "홈", path: "/", access: ["visitor"], showInNav: true, sections }],
  });
}
