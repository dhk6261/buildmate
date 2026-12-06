import { GANGWON_REGIONS, type SiteConfig } from "@/lib/design-schema";
import { buildSiteConfig, DEFAULT_HEADINGS } from "@/lib/presets/build-config";
import type { DesignPreset, PresetIndustry } from "@/lib/presets/types";
import type { SampleBusiness } from "@/lib/samples/site-types";
import { hasVisibleContent } from "./fields";
import { HERO_BUTTON_LABELS, MENU_HEADINGS } from "./labels";

/**
 * 시작 3단계에서 받는 값과, 그 값으로 첫 SiteConfig를 만드는 함수.
 * 샘플 업체 글을 섞지 않는다: 사장님이 넣은 값과 그 값으로 만든 문장만 쓰고, 내용이 없는 구역은 꺼 둔다.
 */

export type Region = (typeof GANGWON_REGIONS)[number];

export type StartDraft = {
  industry: PresetIndustry | null;
  name: string;
  region: Region | "";
  tagline: string;
  presetId: string | null;
  address: string;
  phone: string;
  hours: string;
  prices: { name: string; price: string }[];
  sns: string[];
};

export const EMPTY_DRAFT: StartDraft = {
  industry: null,
  name: "",
  region: "",
  tagline: "",
  presetId: null,
  address: "",
  phone: "",
  hours: "",
  prices: [{ name: "", price: "" }],
  sns: [""],
};

export type DraftErrors = Partial<Record<string, string>>;

const URL_RE = /^https?:\/\/[^\s.]+\.[^\s]+$/i;

export function validateStep(step: 1 | 2 | 3, d: StartDraft): DraftErrors {
  const e: DraftErrors = {};
  if (step === 1) {
    if (!d.industry) e.industry = "가게 종류를 골라 주세요.";
    if (!d.name.trim()) e.name = "가게 이름을 적어 주세요.";
    else if (d.name.trim().length > 50) e.name = "가게 이름은 50자까지 쓸 수 있어요.";
    if (!d.region) e.region = "가게가 있는 시군을 골라 주세요.";
    if (!d.tagline.trim()) e.tagline = "가게를 한 줄로 소개해 주세요.";
    else if (d.tagline.trim().length > 60) e.tagline = "한 줄 소개는 60자까지 쓸 수 있어요.";
  }
  if (step === 2 && !d.presetId) e.presetId = "마음에 드는 분위기를 하나 골라 주세요.";
  if (step === 3) {
    d.sns.forEach((u, i) => {
      if (u.trim() && !URL_RE.test(u.trim())) e[`sns-${i}`] = "https://로 시작하는 주소를 넣어 주세요.";
    });
    d.prices.forEach((p, i) => {
      if (p.price.trim() && !p.name.trim()) e[`price-${i}`] = "가격에 맞는 이름도 적어 주세요.";
    });
  }
  return e;
}

/** SNS 주소로 이름을 정한다 */
export function snsLabel(url: string): string {
  if (/instagram\.com/i.test(url)) return "인스타그램";
  if (/youtube\.com|youtu\.be/i.test(url)) return "유튜브";
  if (/blog\.naver\.com/i.test(url)) return "네이버 블로그";
  if (/kakao\.com/i.test(url)) return "카카오톡 채널";
  if (/facebook\.com/i.test(url)) return "페이스북";
  return "홈페이지";
}

/** 시작 단계 값 → 렌더러가 읽는 업체 정보·구역 글 */
export function draftToSample(d: StartDraft): SampleBusiness {
  const industry = d.industry ?? "retail";
  const name = d.name.trim();
  const tagline = d.tagline.trim();
  const phone = d.phone.trim();
  const region = (d.region || "춘천시") as Region;
  const prices = d.prices.filter((p) => p.name.trim()).map((p) => ({ name: p.name.trim(), price: p.price.trim(), description: "" }));
  const sns = d.sns.map((u) => u.trim()).filter((u) => URL_RE.test(u));
  const hours = d.hours.trim();

  return {
    industry,
    business: {
      name,
      region,
      tagline,
      ...(d.address.trim() ? { address: d.address.trim() } : {}),
      ...(phone ? { phone } : {}),
      ...(hours ? { hours } : {}),
    },
    headings: { ...DEFAULT_HEADINGS, menu_price: MENU_HEADINGS[industry], contact: "연락처", cta_banner: "편하게 물어보세요" },
    content: {
      // 큰 제목은 비워 두어 가게 이름을 따라가게 한다
      hero: { subheading: tagline, ctaLabel: HERO_BUTTON_LABELS[industry], ctaHref: "#contact", imageUrl: "" },
      about: { body: `${region}에 있는 ${name}입니다.\n${tagline}` },
      gallery: { items: [1, 2, 3, 4].map(() => ({ imageUrl: "", caption: "" })) },
      menu_price: { items: prices },
      hours: { hours, closedDays: "" },
      // 주소·전화는 비워 두면 가게 정보 값을 쓰므로, 가게 정보만 고쳐도 모든 구역이 따라 바뀐다
      location_map: { address: "", directions: "", parking: "" },
      contact: { phone: "", email: "", hours: "" },
      notice: { source: "notices", emptyMessage: "새 소식이 없습니다.", items: [] },
      faq: { items: [] },
      sns_links: { items: sns.map((url) => ({ label: snsLabel(url), url })) },
      cta_banner: {
        body: phone ? "궁금한 점은 전화로 편하게 물어보세요." : "궁금한 점은 편하게 물어보세요.",
        ctaLabel: phone ? "전화하기" : "연락처 보기",
        ctaHref: phone ? `tel:${phone.replace(/[^0-9+]/g, "")}` : "#contact",
      },
    },
  };
}

/** 프리셋 + 시작 단계 값 → 첫 SiteConfig. 내용이 없는 구역은 꺼 둔다 (content.hidden) */
export function draftToConfig(d: StartDraft, preset: DesignPreset): SiteConfig {
  const sample = draftToSample(d);
  const config = buildSiteConfig(preset, sample);
  for (const page of config.pages)
    for (const s of page.sections) {
      if (s.type === "hero") s.heading = "";
      if (!hasVisibleContent(s, sample.business)) s.content.hidden = true;
    }
  return config;
}
