import type { FEATURE_KEYS, SiteConfig } from "@/lib/design-schema";

export type FeatureKey = (typeof FEATURE_KEYS)[number];

/** 입력 화면에서 넘기는 값. BusinessInput의 일부와 모양이 같아 BusinessInput을 그대로 넘겨도 된다. */
export type PreviewInput = {
  businessName: string;
  description: string;
  features: readonly FeatureKey[];
  coreInfo?: {
    address?: string;
    phone?: string;
    hours?: string;
    priceItems?: readonly { name: string; price: string }[];
  };
  designPreference?: { primaryColor?: string };
};

/** config를 넘길 때 pageId를 주면 그 페이지의 섹션만 그린다. 없으면 홈(첫 페이지)을 그린다. */
export type PreviewSource = { input: PreviewInput } | { config: SiteConfig; pageId?: string };

export type BlockKind = "reservation" | "inquiry" | "notice" | "menu" | "gallery" | "map" | "reviews";

export type PreviewModel = {
  name: string;
  /** 히어로 제목. 홈이면 업체명, 다른 페이지면 페이지 이름 */
  heroTitle: string;
  nav: { key: string; label: string; active: boolean }[];
  /** 소개가 비었을 때 회색 막대를 보여줄지 (입력 중일 때만) */
  introPlaceholder: boolean;
  /** 히어로 버튼 글자. 없으면 색만 칠한 빈 버튼을 그린다. */
  ctaLabel: string;
  intro: string;
  primaryColor: string;
  backgroundColor: string;
  textColor: string;
  address: string;
  phone: string;
  hours: string;
  priceItems: { name: string; price: string }[];
  blocks: BlockKind[];
};

/** 대표 색상을 고르지 않았을 때 쓰는 기본색 (서비스 포인트 색) */
export const DEFAULT_PREVIEW_COLOR = "#1e5fa8";

export const BLOCK_LABELS: Record<BlockKind, string> = {
  reservation: "예약",
  inquiry: "문의",
  notice: "공지사항",
  menu: "메뉴·가격",
  gallery: "사진",
  map: "오시는 길",
  reviews: "후기",
};

/** 기능 → 미리보기 블록. admin_dashboard는 방문객 화면에 보이지 않으므로 블록이 없다. */
const FEATURE_BLOCK: Partial<Record<FeatureKey, BlockKind>> = {
  reservation: "reservation",
  inquiry: "inquiry",
  notice_board: "notice",
  menu_management: "menu",
  gallery_management: "gallery",
  map: "map",
  reviews: "reviews",
};

const SECTION_BLOCK: Partial<Record<string, BlockKind>> = {
  reservation_form: "reservation",
  inquiry_form: "inquiry",
  notice: "notice",
  menu_price: "menu",
  gallery: "gallery",
  location_map: "map",
  reviews: "reviews",
};

const HEX = /^#[0-9a-fA-F]{6}$/;
const text = (v: unknown) => (typeof v === "string" ? v.trim() : "");

function fromInput(input: PreviewInput): PreviewModel {
  const priceItems = (input.coreInfo?.priceItems ?? [])
    .map((p) => ({ name: p.name.trim(), price: p.price.trim() }))
    .filter((p) => p.name || p.price);
  const blocks: BlockKind[] = [];
  for (const f of input.features) {
    const block = FEATURE_BLOCK[f];
    if (block && !blocks.includes(block)) blocks.push(block);
  }
  // 가격표를 입력했으면 메뉴 관리 기능을 고르지 않아도 가격표 블록을 보여준다.
  if (priceItems.length > 0 && !blocks.includes("menu")) blocks.unshift("menu");
  const color = input.designPreference?.primaryColor;
  const name = input.businessName.trim();
  return {
    name,
    heroTitle: name,
    introPlaceholder: true,
    ctaLabel: blocks.includes("reservation") ? "예약하기" : blocks.includes("inquiry") ? "문의하기" : "",
    nav: blocks.slice(0, 3).map((b) => ({ key: b, label: BLOCK_LABELS[b], active: false })),
    intro: input.description.trim(),
    primaryColor: color && HEX.test(color) ? color : DEFAULT_PREVIEW_COLOR,
    backgroundColor: "#ffffff",
    textColor: "#111827",
    address: text(input.coreInfo?.address),
    phone: text(input.coreInfo?.phone),
    hours: text(input.coreInfo?.hours),
    priceItems,
    blocks,
  };
}

function fromConfig(config: SiteConfig, pageId?: string): PreviewModel {
  const visitorPages = config.pages.filter((p) => p.access.includes("visitor"));
  const page =
    config.pages.find((p) => p.id === pageId) ?? config.pages.find((p) => p.path === "/") ?? visitorPages[0] ?? config.pages[0];
  const isHome = page.path === "/";
  const blocks: BlockKind[] = [];
  let intro = "";
  let ctaLabel = "";
  for (const section of page.sections) {
    if (section.type === "hero" && !ctaLabel) ctaLabel = text(section.content.ctaLabel);
    if (section.type === "hero" && !intro) intro = text(section.content.subheading);
    if (section.type === "about" && !intro) intro = text(section.content.body);
    const block = SECTION_BLOCK[section.type];
    if (block && !blocks.includes(block)) blocks.push(block);
  }
  // 가격표는 어느 페이지에 있든 메뉴 블록에 쓴다.
  let priceItems: PreviewModel["priceItems"] = [];
  for (const p of config.pages) {
    const items = p.sections.find((s) => s.type === "menu_price")?.content.items;
    if (Array.isArray(items)) {
      priceItems = items.map((item: unknown) => {
        const r = (item ?? {}) as Record<string, unknown>;
        return { name: text(r.name), price: text(r.price) };
      });
      break;
    }
  }
  const { business, theme } = config;
  return {
    name: business.name,
    heroTitle: isHome ? business.name : page.title,
    introPlaceholder: false,
    ctaLabel,
    nav: config.pages
      .filter((p) => p.showInNav && p.path !== "/")
      .map((p) => ({ key: p.id, label: p.title, active: p.id === page.id })),
    intro: intro || (isHome ? business.tagline : ""),
    primaryColor: theme.primaryColor,
    backgroundColor: theme.backgroundColor,
    textColor: theme.textColor,
    address: text(business.address),
    phone: text(business.phone),
    hours: text(business.hours),
    priceItems: priceItems.filter((p) => p.name || p.price),
    blocks,
  };
}

export function toPreviewModel(source: PreviewSource): PreviewModel {
  return "config" in source ? fromConfig(source.config, source.pageId) : fromInput(source.input);
}
