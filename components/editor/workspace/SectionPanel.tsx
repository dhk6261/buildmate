"use client";

import { ArrowDown, ArrowUp, PenLine } from "lucide-react";
import { SECTION_VARIANTS, type PresetSectionType } from "@/lib/presets/types";
import { isHidden, readVariant } from "@/lib/site/extensions";
import { SECTION_NAMES } from "@/lib/editor/labels";
import { editorButton, Segmented } from "../ui";
import type { PanelProps } from "./types";

const isKnown = (t: string): t is PresetSectionType => t in SECTION_VARIANTS;

/** "구역": 켜기/끄기, 위·아래로 옮기기, 디자인 2가지 중 고르기 */
export function SectionPanel({ config, update, onEditContent }: PanelProps & { onEditContent: (sectionId: string) => void }) {
  const sections = config.pages[0].sections;

  const move = (index: number, dir: -1 | 1) =>
    update((d) => {
      const list = d.pages[0].sections;
      const [item] = list.splice(index, 1);
      list.splice(index + dir, 0, item);
    });

  return (
    <div>
      <h2 className="mb-1 text-lg font-bold text-ink">구역 순서와 모양</h2>
      <p className="mb-4 text-sm break-keep text-muted">홈페이지는 위에서부터 이 순서대로 보여요.</p>
      <ol className="space-y-3">
        {sections.map((s, i) => {
          if (!isKnown(s.type)) return null;
          const type = s.type;
          const name = SECTION_NAMES[type];
          const hidden = isHidden(s);
          return (
            <li key={s.id} className={`rounded-lg border bg-surface p-3 ${hidden ? "border-dashed border-line" : "border-line"}`}>
              <div className="flex items-center gap-2">
                <span className="min-w-0 flex-1">
                  <span className={`block font-bold ${hidden ? "text-muted" : "text-ink"}`}>
                    {i + 1}. {name}
                  </span>
                  {s.heading && <span className="block truncate text-sm text-muted">{s.heading}</span>}
                </span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={!hidden}
                  onClick={() => update((d) => void (d.pages[0].sections[i].content.hidden = !hidden))}
                  className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-lg px-2 text-sm font-semibold text-ink focus-visible:outline-2 focus-visible:outline-brand"
                >
                  <span aria-hidden="true" className={`relative h-6 w-11 rounded-full transition-colors motion-reduce:transition-none ${hidden ? "bg-line" : "bg-brand"}`}>
                    <span className={`absolute top-0.5 size-5 rounded-full bg-surface transition-[left] motion-reduce:transition-none ${hidden ? "left-0.5" : "left-[22px]"}`} />
                  </span>
                  <span className="sr-only">{name} 보이기 </span>
                  {hidden ? "꺼짐" : "켜짐"}
                </button>
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-2">
                <button type="button" className={editorButton.icon} aria-label={`${name} 위로 올리기`} disabled={i === 0} onClick={() => move(i, -1)}>
                  <ArrowUp aria-hidden="true" className="size-5" />
                </button>
                <button
                  type="button"
                  className={editorButton.icon}
                  aria-label={`${name} 아래로 내리기`}
                  disabled={i === sections.length - 1}
                  onClick={() => move(i, 1)}
                >
                  <ArrowDown aria-hidden="true" className="size-5" />
                </button>
                <button type="button" className={`${editorButton.ghost} ml-auto`} onClick={() => onEditContent(s.id)}>
                  <PenLine aria-hidden="true" className="size-5" /> 글 고치기
                </button>
              </div>

              {!hidden && (
                <Segmented
                  label={`${name} 모양`}
                  className="mt-3 flex w-full"
                  value={readVariant(type, s.content) as string}
                  onChange={(v) => update((d) => void (d.pages[0].sections[i].content.variant = v))}
                  options={SECTION_VARIANTS[type].map((v) => ({ id: v.id as string, label: v.label }))}
                />
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
