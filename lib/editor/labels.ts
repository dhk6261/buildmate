import type { FONT_OPTIONS, SiteConfig } from "@/lib/design-schema";
import type { PresetIndustry, PresetSectionType } from "@/lib/presets/types";

/**
 * 에디터 화면에 보이는 말. 소상공인용이라 개발 용어(섹션, 컴포넌트, hex 등)를 쓰지 않는다.
 */

export const SECTION_NAMES: Record<PresetSectionType, string> = {
  hero: "첫 화면",
  about: "가게 소개",
  gallery: "사진 모음",
  menu_price: "가격표",
  hours: "영업시간",
  location_map: "오시는 길",
  contact: "연락처",
  notice: "알림·새 소식",
  faq: "자주 묻는 질문",
  sns_links: "SNS 바로가기",
  cta_banner: "문의 안내 띠",
};

export const MENU_HEADINGS: Record<PresetIndustry, string> = {
  lodging: "객실 요금",
  retail: "상품 가격",
  local_specialty: "상품과 가격",
  beauty: "시술 가격",
  tour_experience: "체험 프로그램",
};

export const HERO_BUTTON_LABELS: Record<PresetIndustry, string> = {
  lodging: "예약 문의하기",
  retail: "가게 연락하기",
  local_specialty: "주문 문의하기",
  beauty: "예약 문의하기",
  tour_experience: "체험 예약하기",
};

type ThemeColorKey = "primaryColor" | "secondaryColor" | "backgroundColor" | "textColor";

export const COLOR_FIELDS: { key: ThemeColorKey; label: string; hint: string }[] = [
  { key: "primaryColor", label: "대표색", hint: "제목 위 글씨, 가격, 주요 버튼" },
  { key: "secondaryColor", label: "보조색", hint: "눈에 띄어야 하는 버튼" },
  { key: "backgroundColor", label: "바탕색", hint: "화면 전체 바탕" },
  { key: "textColor", label: "글씨색", hint: "본문 글씨" },
];

export const FONT_DESCRIPTIONS: Record<(typeof FONT_OPTIONS)[number], string> = {
  Pretendard: "또렷하고 깔끔한 글씨",
  "Noto Sans KR": "반듯하고 읽기 편한 글씨",
  "Nanum Myeongjo": "단정하고 고급스러운 붓글씨 느낌",
  "Gowun Dodum": "부드럽고 다정한 글씨",
};

export const RADIUS_LABELS: Record<SiteConfig["theme"]["radius"], string> = {
  none: "각지게",
  small: "살짝 둥글게",
  medium: "둥글게",
  large: "많이 둥글게",
};
