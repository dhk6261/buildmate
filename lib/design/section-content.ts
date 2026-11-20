import type { BuildDesign, SECTION_TYPES } from "@/lib/design-schema";

/**
 * 섹션 content 필드 규격 (14종).
 * design-schema.ts는 content를 자유 형식(record)으로 두므로, 필드 이름은 여기서 정한다.
 * - 생성 프롬프트에 그대로 들어가 AI가 이 이름만 쓰게 한다.
 * - 생성 후 검증에서 규격에 없는 필드 이름은 무결성 오류가 된다.
 * - 미리보기는 이 규격의 이름으로만 값을 읽는다.
 * 이 파일은 서버·브라우저 양쪽에서 쓰므로 서버 전용 코드를 넣지 않는다.
 */

export type SectionType = (typeof SECTION_TYPES)[number];

/** text: 문자열 / textList: 문자열 배열 / { item: [...] }: 객체 배열과 각 객체의 필드 이름 */
type FieldSpec = "text" | "textList" | { readonly item: readonly string[] };

export const SECTION_CONTENT_SPEC = {
  hero: { subheading: "text", ctaLabel: "text", ctaHref: "text", imageUrl: "text" },
  about: { body: "text" },
  menu_price: { items: { item: ["name", "price", "description"] } },
  gallery: { items: { item: ["imageUrl", "caption"] } },
  hours: { hours: "text", closedDays: "text" },
  location_map: { address: "text", directions: "text", parking: "text" },
  contact: { phone: "text", email: "text", hours: "text" },
  reviews: { items: { item: ["author", "body", "rating"] } },
  notice: { source: "text", emptyMessage: "text" },
  reservation_form: { fields: "textList", submitLabel: "text", successMessage: "text" },
  inquiry_form: { fields: "textList", submitLabel: "text", successMessage: "text" },
  faq: { items: { item: ["question", "answer"] } },
  sns_links: { items: { item: ["label", "url"] } },
  cta_banner: { body: "text", ctaLabel: "text", ctaHref: "text" },
} as const satisfies Record<SectionType, Record<string, FieldSpec>>;

type Spec = typeof SECTION_CONTENT_SPEC;

/** 섹션 종류 T에서 문자열 필드 이름 */
export type TextField<T extends SectionType> = {
  [K in keyof Spec[T]]: Spec[T][K] extends "text" ? K : never;
}[keyof Spec[T]] &
  string;

/** 섹션 종류 T에서 객체 배열 필드 이름 */
export type ListField<T extends SectionType> = {
  [K in keyof Spec[T]]: Spec[T][K] extends { readonly item: readonly string[] } ? K : never;
}[keyof Spec[T]] &
  string;

type ItemKeys<T extends SectionType, K extends ListField<T>> = Spec[T][K] extends { readonly item: readonly (infer I)[] }
  ? I & string
  : never;

type Content = Record<string, unknown>;

const scalar = (v: unknown): string =>
  typeof v === "string" ? v.trim() : typeof v === "number" || typeof v === "boolean" ? String(v) : "";

/** 규격의 문자열 필드를 읽는다. 없거나 문자열이 아니면 빈 문자열. */
export function contentText<T extends SectionType>(_type: T, content: Content, field: TextField<T>): string {
  return scalar(content[field]);
}

/** 규격의 객체 배열 필드를 읽는다. 각 항목은 규격의 필드만 문자열로 담는다. */
export function contentList<T extends SectionType, K extends ListField<T>>(
  type: T,
  content: Content,
  field: K,
): Record<ItemKeys<T, K>, string>[] {
  const keys = (SECTION_CONTENT_SPEC[type] as Record<string, FieldSpec>)[field] as { item: readonly string[] };
  const list = content[field];
  if (!Array.isArray(list)) return [];
  return list.map((raw) => {
    const record = raw && typeof raw === "object" ? (raw as Content) : {};
    return Object.fromEntries(keys.item.map((k) => [k, scalar(record[k])])) as Record<ItemKeys<T, K>, string>;
  });
}

const isRecord = (v: unknown): v is Content => Boolean(v) && typeof v === "object" && !Array.isArray(v);

/**
 * 모든 섹션 content가 규격의 필드 이름·모양만 쓰는지 검사한다.
 * 빠진 필드는 오류가 아니다 (값이 없으면 빈 문자열로 두기로 했으므로). 오류 문구는 재생성 프롬프트에 그대로 들어간다.
 */
export function validateSectionContent(design: BuildDesign): string[] {
  const errors: string[] = [];
  for (const page of design.siteConfig.pages) {
    for (const section of page.sections) {
      const spec = SECTION_CONTENT_SPEC[section.type] as Record<string, FieldSpec>;
      const where = `페이지 ${page.id}의 섹션 ${section.id}(${section.type})`;
      const allowed = Object.keys(spec).join(", ");
      for (const [field, value] of Object.entries(section.content)) {
        const fieldSpec = spec[field];
        if (!fieldSpec) {
          errors.push(`${where}: content에 규격에 없는 필드 "${field}"가 있습니다. 쓸 수 있는 필드: ${allowed}`);
          continue;
        }
        if (fieldSpec === "textList") {
          if (!Array.isArray(value) || value.some((v) => typeof v !== "string")) {
            errors.push(`${where}: content.${field}는 문자열 배열이어야 합니다.`);
          }
          continue;
        }
        if (typeof fieldSpec === "object") {
          if (!Array.isArray(value) || value.some((v) => !isRecord(v))) {
            errors.push(`${where}: content.${field}는 객체 배열이어야 합니다 (항목 필드: ${fieldSpec.item.join(", ")}).`);
            continue;
          }
          const extra = new Set(value.flatMap((v) => Object.keys(v as Content)).filter((k) => !fieldSpec.item.includes(k)));
          for (const k of extra) {
            errors.push(
              `${where}: content.${field} 항목에 규격에 없는 필드 "${k}"가 있습니다. 쓸 수 있는 필드: ${fieldSpec.item.join(", ")}`,
            );
          }
        }
      }
    }
  }
  return errors;
}

/** 시스템 프롬프트에 넣을 규격 설명 */
export function sectionContentSpecText(): string {
  return (Object.entries(SECTION_CONTENT_SPEC) as [SectionType, Record<string, FieldSpec>][])
    .map(([type, spec]) => {
      const fields = Object.entries(spec).map(([name, f]) =>
        f === "text" ? name : f === "textList" ? `${name}: [문자열]` : `${name}: [{ ${f.item.join(", ")} }]`,
      );
      return `- ${type}: { ${fields.join(", ")} }`;
    })
    .join("\n");
}
