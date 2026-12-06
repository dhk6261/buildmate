/**
 * 에디터에서 내려받은 site.config.json 검사: npm run check:site-config -- <파일 경로>
 * SiteConfigSchema.parse 통과 여부와 구역 요약을 출력한다.
 */
import { readFileSync } from "node:fs";
import { SiteConfigSchema } from "../lib/design-schema";

const file = process.argv[2];
if (!file) {
  console.error("사용법: npm run check:site-config -- <site.config.json 경로>");
  process.exit(2);
}

try {
  const config = SiteConfigSchema.parse(JSON.parse(readFileSync(file, "utf-8")));
  console.log(`✓ SiteConfigSchema.parse 통과: ${file}`);
  console.log(`  가게: ${config.business.name} (${config.business.region})`);
  console.log(
    `  테마: 대표 ${config.theme.primaryColor} / 보조 ${config.theme.secondaryColor} / 바탕 ${config.theme.backgroundColor} / 글씨 ${config.theme.textColor} / ${config.theme.font} / ${config.theme.radius}`,
  );
  for (const page of config.pages) {
    console.log(`  페이지 ${page.id} 구역 순서:`);
    page.sections.forEach((s, i) =>
      console.log(`    ${i + 1}. ${s.type}${s.content.hidden === true ? " (꺼짐)" : ""} · 변형 ${String(s.content.variant ?? "-")} · "${s.heading}"`),
    );
  }
} catch (e) {
  console.error(`✗ 검사 실패: ${e instanceof Error ? e.message : String(e)}`);
  process.exit(1);
}
