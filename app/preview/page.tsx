import type { Metadata } from "next";
import Link from "next/link";
import { INDUSTRY_LABELS, PRESET_INDUSTRIES, presetsByIndustry } from "@/lib/presets";

export const metadata: Metadata = { title: "분위기 미리보기 | 빌드메이트" };

const SWATCH_KEYS = ["primaryColor", "secondaryColor", "backgroundColor", "textColor"] as const;
const SWATCH_LABELS: Record<(typeof SWATCH_KEYS)[number], string> = {
  primaryColor: "대표색",
  secondaryColor: "보조색",
  backgroundColor: "바탕색",
  textColor: "글씨색",
};

export default function PreviewIndexPage() {
  return (
    <main className="mx-auto w-full max-w-5xl px-5 py-10 sm:px-8">
      <h1 className="text-2xl font-bold text-ink sm:text-3xl">업종별 분위기 미리보기</h1>
      <p className="mt-2 break-keep text-muted">업종마다 두 가지 분위기를 준비했어요. 눌러서 예시 가게 홈페이지로 확인해 보세요.</p>

      {PRESET_INDUSTRIES.map((industry) => (
        <section key={industry} className="mt-10" aria-labelledby={`industry-${industry}`}>
          <h2 id={`industry-${industry}`} className="text-lg font-bold text-ink">
            {INDUSTRY_LABELS[industry]}
          </h2>
          <ul className="mt-4 grid gap-4 sm:grid-cols-2">
            {presetsByIndustry(industry).map((p) => (
              <li key={p.id}>
                <Link
                  href={`/preview/${p.id}`}
                  className="flex h-full flex-col gap-3 rounded-card border border-line bg-surface p-5 hover:border-brand focus-visible:outline-2 focus-visible:outline-brand"
                >
                  <span className="flex gap-1" aria-hidden="true">
                    {SWATCH_KEYS.map((k) => (
                      <span
                        key={k}
                        title={SWATCH_LABELS[k]}
                        className="size-8 rounded-md border border-line"
                        style={{ backgroundColor: p.theme[k] }}
                      />
                    ))}
                  </span>
                  <span className="text-lg font-bold text-ink">{p.name}</span>
                  <span className="break-keep text-sm text-muted">{p.description}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </main>
  );
}
