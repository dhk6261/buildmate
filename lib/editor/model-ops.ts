import {
  BLOCK_LABELS,
  DEFAULT_PREVIEW_COLOR,
  type BlockContent,
  type BlockKind,
  type PreviewBlockEntry,
  type PreviewModel,
} from "@/components/preview/preview-model";

/** 편집기에서 다루는 값. 미리보기 모델을 그대로 쓴다. */
export type EditorModel = PreviewModel;

/** 편집기에서 새로 넣을 수 있는 섹션 (정보 전달형 업종 기준 순서) */
export const ADDABLE_BLOCKS: BlockKind[] = [
  "about",
  "notice",
  "menu",
  "gallery",
  "map",
  "faq",
  "inquiry",
  "reservation",
  "reviews",
  "sns",
  "cta",
];

/** 제목·본문을 직접 고칠 수 있는 섹션 */
export const BODY_BLOCKS: BlockKind[] = ["about", "cta"];
/** 항목 목록(한 줄씩)을 고칠 수 있는 섹션 */
export const ITEM_BLOCKS: BlockKind[] = ["notice", "faq", "sns"];

export const COLOR_PRESETS: { name: string; primary: string; background: string; text: string }[] = [
  { name: "바다", primary: "#1e5fa8", background: "#ffffff", text: "#111827" },
  { name: "숲", primary: "#2f6b3a", background: "#fbfaf5", text: "#1f2a1f" },
  { name: "흙", primary: "#8a5a2b", background: "#fffaf3", text: "#2b2118" },
  { name: "노을", primary: "#c2410c", background: "#fffbf7", text: "#1f1a17" },
  { name: "먹색", primary: "#111827", background: "#f8f8f6", text: "#111827" },
];

const HEX = /^#[0-9a-fA-F]{6}$/;
export const isHex = (v: string) => HEX.test(v);

export function emptyContent(kind: BlockKind): BlockContent {
  return { heading: BLOCK_LABELS[kind], body: "", items: [], ctaLabel: kind === "cta" ? "문의하기" : "" };
}

/** 블록마다 content를 채워 둔다. 편집 입력칸이 늘 값을 가지도록 하기 위함. */
export function normalize(model: PreviewModel): EditorModel {
  return {
    ...model,
    introPlaceholder: false,
    primaryColor: isHex(model.primaryColor) ? model.primaryColor : DEFAULT_PREVIEW_COLOR,
    blocks: model.blocks.map((b) => ({
      ...b,
      content: b.content ? { ...b.content, heading: b.content.heading || BLOCK_LABELS[b.kind] } : emptyContent(b.kind),
    })),
  };
}

/** 미리보기 상단 메뉴는 앞쪽 섹션 세 개의 제목으로 만든다. */
export function withNav(model: EditorModel): EditorModel {
  return {
    ...model,
    heroTitle: model.name,
    nav: model.blocks
      .filter((b) => b.kind !== "cta")
      .slice(0, 3)
      .map((b) => ({ key: b.key, label: b.content?.heading || BLOCK_LABELS[b.kind], active: false })),
  };
}

export function moveBlock(model: EditorModel, index: number, delta: -1 | 1): EditorModel {
  const target = index + delta;
  if (target < 0 || target >= model.blocks.length) return model;
  const blocks = [...model.blocks];
  [blocks[index], blocks[target]] = [blocks[target], blocks[index]];
  return { ...model, blocks };
}

export function removeBlock(model: EditorModel, index: number): EditorModel {
  return { ...model, blocks: model.blocks.filter((_, i) => i !== index) };
}

export function addBlock(model: EditorModel, kind: BlockKind): EditorModel {
  const entry: PreviewBlockEntry = { key: `${kind}-${Date.now().toString(36)}`, kind, content: emptyContent(kind) };
  return { ...model, blocks: [...model.blocks, entry] };
}

export function updateBlock(model: EditorModel, index: number, patch: Partial<BlockContent>): EditorModel {
  return {
    ...model,
    blocks: model.blocks.map((b, i) =>
      i === index ? { ...b, content: { ...(b.content ?? emptyContent(b.kind)), ...patch } } : b,
    ),
  };
}

/** 항목을 한 줄에 하나씩 적는다. FAQ는 "질문 | 답변" 형식. */
export function itemsToText(items: BlockContent["items"]): string {
  return items.map((i) => (i.detail ? `${i.label} | ${i.detail}` : i.label)).join("\n");
}

export function textToItems(text: string): BlockContent["items"] {
  return text
    .split("\n")
    .map((line) => {
      const [label, ...rest] = line.split("|");
      return { label: label.trim(), detail: rest.join("|").trim() };
    })
    .filter((i) => i.label || i.detail);
}

const DRAFT_KEY = "buildmate:editor-draft";

export function saveDraft(model: EditorModel): void {
  try {
    localStorage.setItem(DRAFT_KEY, JSON.stringify({ savedAt: Date.now(), model }));
  } catch {
    // 저장소를 쓸 수 없는 환경에서는 조용히 넘어간다.
  }
}

export function loadDraft(): EditorModel | null {
  try {
    const raw = localStorage.getItem(DRAFT_KEY);
    if (!raw) return null;
    const { model } = JSON.parse(raw) as { model: EditorModel };
    return model && Array.isArray(model.blocks) && typeof model.name === "string" ? normalize(model) : null;
  } catch {
    return null;
  }
}

export function clearDraft(): void {
  try {
    localStorage.removeItem(DRAFT_KEY);
  } catch {
    // 무시
  }
}

/** 팀에 넘기는 제작 요청서. 팀은 이 값을 site.config로 옮겨 실제 사이트를 만든다. */
export function buildRequest(model: EditorModel, memo: string) {
  return {
    kind: "buildmate-build-request",
    version: 1,
    createdAt: new Date().toISOString(),
    memo: memo.trim(),
    site: {
      name: model.name,
      intro: model.intro,
      heroButton: model.ctaLabel,
      theme: { primaryColor: model.primaryColor, backgroundColor: model.backgroundColor, textColor: model.textColor },
      contact: { address: model.address, phone: model.phone, hours: model.hours },
      priceItems: model.priceItems,
      sections: model.blocks.map((b) => ({ type: b.kind, ...(b.content ?? emptyContent(b.kind)) })),
    },
  };
}
