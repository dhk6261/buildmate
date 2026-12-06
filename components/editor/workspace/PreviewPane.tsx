"use client";

import { EyeOff, Monitor, PenLine, Smartphone } from "lucide-react";
import type { SiteConfig } from "@/lib/design-schema";
import { hasVisibleContent } from "@/lib/editor/fields";
import { SECTION_NAMES } from "@/lib/editor/labels";
import type { PresetSectionType } from "@/lib/presets/types";
import { SiteRenderer } from "@/components/site/SiteRenderer";
import { Segmented } from "../ui";

export type Device = "phone" | "pc";

type Props = {
  config: SiteConfig;
  device: Device;
  onDevice: (d: Device) => void;
  selectedId: string | null;
  onPick: (sectionId: string) => void;
};

/**
 * 실시간 미리보기. 구역을 누르면 그 구역 글 고치기가 열린다.
 * 미리보기 안의 링크(전화·지도)는 누르면 이동하지 않고 구역 고르기로만 동작한다.
 */
export function PreviewPane({ config, device, onDevice, selectedId, onPick }: Props) {
  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-surface px-3 py-2">
        <p className="text-sm text-muted">구역을 누르면 글을 고칠 수 있어요</p>
        <Segmented<Device>
          label="미리보기 크기"
          value={device}
          onChange={onDevice}
          options={[
            { id: "phone", label: <><Smartphone aria-hidden="true" className="size-4" /> 휴대폰</> },
            { id: "pc", label: <><Monitor aria-hidden="true" className="size-4" /> PC</> },
          ]}
        />
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto bg-canvas p-3 sm:p-6">
        <div
          className={`mx-auto overflow-hidden border border-line bg-surface ${device === "phone" ? "max-w-[390px] rounded-[24px]" : "w-full max-w-[1280px] rounded-lg"}`}
        >
          <SiteRenderer
            config={config}
            pageId={config.pages[0].id}
            wrapSection={(section, rendered, hidden) => {
              const name = SECTION_NAMES[section.type as PresetSectionType] ?? "구역";
              const selected = section.id === selectedId;
              const empty = !hidden && !hasVisibleContent(section, config.business);
              return (
                <div
                  className={`group relative cursor-pointer ${selected ? "outline-4 -outline-offset-4 outline-brand" : "hover:outline-2 hover:-outline-offset-2 hover:outline-brand/60"}`}
                  onClickCapture={(e) => {
                    // 미리보기 안에서는 링크로 이동하지 않는다
                    if ((e.target as Element).closest("a")) e.preventDefault();
                  }}
                  onClick={() => onPick(section.id)}
                >
                  {hidden ? (
                    <div className="flex min-h-12 items-center gap-2 border-y border-dashed border-line bg-canvas px-4 py-2 font-sans text-sm text-muted">
                      <EyeOff aria-hidden="true" className="size-4" /> 꺼 둔 구역: {name}
                    </div>
                  ) : empty ? (
                    <div className="flex min-h-24 items-center justify-center border-y border-dashed border-line bg-canvas px-4 font-sans text-sm text-muted">
                      {name}에 넣을 내용이 아직 없어요. 눌러서 채워 주세요.
                    </div>
                  ) : (
                    rendered
                  )}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onPick(section.id);
                    }}
                    className={`absolute top-2 right-2 z-10 inline-flex min-h-11 items-center gap-1 rounded-lg bg-brand px-3 font-sans text-sm font-semibold text-white focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
                      selected ? "opacity-100" : "opacity-0 group-hover:opacity-100"
                    } ${hidden ? "hidden" : ""}`}
                  >
                    <PenLine aria-hidden="true" className="size-4" /> {name} 고치기
                  </button>
                </div>
              );
            }}
          />
        </div>
      </div>
    </div>
  );
}
