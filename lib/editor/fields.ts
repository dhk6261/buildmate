import type { PresetSectionType } from "@/lib/presets/types";
import type { SiteSection } from "@/lib/site/extensions";

/**
 * "내용" 편집 입력칸 정의. 필드 이름은 lib/design/section-content.ts 규격(+ notice items 확장)을 따른다.
 * 링크 주소(ctaHref)와 사진 주소(imageUrl)는 사장님이 고칠 일이 적어 입력칸을 두지 않는다.
 */

export type TextFieldDef = { key: string; label: string; multiline?: boolean; maxLength?: number; hint?: string };
export type ListFieldDef = { key: string; label: string; itemLabel: string; addLabel: string; fields: TextFieldDef[]; max: number };
export type SectionFormDef = { texts: TextFieldDef[]; list?: ListFieldDef };

export const SECTION_FORMS: Record<PresetSectionType, SectionFormDef> = {
  hero: {
    texts: [
      { key: "subheading", label: "소개 문구", maxLength: 120 },
      { key: "ctaLabel", label: "버튼 글씨", maxLength: 20, hint: "누르면 연락처로 이동해요" },
    ],
  },
  about: { texts: [{ key: "body", label: "소개 글", multiline: true, maxLength: 1000 }] },
  gallery: {
    texts: [],
    list: {
      key: "items",
      label: "사진 설명",
      itemLabel: "사진",
      addLabel: "사진 자리 추가",
      max: 12,
      fields: [{ key: "caption", label: "사진 설명", maxLength: 40 }],
    },
  },
  menu_price: {
    texts: [],
    list: {
      key: "items",
      label: "가격표",
      itemLabel: "항목",
      addLabel: "항목 추가",
      max: 30,
      fields: [
        { key: "name", label: "이름", maxLength: 40 },
        { key: "price", label: "가격", maxLength: 40 },
        { key: "description", label: "짧은 설명", maxLength: 80 },
      ],
    },
  },
  hours: {
    texts: [
      { key: "hours", label: "영업시간", multiline: true, maxLength: 200, hint: "한 줄에 하나씩 (예: 평일 10:00 - 19:00)" },
      { key: "closedDays", label: "쉬는 날", maxLength: 60 },
    ],
  },
  location_map: {
    texts: [
      { key: "address", label: "주소", maxLength: 100, hint: "비워 두면 가게 정보의 주소를 써요" },
      { key: "directions", label: "찾아오는 방법", multiline: true, maxLength: 300 },
      { key: "parking", label: "주차 안내", maxLength: 100 },
    ],
  },
  contact: {
    texts: [
      { key: "phone", label: "전화번호", maxLength: 20, hint: "비워 두면 가게 정보의 전화번호를 써요" },
      { key: "email", label: "이메일", maxLength: 80 },
      { key: "hours", label: "연락 가능한 시간", maxLength: 60 },
    ],
  },
  notice: {
    texts: [{ key: "emptyMessage", label: "소식이 없을 때 보일 문구", maxLength: 60 }],
    list: {
      key: "items",
      label: "새 소식",
      itemLabel: "소식",
      addLabel: "소식 추가",
      max: 10,
      fields: [
        { key: "title", label: "제목", maxLength: 60 },
        { key: "date", label: "날짜", maxLength: 20 },
        { key: "body", label: "내용", multiline: true, maxLength: 300 },
      ],
    },
  },
  faq: {
    texts: [],
    list: {
      key: "items",
      label: "질문과 답",
      itemLabel: "질문",
      addLabel: "질문 추가",
      max: 15,
      fields: [
        { key: "question", label: "질문", maxLength: 100 },
        { key: "answer", label: "답", multiline: true, maxLength: 400 },
      ],
    },
  },
  sns_links: {
    texts: [],
    list: {
      key: "items",
      label: "SNS 주소",
      itemLabel: "바로가기",
      addLabel: "바로가기 추가",
      max: 5,
      fields: [
        { key: "label", label: "이름 (예: 인스타그램)", maxLength: 20 },
        { key: "url", label: "주소 (https://로 시작)", maxLength: 200 },
      ],
    },
  },
  cta_banner: {
    texts: [
      { key: "body", label: "안내 문구", multiline: true, maxLength: 200 },
      { key: "ctaLabel", label: "버튼 글씨", maxLength: 20 },
    ],
  },
};

const filled = (v: unknown) => typeof v === "string" && v.trim().length > 0;

/** 구역에 화면에 보일 내용이 있는지 (없으면 렌더러가 아무것도 그리지 않는 구역) */
export function hasVisibleContent(section: SiteSection, business: { address?: string; phone?: string }): boolean {
  const c = section.content;
  const list = (key: string, field: string) =>
    Array.isArray(c[key]) && (c[key] as Record<string, unknown>[]).some((i) => i && filled(i[field]));
  switch (section.type) {
    case "gallery":
      return Array.isArray(c.items) && c.items.length > 0;
    case "menu_price":
      return list("items", "name");
    case "faq":
      return list("items", "question");
    case "notice":
      return list("items", "title");
    case "sns_links":
      return list("items", "url");
    case "hours":
      return filled(c.hours) || filled(c.closedDays);
    case "location_map":
      return filled(c.address) || filled(business.address);
    case "contact":
      return filled(c.phone) || filled(c.email) || filled(c.hours) || filled(business.phone);
    default:
      return true;
  }
}
