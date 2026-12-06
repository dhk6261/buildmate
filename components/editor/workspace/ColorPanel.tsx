"use client";

import { AlertTriangle, Check, Wand2 } from "lucide-react";
import { PRESETS } from "@/lib/presets";
import { checkTheme, fixTheme } from "@/lib/theme/contrast";
import { COLOR_FIELDS, RADIUS_LABELS } from "@/lib/editor/labels";
import type { SiteConfig } from "@/lib/design-schema";
import { editorButton, Segmented } from "../ui";
import type { PanelProps } from "./types";

type Radius = SiteConfig["theme"]["radius"];

/** "색상": 색 견본 4개, 대비 경고와 자동 보정, 다른 분위기 색 가져오기, 모서리 모양 */
export function ColorPanel({ config, update }: PanelProps) {
  const theme = config.theme;
  const problems = checkTheme(theme).filter((p) => !p.ok);

  return (
    <div className="space-y-8">
      <section aria-labelledby="color-title">
        <h2 id="color-title" className="mb-3 text-lg font-bold text-ink">
          색 바꾸기
        </h2>
        <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
          {COLOR_FIELDS.map((f) => (
            <li key={f.key}>
              <label className="flex min-h-14 cursor-pointer items-center gap-3 rounded-lg border border-line bg-surface p-2 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-brand">
                <input
                  type="color"
                  value={theme[f.key].toLowerCase()}
                  onChange={(e) => update((d) => void (d.theme[f.key] = e.target.value.toUpperCase()), `color-${f.key}`)}
                  className="size-11 shrink-0 cursor-pointer rounded-md border border-line bg-surface p-0.5"
                />
                <span className="min-w-0">
                  <span className="block font-semibold text-ink">{f.label}</span>
                  <span className="block text-sm break-keep text-muted">{f.hint}</span>
                </span>
              </label>
            </li>
          ))}
        </ul>

        <div aria-live="polite" className="mt-4">
          {problems.length > 0 ? (
            <div role="alert" className="rounded-lg border border-warning bg-surface p-4">
              <p className="flex items-center gap-2 font-bold text-ink">
                <AlertTriangle aria-hidden="true" className="size-5 shrink-0 text-warning" />
                글씨가 잘 안 보일 수 있어요
              </p>
              <ul className="mt-2 list-disc space-y-1 pl-6 text-sm text-ink">
                {problems.map((p) => (
                  <li key={p.key} className="break-keep">
                    {p.label}의 색 차이가 작아요
                  </li>
                ))}
              </ul>
              <button type="button" className={`${editorButton.primary} mt-3`} onClick={() => update((d) => void (d.theme = fixTheme(d.theme)))}>
                <Wand2 aria-hidden="true" className="size-5" /> 잘 보이게 자동으로 고치기
              </button>
            </div>
          ) : (
            <p className="flex items-center gap-2 text-sm text-success">
              <Check aria-hidden="true" className="size-4" /> 모든 글씨가 잘 보이는 색 조합이에요
            </p>
          )}
        </div>
      </section>

      <section aria-labelledby="palette-title">
        <h2 id="palette-title" className="mb-1 text-lg font-bold text-ink">
          다른 분위기 색 가져오기
        </h2>
        <p className="mb-3 text-sm text-muted">누르면 색 4가지만 바뀌어요.</p>
        <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {PRESETS.map((p) => (
            <li key={p.id}>
              <button
                type="button"
                onClick={() =>
                  update((d) => {
                    d.theme.primaryColor = p.theme.primaryColor;
                    d.theme.secondaryColor = p.theme.secondaryColor;
                    d.theme.backgroundColor = p.theme.backgroundColor;
                    d.theme.textColor = p.theme.textColor;
                  })
                }
                className="flex min-h-12 w-full items-center gap-3 rounded-lg border border-line bg-surface px-3 py-2 text-left hover:border-brand focus-visible:outline-2 focus-visible:outline-brand"
              >
                <span aria-hidden="true" className="flex shrink-0">
                  {COLOR_FIELDS.map((f) => (
                    <span key={f.key} className="-mr-1 size-6 rounded-full border-2 border-surface" style={{ backgroundColor: p.theme[f.key] }} />
                  ))}
                </span>
                <span className="text-sm font-semibold text-ink">{p.name}</span>
              </button>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="radius-title">
        <h2 id="radius-title" className="mb-3 text-lg font-bold text-ink">
          모서리 모양
        </h2>
        <Segmented<Radius>
          label="모서리 모양"
          className="flex w-full flex-wrap"
          value={theme.radius}
          onChange={(r) => update((d) => void (d.theme.radius = r))}
          options={(Object.keys(RADIUS_LABELS) as Radius[]).map((r) => ({ id: r, label: RADIUS_LABELS[r] }))}
        />
      </section>
    </div>
  );
}
