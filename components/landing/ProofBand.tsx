import { LayoutList, Palette, Store, Type } from "lucide-react";
import { FONT_OPTIONS } from "@/lib/design-schema";
import { INDUSTRY_LABELS, PRESET_INDUSTRIES, PRESETS, SECTION_VARIANTS } from "@/lib/presets";
import { StatTile } from "@/components/ui/StatTile";

// 숫자는 에디터가 실제로 쓰는 값에서 센다 (프리셋·구역·글꼴이 늘면 함께 바뀐다)
const SECTION_TYPES = Object.keys(SECTION_VARIANTS).length;
const VARIANTS_PER_SECTION = Math.min(...Object.values(SECTION_VARIANTS).map((v) => v.length));

const STATS = [
  { label: "맞춤 업종", value: `${PRESET_INDUSTRIES.length}가지`, detail: PRESET_INDUSTRIES.map((i) => INDUSTRY_LABELS[i]).join(", "), icon: <Store size={16} /> },
  { label: "고를 수 있는 분위기", value: `${PRESETS.length}가지`, detail: "업종마다 어울리게 맞춘 디자인", icon: <Palette size={16} /> },
  { label: "넣을 수 있는 구역", value: `${SECTION_TYPES}가지`, detail: `구역마다 모양 ${VARIANTS_PER_SECTION}가지 중 선택`, icon: <LayoutList size={16} /> },
  { label: "한글 글꼴", value: `${FONT_OPTIONS.length}가지`, detail: "색상은 원하는 대로 직접 지정", icon: <Type size={16} /> },
];

/** 에디터에서 직접 고를 수 있는 것 */
export function ProofBand() {
  return (
    <section aria-labelledby="proof-title">
      <h2 id="proof-title" className="sr-only">
        에디터에서 고를 수 있는 것
      </h2>
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4">
        {STATS.map((s) => (
          <StatTile key={s.label} {...s} />
        ))}
      </div>
    </section>
  );
}
