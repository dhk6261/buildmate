import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteRenderer } from "@/components/site/SiteRenderer";
import { getPreset, INDUSTRY_LABELS, PRESETS } from "@/lib/presets";
import { buildSiteConfig } from "@/lib/presets/build-config";

type Params = { presetId: string };

export function generateStaticParams(): Params[] {
  return PRESETS.map((p) => ({ presetId: p.id }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const preset = getPreset((await params).presetId);
  return { title: preset ? `${preset.name} 미리보기 | 빌드메이트` : "미리보기 | 빌드메이트" };
}

export default async function PresetPreviewPage({ params }: { params: Promise<Params> }) {
  const preset = getPreset((await params).presetId);
  if (!preset) notFound();
  const config = buildSiteConfig(preset);
  const siblings = PRESETS.filter((p) => p.industry === preset.industry && p.id !== preset.id);

  return (
    <main>
      <div className="border-b border-line bg-brand-soft px-5 py-3 sm:px-8">
        <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-x-4 gap-y-2 text-sm">
          <p className="min-w-0 break-keep text-ink">
            <span className="font-bold">{preset.name}</span>
            <span className="text-muted"> · {INDUSTRY_LABELS[preset.industry]} · 예시 가게로 보는 미리보기</span>
          </p>
          <nav aria-label="다른 분위기" className="flex flex-wrap gap-2">
            {siblings.map((p) => (
              <Link
                key={p.id}
                href={`/preview/${p.id}`}
                className="inline-flex min-h-11 items-center rounded-lg px-3 font-semibold text-brand hover:bg-surface"
              >
                {p.name} 보기
              </Link>
            ))}
            <Link href="/preview" className="inline-flex min-h-11 items-center rounded-lg px-3 font-semibold text-brand hover:bg-surface">
              전체 분위기
            </Link>
          </nav>
        </div>
      </div>
      <SiteRenderer config={config} pageId="home" />
    </main>
  );
}
