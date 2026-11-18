import "server-only";
import * as cheerio from "cheerio";

const BODY_TEXT_LIMIT = 3_000;
const JS_RENDERED_THRESHOLD = 200;

export type ExtractedPage = {
  status: "ok" | "js_rendered";
  title?: string;
  description?: string;
  themeColor?: string;
  navLinks: string[];
  headings: string[];
  bodyText: string;
  bodyTextLength: number;
  colors: string[];
};

const clean = (s: string) => s.replace(/\s+/g, " ").trim();

function uniq(items: string[], max: number): string[] {
  const out: string[] = [];
  for (const item of items) {
    if (item && !out.includes(item)) out.push(item);
    if (out.length >= max) break;
  }
  return out;
}

/** #abc → #aabbcc, 소문자 6자리로 맞춘다. 형식이 아니면 null. */
export function normalizeHex(raw: string): string | null {
  const m = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(raw.trim());
  if (!m) return null;
  const hex = m[1].toLowerCase();
  return hex.length === 3 ? `#${hex.split("").map((c) => c + c).join("")}` : `#${hex}`;
}

function topColors(cssSources: string[], max: number): string[] {
  const counts = new Map<string, number>();
  const re = /#(?:[0-9a-f]{6}|[0-9a-f]{3})(?![0-9a-f])/gi;
  for (const src of cssSources) {
    for (const match of src.match(re) ?? []) {
      const hex = normalizeHex(match);
      if (hex) counts.set(hex, (counts.get(hex) ?? 0) + 1);
    }
  }
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, max)
    .map(([hex]) => hex);
}

/** HTML에서 분석에 필요한 신호만 뽑는다. */
export function extractPage(html: string): ExtractedPage {
  const $ = cheerio.load(html);

  const title = clean($("title").first().text()) || undefined;
  const description =
    clean($('meta[name="description"]').attr("content") ?? "") ||
    clean($('meta[property="og:description"]').attr("content") ?? "") ||
    undefined;
  const themeColor = normalizeHex($('meta[name="theme-color"]').attr("content") ?? "") ?? undefined;

  const navLinks = uniq(
    $("nav a, header a")
      .map((_, el) => clean($(el).text()))
      .get()
      .filter((t) => t.length > 0 && t.length <= 30),
    20,
  );

  const headings = uniq(
    $("h1, h2, h3")
      .map((_, el) => clean($(el).text()))
      .get()
      .filter((t) => t.length <= 100),
    30,
  );

  const cssSources = [
    ...$("[style]").map((_, el) => $(el).attr("style") ?? "").get(),
    ...$("style").map((_, el) => $(el).text()).get(),
  ];
  const colors = topColors(cssSources, 5);

  $("script, style, noscript, template, svg, iframe").remove();
  const fullText = clean($("body").text());

  return {
    status: fullText.length < JS_RENDERED_THRESHOLD ? "js_rendered" : "ok",
    title,
    description,
    themeColor,
    navLinks,
    headings,
    bodyText: fullText.slice(0, BODY_TEXT_LIMIT),
    bodyTextLength: fullText.length,
    colors,
  };
}
