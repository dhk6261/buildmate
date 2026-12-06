import type { SiteConfig } from "@/lib/design-schema";

/**
 * 색 대비 계산 (WCAG 2.x 상대 휘도 공식).
 * 서버·브라우저 양쪽에서 쓰는 순수 함수만 둔다.
 */

export type Theme = SiteConfig["theme"];

export const MIN_CONTRAST = 4.5;

const BLACK = "#000000";
const WHITE = "#FFFFFF";

function channels(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function toHex([r, g, b]: [number, number, number]): string {
  return `#${[r, g, b].map((c) => Math.round(c).toString(16).padStart(2, "0")).join("")}`.toUpperCase();
}

export function luminance(hex: string): number {
  const [r, g, b] = channels(hex).map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrastRatio(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

/** 채운 색 위에 올릴 글씨 색: 흰색과 검은색 중 대비가 더 큰 쪽 */
export function onColor(fill: string): string {
  return contrastRatio(fill, WHITE) >= contrastRatio(fill, BLACK) ? WHITE : BLACK;
}

export type ContrastPair = {
  key: "text-on-background" | "primary-on-background" | "on-primary" | "on-secondary";
  label: string;
  foreground: string;
  background: string;
  ratio: number;
  ok: boolean;
};

/**
 * 테마에서 실제 화면에 쓰이는 글씨/바탕 조합 4가지를 검사한다.
 * - 본문 글씨 / 바탕
 * - 대표색 글씨(제목·링크) / 바탕
 * - 대표색 버튼 위 글씨
 * - 보조색 버튼·배지 위 글씨
 */
export function checkTheme(theme: Theme): ContrastPair[] {
  const pairs: Omit<ContrastPair, "ratio" | "ok">[] = [
    { key: "text-on-background", label: "본문 글씨와 바탕", foreground: theme.textColor, background: theme.backgroundColor },
    { key: "primary-on-background", label: "대표색 글씨와 바탕", foreground: theme.primaryColor, background: theme.backgroundColor },
    { key: "on-primary", label: "대표색 버튼 위 글씨", foreground: onColor(theme.primaryColor), background: theme.primaryColor },
    { key: "on-secondary", label: "보조색 버튼 위 글씨", foreground: onColor(theme.secondaryColor), background: theme.secondaryColor },
  ];
  return pairs.map((p) => {
    const ratio = contrastRatio(p.foreground, p.background);
    return { ...p, ratio: Math.round(ratio * 100) / 100, ok: ratio >= MIN_CONTRAST };
  });
}

/**
 * 글씨 색 fg를 바탕 bg에 대해 목표 대비가 나올 때까지 어둡게(또는 밝게) 조정한다.
 * 색상(색조)은 유지하고 밝기만 바꾼다. 조정할 필요가 없으면 그대로 돌려준다.
 */
export function adjustForContrast(fg: string, bg: string, target = MIN_CONTRAST): string {
  if (contrastRatio(fg, bg) >= target) return fg.toUpperCase();
  const towardBlack = luminance(bg) > 0.18;
  const base = channels(fg);
  for (let step = 1; step <= 100; step++) {
    const t = step / 100;
    const mixed = base.map((c) => (towardBlack ? c * (1 - t) : c + (255 - c) * t)) as [number, number, number];
    const hex = toHex(mixed);
    if (contrastRatio(hex, bg) >= target) return hex;
  }
  return towardBlack ? BLACK : WHITE;
}

/** a와 b를 섞는다. t=0이면 a, t=1이면 b */
export function mixColors(a: string, b: string, t: number): string {
  const ca = channels(a);
  const cb = channels(b);
  return toHex(ca.map((c, i) => c + (cb[i] - c) * t) as [number, number, number]);
}

/**
 * 대비가 모자란 조합을 자동으로 고친다 (에디터 "자동으로 고치기").
 * 바탕색은 그대로 두고 글씨색·대표색·보조색의 밝기만 조정한다.
 */
export function fixTheme(theme: Theme): Theme {
  const t = { ...theme };
  t.textColor = adjustForContrast(t.textColor, t.backgroundColor);
  t.primaryColor = adjustForContrast(t.primaryColor, t.backgroundColor);
  // 버튼 위 글씨(흰색/검은색 중 나은 쪽)와 4.5:1이 되도록 채운 색을 조정
  t.primaryColor = adjustForContrast(t.primaryColor, onColor(t.primaryColor));
  t.secondaryColor = adjustForContrast(t.secondaryColor, onColor(t.secondaryColor));
  // 버튼 쪽 조정으로 바탕 대비가 다시 낮아졌으면 한 번 더
  t.primaryColor = adjustForContrast(t.primaryColor, t.backgroundColor);
  return t;
}
