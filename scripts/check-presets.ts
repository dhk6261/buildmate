/**
 * 프리셋 검사: npm run check:presets
 * 1) 프리셋마다 SiteConfigSchema.shape.theme 검증
 * 2) 글씨/바탕 4가지 조합의 대비가 4.5:1 이상인지
 * 3) 추천 구역 순서의 구조 검사 (id 중복, 구역 중복, 업종별 2개)
 */
import { SiteConfigSchema } from "../lib/design-schema";
import { PRESETS, PRESET_INDUSTRIES } from "../lib/presets";
import { checkTheme, MIN_CONTRAST } from "../lib/theme/contrast";

let failures = 0;
const fail = (msg: string) => {
  failures++;
  console.log(`  ✗ ${msg}`);
};

console.log(`프리셋 ${PRESETS.length}개 검사 (대비 기준 ${MIN_CONTRAST}:1)\n`);

const ids = new Set<string>();
for (const p of PRESETS) {
  console.log(`[${p.id}] ${p.name}`);
  if (ids.has(p.id)) fail(`id 중복`);
  ids.add(p.id);

  const parsed = SiteConfigSchema.shape.theme.safeParse(p.theme);
  if (parsed.success) console.log(`  ✓ theme 스키마 통과`);
  else fail(`theme 스키마 오류: ${parsed.error.issues.map((i) => `${i.path.join(".")} ${i.message}`).join(", ")}`);

  for (const pair of checkTheme(p.theme)) {
    const line = `${pair.label} ${pair.foreground} / ${pair.background} = ${pair.ratio.toFixed(2)}:1`;
    if (pair.ok) console.log(`  ✓ ${line}`);
    else fail(line);
  }

  const types = p.sections.map((s) => s.type);
  if (new Set(types).size !== types.length) fail(`구역 종류 중복: ${types.join(", ")}`);
  if (types[0] !== "hero") fail(`첫 구역이 hero가 아님`);
}

for (const ind of PRESET_INDUSTRIES) {
  const n = PRESETS.filter((p) => p.industry === ind).length;
  if (n !== 2) fail(`${ind}: 프리셋 ${n}개 (2개여야 함)`);
}

console.log(`\n결과: 미달·오류 ${failures}건`);
process.exit(failures ? 1 : 0);
