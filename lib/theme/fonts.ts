import { Gowun_Dodum, Nanum_Myeongjo, Noto_Sans_KR } from "next/font/google";
import type { FONT_OPTIONS } from "@/lib/design-schema";

/**
 * 사이트 렌더러용 한글 글꼴 4종.
 * Pretendard는 app/globals.css에서 CDN으로 이미 불러오고, 나머지 3종은 next/font로 자체 호스팅한다.
 * 글꼴 파일이 늦게 와도 자리가 흔들리지 않게 display: swap + 대체 글꼴을 둔다.
 */
const notoSansKr = Noto_Sans_KR({ weight: ["400", "500", "700"], subsets: ["latin"], variable: "--font-noto-sans-kr", display: "swap" });
const nanumMyeongjo = Nanum_Myeongjo({ weight: ["400", "700", "800"], subsets: ["latin"], variable: "--font-nanum-myeongjo", display: "swap" });
const gowunDodum = Gowun_Dodum({ weight: "400", subsets: ["latin"], variable: "--font-gowun-dodum", display: "swap" });

/** 렌더러 바깥 요소에 붙여야 글꼴 변수가 생긴다 */
export const SITE_FONT_CLASSES = [notoSansKr.variable, nanumMyeongjo.variable, gowunDodum.variable].join(" ");

const SANS_FALLBACK = '-apple-system, BlinkMacSystemFont, "Apple SD Gothic Neo", "Malgun Gothic", system-ui, sans-serif';

export const FONT_STACKS: Record<(typeof FONT_OPTIONS)[number], string> = {
  Pretendard: `"Pretendard Variable", Pretendard, ${SANS_FALLBACK}`,
  "Noto Sans KR": `var(--font-noto-sans-kr), ${SANS_FALLBACK}`,
  "Nanum Myeongjo": `var(--font-nanum-myeongjo), "AppleMyungjo", "Batang", serif`,
  "Gowun Dodum": `var(--font-gowun-dodum), ${SANS_FALLBACK}`,
};
