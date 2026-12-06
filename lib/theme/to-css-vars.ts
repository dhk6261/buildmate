import type { CSSProperties } from "react";
import { adjustForContrast, mixColors, onColor, type Theme } from "./contrast";
import { FONT_STACKS } from "./fonts";

/**
 * SiteConfig.theme → 사이트 렌더러 CSS 변수.
 * 컴포넌트는 색을 직접 쓰지 않고 bg-site-primary 같은 토큰(app/globals.css)으로만 이 변수를 읽는다.
 *
 * 테마 4색에서 파생하는 색
 * - surface: 바탕을 흰색 쪽으로 60% 섞은 색 (번갈아 나오는 구역, 칸 바탕)
 * - line: 글씨색을 바탕에 15% 섞은 색 (구분선)
 * - tint: 대표색을 바탕에 14% 섞은 색 (사진이 없을 때 대신 보여 주는 단색 블록)
 * - muted: 보조 글씨. 바탕·surface 양쪽에서 4.5:1 이상이 되도록 보정
 */

const RADIUS: Record<Theme["radius"], string> = {
  none: "0px",
  small: "4px",
  medium: "10px",
  large: "18px",
};

const WHITE = "#FFFFFF";

export type SiteCssVars = CSSProperties & Record<`--site-${string}`, string>;

export function themeToCssVars(theme: Theme): SiteCssVars {
  const bg = theme.backgroundColor;
  const surface = mixColors(bg, WHITE, 0.6);
  const muted = adjustForContrast(adjustForContrast(mixColors(theme.textColor, bg, 0.25), bg), surface);
  return {
    "--site-primary": theme.primaryColor,
    "--site-on-primary": onColor(theme.primaryColor),
    "--site-secondary": theme.secondaryColor,
    "--site-on-secondary": onColor(theme.secondaryColor),
    "--site-bg": bg,
    "--site-text": theme.textColor,
    "--site-muted": muted,
    "--site-surface": surface,
    "--site-line": mixColors(bg, theme.textColor, 0.15),
    "--site-tint": mixColors(bg, theme.primaryColor, 0.14),
    "--site-radius": RADIUS[theme.radius],
    "--site-font": FONT_STACKS[theme.font],
  };
}
