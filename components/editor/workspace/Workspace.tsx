"use client";

import { useEffect, useState } from "react";
import { Eye, Paintbrush, PenLine, RotateCcw, SlidersHorizontal, Type } from "lucide-react";
import type { SiteConfig } from "@/lib/design-schema";
import type { UpdateResult } from "@/lib/editor/use-site-history";
import { useSiteHistory } from "@/lib/editor/use-site-history";
import { editorButton } from "../ui";
import { ColorPanel } from "./ColorPanel";
import { ContentPanel } from "./ContentPanel";
import { FontPanel } from "./FontPanel";
import { PreviewPane, type Device } from "./PreviewPane";
import { SectionPanel } from "./SectionPanel";
import { TopBar } from "./TopBar";

type Tab = "color" | "font" | "sections" | "content";
const TABS: { id: Tab; label: string; icon: typeof Paintbrush }[] = [
  { id: "color", label: "색상", icon: Paintbrush },
  { id: "font", label: "글꼴", icon: Type },
  { id: "sections", label: "구역", icon: SlidersHorizontal },
  { id: "content", label: "내용", icon: PenLine },
];

type Props = {
  initial: SiteConfig;
  requestId: string;
  saveNote: string;
  onChange: (config: SiteConfig) => void;
  onRequested: (config: SiteConfig) => void;
  onRestart: () => void;
};

/** 편집 화면. PC: 왼쪽 편집 + 오른쪽 미리보기 / 휴대폰: 아래 버튼으로 편집·미리보기 전환 */
export function Workspace({ initial, requestId, saveNote, onChange, onRequested, onRestart }: Props) {
  const history = useSiteHistory(initial);
  const { config } = history;
  const [tab, setTab] = useState<Tab>("color");
  const [mobileView, setMobileView] = useState<"edit" | "preview">("edit");
  const [device, setDevice] = useState<Device>("phone");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const [confirmRestart, setConfirmRestart] = useState(false);

  useEffect(() => onChange(config), [config, onChange]);

  const update = (recipe: (d: SiteConfig) => void, mergeKey?: string): UpdateResult => {
    const result = history.update(recipe, mergeKey);
    setProblem(result.ok ? null : result.message);
    return result;
  };

  const editSection = (id: string) => {
    setSelectedId(id);
    setTab("content");
    setMobileView("edit");
  };

  const panelProps = { config, update };

  return (
    <main className="flex h-[calc(100dvh-4rem)] min-h-0 flex-col">
      <h1 className="sr-only">{config.business.name} 홈페이지 꾸미기</h1>
      <TopBar
        config={config}
        requestId={requestId}
        canUndo={history.canUndo}
        undoCount={history.undoCount}
        onUndo={() => {
          history.undo();
          setProblem(null);
        }}
        onRequested={() => onRequested(config)}
        saveNote={saveNote}
      />

      <div className="grid min-h-0 flex-1 grid-rows-[minmax(0,1fr)] lg:grid-cols-[minmax(22rem,28rem)_1fr]">
        <section aria-label="편집" className={`min-h-0 flex-col border-r border-line bg-surface ${mobileView === "edit" ? "flex" : "hidden"} lg:flex`}>
          <div role="tablist" aria-label="편집 메뉴" className="grid grid-cols-4 gap-1 border-b border-line p-2">
            {TABS.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                id={`tab-${id}`}
                type="button"
                role="tab"
                aria-selected={tab === id}
                aria-controls="edit-panel"
                onClick={() => setTab(id)}
                className={`inline-flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-lg text-sm font-semibold focus-visible:outline-2 focus-visible:outline-brand sm:flex-row sm:gap-1.5 ${
                  tab === id ? "bg-brand-soft text-brand" : "text-muted hover:bg-canvas hover:text-ink"
                }`}
              >
                <Icon aria-hidden="true" className="size-5" /> {label}
              </button>
            ))}
          </div>
          <div id="edit-panel" role="tabpanel" aria-labelledby={`tab-${tab}`} className="min-h-0 flex-1 scroll-pb-24 overflow-y-auto p-4 pb-24 lg:scroll-pb-6 lg:pb-6">
            {problem && (
              <p role="alert" className="mb-4 rounded-lg border border-danger bg-surface p-3 text-sm text-danger">
                {problem}
              </p>
            )}
            {tab === "color" && <ColorPanel {...panelProps} />}
            {tab === "font" && <FontPanel {...panelProps} />}
            {tab === "sections" && <SectionPanel {...panelProps} onEditContent={editSection} />}
            {tab === "content" && <ContentPanel {...panelProps} selectedId={selectedId} onSelect={setSelectedId} />}

            <div className="mt-12 border-t border-line pt-6">
              {confirmRestart ? (
                <div className="space-y-3">
                  <p className="text-sm break-keep text-ink">지금까지 꾸민 내용이 모두 지워져요. 처음부터 다시 만들까요?</p>
                  <div className="flex flex-wrap gap-2">
                    <button type="button" className={editorButton.danger} onClick={onRestart}>
                      네, 처음부터 만들기
                    </button>
                    <button type="button" className={editorButton.secondary} onClick={() => setConfirmRestart(false)}>
                      아니요
                    </button>
                  </div>
                </div>
              ) : (
                <button type="button" className={editorButton.ghost} onClick={() => setConfirmRestart(true)}>
                  <RotateCcw aria-hidden="true" className="size-5" /> 처음부터 다시 만들기
                </button>
              )}
            </div>
          </div>
        </section>

        <section aria-label="미리보기" className={`h-full min-h-0 ${mobileView === "preview" ? "block" : "hidden"} pb-14 lg:block lg:pb-0`}>
          <PreviewPane config={config} device={device} onDevice={setDevice} selectedId={selectedId} onPick={editSection} />
        </section>
      </div>

      <nav aria-label="편집과 미리보기 전환" className="fixed inset-x-0 bottom-0 z-20 grid grid-cols-2 border-t border-line bg-surface lg:hidden">
        {(
          [
            { id: "edit", label: "고치기", icon: PenLine },
            { id: "preview", label: "미리보기", icon: Eye },
          ] as const
        ).map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            aria-pressed={mobileView === id}
            onClick={() => setMobileView(id)}
            className={`inline-flex min-h-14 items-center justify-center gap-2 text-base font-semibold focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand ${
              mobileView === id ? "bg-brand-soft text-brand" : "text-muted"
            }`}
          >
            <Icon aria-hidden="true" className="size-5" /> {label}
          </button>
        ))}
      </nav>
    </main>
  );
}
