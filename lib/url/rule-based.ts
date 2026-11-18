import "server-only";
import { SECTION_TYPES, type ReferenceAnalysis } from "@/lib/design-schema";
import type { ExtractedPage } from "./extract";

type SectionType = (typeof SECTION_TYPES)[number];

const SECTION_KEYWORDS: Partial<Record<SectionType, string[]>> = {
  about: ["소개", "about", "브랜드", "스토리", "인사말"],
  menu_price: ["메뉴", "menu", "가격", "요금", "price", "객실"],
  gallery: ["갤러리", "gallery", "사진", "포토"],
  hours: ["영업시간", "운영시간", "운영 시간", "hours", "브레이크타임"],
  location_map: ["오시는 길", "오시는길", "찾아오시는", "위치", "location", "지도"],
  contact: ["연락처", "contact", "전화번호", "tel"],
  reviews: ["후기", "리뷰", "review"],
  notice: ["공지", "notice", "새소식", "news"],
  reservation_form: ["예약", "reservation", "booking"],
  inquiry_form: ["문의하기", "문의", "inquiry"],
  faq: ["faq", "자주 묻는", "자주묻는"],
  sns_links: ["instagram", "인스타그램", "facebook", "youtube", "블로그"],
};

const TONE_KEYWORDS: [string, string[]][] = [
  ["따뜻한", ["따뜻", "포근", "아늑"]],
  ["모던", ["모던", "modern", "미니멀", "심플"]],
  ["자연친화", ["자연", "숲", "바다", "힐링"]],
  ["프리미엄", ["프리미엄", "럭셔리", "고급"]],
  ["전통", ["전통", "한옥", "고택"]],
  ["가족 친화", ["가족", "키즈", "아이와"]],
  ["감성", ["감성", "분위기"]],
];

export function detectSections(page: ExtractedPage): SectionType[] {
  const haystack = [...page.navLinks, ...page.headings, page.bodyText].join(" ").toLowerCase();
  const found: SectionType[] = [];
  if (page.headings.length > 0) found.push("hero");
  for (const type of SECTION_TYPES) {
    const words = SECTION_KEYWORDS[type];
    if (words?.some((w) => haystack.includes(w.toLowerCase()))) found.push(type);
  }
  return found;
}

export function detectTone(page: ExtractedPage): string[] {
  const haystack = [page.title ?? "", page.description ?? "", page.bodyText].join(" ").toLowerCase();
  return TONE_KEYWORDS.filter(([, words]) => words.some((w) => haystack.includes(w)))
    .map(([label]) => label)
    .slice(0, 5);
}

export function colorHints(page: ExtractedPage): string[] {
  const all = page.themeColor ? [page.themeColor, ...page.colors] : page.colors;
  return [...new Set(all)].slice(0, 5);
}

/** API 키 없이 추출 결과만으로 만드는 분석 (데모 모드·LLM 실패 시). */
export function buildRuleBasedAnalysis(url: string, page: ExtractedPage, reason: string): ReferenceAnalysis {
  return {
    url,
    status: "ok",
    title: page.title,
    navItems: page.navLinks.slice(0, 20),
    detectedSections: detectSections(page),
    toneKeywords: detectTone(page),
    colorHints: colorHints(page),
    notes: reason.slice(0, 300),
  };
}
