"use client";

import { useEffect, useRef } from "react";
import { SECTION_FORMS } from "@/lib/editor/fields";
import { SECTION_NAMES } from "@/lib/editor/labels";
import { SECTION_VARIANTS, type PresetSectionType } from "@/lib/presets/types";
import { isHidden } from "@/lib/site/extensions";
import { editorButton, editorInputClass, TextArea, TextInput } from "../ui";
import { ListEditor } from "./ListEditor";
import type { PanelProps } from "./types";

const isKnown = (t: string): t is PresetSectionType => t in SECTION_VARIANTS;
const str = (v: unknown) => (typeof v === "string" ? v : "");

type Props = PanelProps & { selectedId: string | null; onSelect: (id: string) => void };

/** "내용": 가게 정보 + 고를 구역의 글. 미리보기에서 구역을 누르면 그 구역이 골라진 채로 열린다 */
export function ContentPanel({ config, update, selectedId, onSelect }: Props) {
  const sections = config.pages[0].sections.filter((s) => isKnown(s.type));
  const index = config.pages[0].sections.findIndex((s) => s.id === selectedId);
  const section = index >= 0 ? config.pages[0].sections[index] : null;
  const formTop = useRef<HTMLHeadingElement>(null);
  const listDef = section && isKnown(section.type) ? SECTION_FORMS[section.type].list : undefined;

  // 미리보기에서 구역을 눌러 들어오면 그 구역 입력칸으로 바로 이동
  useEffect(() => {
    if (selectedId) formTop.current?.scrollIntoView({ block: "start" });
  }, [selectedId]);

  const business = config.business;
  const setBusiness = (key: "name" | "tagline" | "address" | "phone" | "hours", v: string) =>
    update((d) => {
      if ((key === "address" || key === "phone" || key === "hours") && !v.trim()) delete d.business[key];
      else d.business[key] = v;
    }, `business-${key}`);

  const setContent = (key: string, v: unknown, mergeKey?: string) =>
    update((d) => void (d.pages[0].sections[index].content[key] = v), mergeKey);

  return (
    <div className="space-y-10">
      <section aria-labelledby="business-title" className="space-y-4">
        <h2 id="business-title" className="text-lg font-bold text-ink">
          가게 정보
        </h2>
        <TextInput id="b-name" label="가게 이름" maxLength={50} value={business.name} onChange={(e) => setBusiness("name", e.target.value)} />
        <TextInput id="b-tagline" label="한 줄 소개" maxLength={60} value={business.tagline} onChange={(e) => setBusiness("tagline", e.target.value)} />
        <TextInput id="b-address" label="주소" maxLength={100} value={business.address ?? ""} onChange={(e) => setBusiness("address", e.target.value)} />
        <TextInput id="b-phone" label="전화번호" type="tel" maxLength={20} value={business.phone ?? ""} onChange={(e) => setBusiness("phone", e.target.value)} />
        <TextInput id="b-hours" label="영업시간 (맨 아래에 나와요)" maxLength={60} value={business.hours ?? ""} onChange={(e) => setBusiness("hours", e.target.value)} />
      </section>

      <section aria-labelledby="section-form-title" className="space-y-4">
        <h2 id="section-form-title" ref={formTop} className="scroll-mt-4 text-lg font-bold text-ink">
          구역 글 고치기
        </h2>
        <div>
          <label htmlFor="pick-section" className="mb-1 block text-sm font-semibold text-ink">
            고칠 구역
          </label>
          <select id="pick-section" className={editorInputClass} value={section?.id ?? ""} onChange={(e) => onSelect(e.target.value)}>
            <option value="" disabled>
              골라 주세요 (미리보기에서 눌러도 돼요)
            </option>
            {sections.map((s, i) => (
              <option key={s.id} value={s.id}>
                {i + 1}. {SECTION_NAMES[s.type as PresetSectionType]}
                {isHidden(s) ? " (꺼짐)" : ""}
              </option>
            ))}
          </select>
        </div>

        {section && isKnown(section.type) && (
          <div className="space-y-4 rounded-lg border-2 border-brand bg-surface p-4">
            {isHidden(section) && (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-md bg-brand-soft p-3">
                <p className="text-sm text-ink">이 구역은 꺼져 있어서 홈페이지에 보이지 않아요.</p>
                <button type="button" className={editorButton.primary} onClick={() => setContent("hidden", false)}>
                  켜기
                </button>
              </div>
            )}
            <TextInput
              id={`${section.id}-heading`}
              label={section.type === "hero" ? "큰 제목 (비워 두면 가게 이름)" : "제목"}
              maxLength={60}
              value={section.heading}
              onChange={(e) => update((d) => void (d.pages[0].sections[index].heading = e.target.value), `${section.id}-heading`)}
            />
            {SECTION_FORMS[section.type].texts.map((f) => {
              const id = `${section.id}-${f.key}`;
              const props = {
                id,
                label: f.label,
                hint: f.hint,
                maxLength: f.maxLength,
                value: str(section.content[f.key]),
              };
              return f.multiline ? (
                <TextArea key={f.key} {...props} onChange={(e) => setContent(f.key, e.target.value, id)} />
              ) : (
                <TextInput key={f.key} {...props} onChange={(e) => setContent(f.key, e.target.value, id)} />
              );
            })}
            {listDef && (
              <ListEditor
                idPrefix={section.id}
                def={listDef}
                items={Array.isArray(section.content[listDef.key]) ? (section.content[listDef.key] as Record<string, unknown>[]) : []}
                onChange={(next, mergeKey) => setContent(listDef.key, next, mergeKey)}
              />
            )}
            {section.type === "gallery" && (
              <p className="text-sm break-keep text-muted">사진은 제작 요청 후 담당자에게 보내 주시면 사진 자리에 넣어 드려요.</p>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
