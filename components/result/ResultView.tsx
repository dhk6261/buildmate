"use client";

import { Paintbrush } from "lucide-react";
import { useEffect, useState, type KeyboardEvent, type ReactNode } from "react";
import { loadResult, type ResultData, type StoredResult } from "@/lib/ui/session";
import { SitePreview } from "@/components/preview/SitePreview";
import { ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ConfigTab } from "./ConfigTab";
import { DataModelTab } from "./DataModelTab";
import { MetaTab } from "./MetaTab";
import { PhasesTab } from "./PhasesTab";
import { ResultHeader } from "./ResultHeader";
import { SaveButton } from "./SaveButton";
import { StructureTab } from "./StructureTab";
import { SummaryTab } from "./SummaryTab";

const TABS = [
  { id: "summary", label: "요약" },
  { id: "structure", label: "정보구조" },
  { id: "data", label: "데이터 모델" },
  { id: "phases", label: "구축 지시문" },
  { id: "config", label: "site.config.json" },
  { id: "meta", label: "생성 정보" },
] as const;
type TabId = (typeof TABS)[number]["id"];

const NEXT_KEYS = ["ArrowRight", "ArrowDown"];
const PREV_KEYS = ["ArrowLeft", "ArrowUp"];

/** /result: 현재 탭(sessionStorage)의 결과를 보여주고 저장 버튼을 단다. */
export function ResultView() {
  const [result, setResult] = useState<StoredResult | null | undefined>(undefined);

  useEffect(() => {
    setResult(loadResult());
  }, []);

  if (result === undefined) {
    return <p className="text-muted">결과를 불러오는 중입니다.</p>;
  }
  if (result === null) {
    return (
      <Card className="p-6">
        <p className="mb-4 text-ink">표시할 설계 결과가 없습니다. 이 창을 닫으면 결과가 사라집니다.</p>
        <ButtonLink href="/new">새 설계 만들기</ButtonLink>
      </Card>
    );
  }

  return (
    <ResultTabs
      result={result}
      actions={
        <>
          <ButtonLink href="/edit?from=result">
            <Paintbrush size={16} aria-hidden="true" /> 이 설계로 직접 꾸미기
          </ButtonLink>
          <SaveButton result={result} />
        </>
      }
    />
  );
}

/** 결과 대시보드. /result와 /projects/[id]가 함께 쓴다. */
export function ResultTabs({ result, actions }: { result: ResultData; actions?: ReactNode }) {
  const { design } = result;
  const [tab, setTab] = useState<TabId>("summary");
  const homePageId = (design.siteConfig.pages.find((p) => p.path === "/") ?? design.siteConfig.pages[0]).id;
  const [pageId, setPageId] = useState(homePageId);

  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    const step = NEXT_KEYS.includes(e.key) ? 1 : PREV_KEYS.includes(e.key) ? TABS.length - 1 : 0;
    if (!step) return;
    e.preventDefault();
    const index = TABS.findIndex((t) => t.id === tab);
    const next = TABS[(index + step) % TABS.length];
    setTab(next.id);
    document.getElementById(`tab-${next.id}`)?.focus();
  };

  const preview = (bodyClassName: string) => (
    <SitePreview config={design.siteConfig} pageId={pageId} bodyClassName={bodyClassName} />
  );

  return (
    <div className="min-w-0 space-y-6">
      <ResultHeader result={result} actions={actions} />

      <div className="grid gap-4 lg:grid-cols-12 lg:gap-6">
        <nav className="min-w-0 lg:col-span-2" aria-label="설계 결과 메뉴">
          <div className="-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0 lg:sticky lg:top-[88px] lg:overflow-visible">
            <div
              role="tablist"
              aria-label="설계 결과"
              className="flex w-max gap-1 border-b border-line lg:w-full lg:flex-col lg:border-b-0"
            >
              {TABS.map((t) => {
                const selected = tab === t.id;
                return (
                  <button
                    key={t.id}
                    id={`tab-${t.id}`}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    aria-controls={`panel-${t.id}`}
                    tabIndex={selected ? 0 : -1}
                    onKeyDown={onKeyDown}
                    onClick={() => setTab(t.id)}
                    className={`whitespace-nowrap px-3 py-2 text-left text-sm font-semibold transition-colors lg:rounded-lg ${
                      selected
                        ? "border-b-2 border-brand text-brand lg:border-b-0 lg:bg-brand-soft"
                        : "border-b-2 border-transparent text-muted hover:text-ink lg:border-b-0 lg:hover:bg-surface"
                    }`}
                  >
                    {t.label}
                  </button>
                );
              })}
            </div>
          </div>
        </nav>

        <div role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`} className="min-w-0 lg:col-span-6">
          {tab === "summary" && (
            <SummaryTab
              result={result}
              previewSlot={
                <section className="lg:hidden" aria-label="사이트 미리보기">
                  <h3 className="mb-2 text-base font-bold text-ink">사이트 미리보기</h3>
                  {preview("max-h-[560px]")}
                </section>
              }
            />
          )}
          {tab === "structure" && <StructureTab design={design} selectedPageId={pageId} onSelectPage={setPageId} />}
          {tab === "data" && <DataModelTab design={design} />}
          {tab === "phases" && <PhasesTab design={design} />}
          {tab === "config" && <ConfigTab design={design} />}
          {tab === "meta" && <MetaTab result={result} />}
        </div>

        <aside className="hidden min-w-0 lg:col-span-4 lg:block" aria-label="사이트 미리보기">
          <div className="sticky top-[88px]">{preview("max-h-[calc(100svh-180px)]")}</div>
        </aside>
      </div>
    </div>
  );
}
