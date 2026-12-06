import type { SiteConfig } from "../design-schema";
import type { PresetIndustry, PresetSectionType } from "../presets/types";

/**
 * 프리셋 미리보기·에디터 시작값에 쓰는 데모용 샘플 업체 (모두 가상의 업체·연락처).
 * content 필드 이름은 lib/design/section-content.ts 규격을 따르고,
 * notice의 items만 에디터 확장 필드다 (lib/site/extensions.ts).
 */
export type SampleBusiness = {
  industry: PresetIndustry;
  business: SiteConfig["business"];
  headings: Partial<Record<PresetSectionType, string>>;
  content: Partial<Record<PresetSectionType, Record<string, unknown>>>;
};
