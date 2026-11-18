"use client";

import Link from "next/link";
import { useEffect, useState, type KeyboardEvent, type ReactNode } from "react";
import { loadResult, type ResultData, type StoredResult } from "@/lib/ui/session";
import { ConfigTab } from "./ConfigTab";
import { DataModelTab } from "./DataModelTab";
import { MetaTab } from "./MetaTab";
import { PhasesTab } from "./PhasesTab";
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

/** /result: 현재 탭(sessionStorage)의 결과를 보여주고 저장 버튼을 단다. */
export function ResultView() {
  const [result, setResult] = useState<StoredResult | null | undefined>(undefined);

  useEffect(() => {
    setResult(loadResult());
  }, []);

  if (result === undefined) {
    return <p className="text-slate-600">결과를 불러오는 중입니다.</p>;
  }
  if (result === null) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-6">
        <p className="mb-4 text-slate-700">표시할 설계 결과가 없습니다. 이 창을 닫으면 결과가 사라집니다.</p>
        <Link href="/new" className="inline-block rounded-lg bg-blue-600 px-4 py-2 font-semibold text-white hover:bg-blue-700">
          새 설계 만들기
        </Link>
      </div>
    );
  }

  return <ResultTabs result={result} actions={<SaveButton result={result} />} />;
}

/** 결과 탭 화면. /result와 /projects/[id]가 함께 쓴다. */
export function ResultTabs({ result, actions }: { result: ResultData; actions?: ReactNode }) {
  const [tab, setTab] = useState<TabId>("summary");

  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    const index = TABS.findIndex((t) => t.id === tab);
    const next = TABS[(index + (e.key === "ArrowRight" ? 1 : TABS.length - 1)) % TABS.length];
    setTab(next.id);
    document.getElementById(`tab-${next.id}`)?.focus();
  };

  const { design } = result;
  return (
    <div className="min-w-0">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div className="min-w-0">
          <h1 className="break-words text-2xl font-bold text-slate-900">{design.siteConfig.business.name} 설계 결과</h1>
          <p className="text-sm text-slate-600">
            페이지 {design.siteConfig.pages.length}개 · 테이블 {design.dataModel.length}개 · 페이즈 {design.phases.length}개
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Link href="/new" className="text-sm font-semibold text-blue-700 hover:underline">
            새로 만들기
          </Link>
          {actions}
        </div>
      </div>

      {result.meta.attempts === 0 && (
        <p className="mb-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-900">
          데모 모드입니다. 입력한 내용과 관계없이 강릉 카페 샘플 설계를 보여줍니다.
        </p>
      )}

      <div className="mb-4 overflow-x-auto border-b border-slate-200">
        <div role="tablist" aria-label="설계 결과" className="flex w-max gap-1">
          {TABS.map((t) => (
            <button
              key={t.id}
              id={`tab-${t.id}`}
              type="button"
              role="tab"
              aria-selected={tab === t.id}
              aria-controls={`panel-${t.id}`}
              tabIndex={tab === t.id ? 0 : -1}
              onKeyDown={onKeyDown}
              onClick={() => setTab(t.id)}
              className={`whitespace-nowrap border-b-2 px-3 py-2 text-sm font-semibold ${
                tab === t.id ? "border-blue-600 text-blue-700" : "border-transparent text-slate-600 hover:text-slate-900"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <div role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`} className="min-w-0">
        {tab === "summary" && <SummaryTab result={result} />}
        {tab === "structure" && <StructureTab design={design} />}
        {tab === "data" && <DataModelTab design={design} />}
        {tab === "phases" && <PhasesTab design={design} />}
        {tab === "config" && <ConfigTab design={design} />}
        {tab === "meta" && <MetaTab result={result} />}
      </div>
    </div>
  );
}
