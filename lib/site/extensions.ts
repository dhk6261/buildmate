import type { SiteConfig } from "@/lib/design-schema";
import { PRESET_INDUSTRIES, SECTION_VARIANTS, type PresetIndustry, type PresetSectionType, type SectionVariantId } from "@/lib/presets/types";

/**
 * 에디터용 content 확장 필드.
 * design-schema.ts는 section.content를 자유 형식 레코드로 두므로 스키마 수정 없이 아래 필드를 더 쓴다.
 * (lib/design/section-content.ts의 AI 생성 규격에는 들어 있지 않다.)
 * - content.variant: 구역 디자인 변형 id (모든 구역)
 * - content.industry: 업종. 사진이 없을 때 보여 줄 아이콘을 고른다 (hero 구역에만 둔다)
 * - notice의 content.items: [{ title, date, body }] 공지 글 목록
 * - content.hidden: true면 에디터에서 끈 구역 (렌더러가 건너뛴다)
 */

export type SiteSection = SiteConfig["pages"][number]["sections"][number];

export function readVariant<T extends PresetSectionType>(type: T, content: Record<string, unknown>): SectionVariantId<T> {
  const options = SECTION_VARIANTS[type] as readonly { id: string }[];
  const v = content.variant;
  const found = options.find((o) => o.id === v);
  return (found ?? options[0]).id as SectionVariantId<T>;
}

export function readIndustry(config: SiteConfig): PresetIndustry | null {
  for (const page of config.pages)
    for (const s of page.sections) {
      const v = s.content.industry;
      if (typeof v === "string" && (PRESET_INDUSTRIES as readonly string[]).includes(v)) return v as PresetIndustry;
    }
  return null;
}

export type NoticeItem = { title: string; date: string; body: string };

export function readNoticeItems(content: Record<string, unknown>): NoticeItem[] {
  const list = content.items;
  if (!Array.isArray(list)) return [];
  const str = (v: unknown) => (typeof v === "string" ? v.trim() : "");
  return list
    .filter((x): x is Record<string, unknown> => Boolean(x) && typeof x === "object")
    .map((x) => ({ title: str(x.title), date: str(x.date), body: str(x.body) }))
    .filter((x) => x.title);
}

/** 사용자가 넣은 링크 중 안전한 형식만 통과시킨다. 아니면 null */
export function safeHref(raw: string): string | null {
  const v = raw.trim();
  if (!v) return null;
  if (v.startsWith("#") || (v.startsWith("/") && !v.startsWith("//"))) return v;
  if (/^(https?:|tel:|mailto:)/i.test(v)) return v;
  return null;
}

export function telHref(phone: string): string | null {
  const digits = phone.replace(/[^0-9+]/g, "");
  return digits.length >= 7 ? `tel:${digits}` : null;
}

/** content.hidden: 에디터에서 끈 구역. 렌더러가 건너뛴다 */
export function isHidden(section: SiteSection): boolean {
  return section.content.hidden === true;
}
