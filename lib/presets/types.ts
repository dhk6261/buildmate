import type { BUSINESS_CATEGORIES, SiteConfig } from "@/lib/design-schema";

/**
 * 업종별 디자인 프리셋 타입.
 * 프리셋 값은 ui-ux-pro-max 스킬 검색 결과를 근거로 정했다 (docs/design-decisions.md).
 * 이 파일은 서버·브라우저 양쪽에서 쓰므로 서버 전용 코드를 넣지 않는다.
 */

/** 프리셋 대상 업종 (BUSINESS_CATEGORIES의 부분집합) */
export const PRESET_INDUSTRIES = ["lodging", "retail", "local_specialty", "beauty", "tour_experience"] as const;
export type PresetIndustry = (typeof PRESET_INDUSTRIES)[number] & (typeof BUSINESS_CATEGORIES)[number];

export const INDUSTRY_LABELS: Record<PresetIndustry, string> = {
  lodging: "펜션·숙박",
  retail: "소매점",
  local_specialty: "도매·지역특산물",
  beauty: "뷰티",
  tour_experience: "체험·관광",
};

/**
 * 구역별 디자인 변형 2개씩. 실제 컴포넌트는 D1에서 만든다.
 * 선택값은 section.content.variant에 넣는다 (스키마 수정 없이 content 레코드 사용).
 * label은 에디터 화면에 그대로 보이는 쉬운 말이다.
 */
export const SECTION_VARIANTS = {
  hero: [
    { id: "full-image", label: "사진을 화면 가득" },
    { id: "split", label: "사진과 글을 나란히" },
  ],
  about: [
    { id: "centered", label: "가운데 정렬 글" },
    { id: "with-image", label: "사진과 함께" },
  ],
  gallery: [
    { id: "grid", label: "바둑판 배열" },
    { id: "featured", label: "큰 사진 하나 + 작은 사진" },
  ],
  menu_price: [
    { id: "list", label: "한 줄 목록" },
    { id: "cards", label: "칸으로 나눠 보기" },
  ],
  hours: [
    { id: "table", label: "요일별 표" },
    { id: "inline", label: "짧은 안내문" },
  ],
  location_map: [
    { id: "stacked", label: "지도 아래 주소" },
    { id: "split", label: "지도와 주소를 나란히" },
  ],
  contact: [
    { id: "buttons", label: "큰 버튼" },
    { id: "list", label: "목록" },
  ],
  notice: [
    { id: "list", label: "목록" },
    { id: "banner", label: "눈에 띄는 띠" },
  ],
  faq: [
    { id: "accordion", label: "눌러서 펼치기" },
    { id: "list", label: "모두 펼쳐 보기" },
  ],
  sns_links: [
    { id: "buttons", label: "이름이 있는 버튼" },
    { id: "icons", label: "작은 아이콘 줄" },
  ],
  cta_banner: [
    { id: "solid", label: "색을 채운 띠" },
    { id: "outline", label: "테두리만 있는 띠" },
  ],
} as const;

export type PresetSectionType = keyof typeof SECTION_VARIANTS;
export type SectionVariantId<T extends PresetSectionType> = (typeof SECTION_VARIANTS)[T][number]["id"];

/** 추천 구역 한 개: 종류와 그 종류의 변형 id */
export type PresetSection = {
  [T in PresetSectionType]: { type: T; variant: SectionVariantId<T> };
}[PresetSectionType];

export type DesignPreset = {
  id: string;
  industry: PresetIndustry;
  /** 화면에 보이는 이름 */
  name: string;
  /** 한 줄 설명 */
  description: string;
  theme: SiteConfig["theme"];
  /** 추천 구역 순서 */
  sections: PresetSection[];
  /** 스킬 검색 근거 */
  skill: {
    query: string;
    styleName: string;
    paletteSource: string;
    /** 스킬이 추천한 라틴 글꼴 (heading / body) → theme.font로 바꿔 씀 */
    typography: string;
    /** 대비 보정 등으로 스킬 값을 바꾼 경우 원래 값 */
    adjusted?: { field: "primaryColor"; from: string };
  };
  /** 스킬 결과에서 뽑은 UX 주의사항 (팀 내부용) */
  uxNotes: string[];
};
