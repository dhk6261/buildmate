"use client";

import { Download, RotateCcw, Send } from "lucide-react";
import { useEffect, useState } from "react";
import { toPreviewModel } from "@/components/preview/preview-model";
import { SitePreview } from "@/components/preview/SitePreview";
import { downloadText } from "@/components/result/common";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { inputClass } from "@/components/ui/fields";
import { buildRequest, clearDraft, loadDraft, normalize, saveDraft, withNav, type EditorModel } from "@/lib/editor/model-ops";
import { EDITOR_TEMPLATES } from "@/lib/samples/editor-templates";
import { loadResult } from "@/lib/ui/session";
import { InfoPanel } from "./InfoPanel";
import { SectionsPanel } from "./SectionsPanel";
import { ThemePanel } from "./ThemePanel";

const PANELS = [
  { id: "info", label: "기본 정보" },
  { id: "theme", label: "색상" },
  { id: "sections", label: "섹션 구성" },
] as const;
type PanelId = (typeof PANELS)[number]["id"];

/** 처음 열 때: 설계 결과에서 넘어왔으면 그 결과, 아니면 이어서 하던 초안, 둘 다 없으면 업종 고르기 */
function initialModel(): EditorModel | null {
  if (new URLSearchParams(window.location.search).get("from") === "result") {
    const result = loadResult();
    if (result) return normalize(toPreviewModel({ config: result.design.siteConfig }));
  }
  return loadDraft();
}

export function EditorView() {
  const [model, setModel] = useState<EditorModel | null | undefined>(undefined);
  const [panel, setPanel] = useState<PanelId>("info");
  const [memo, setMemo] = useState("");
  const [sent, setSent] = useState(false);

  useEffect(() => {
    setModel(initialModel());
  }, []);

  useEffect(() => {
    if (model) saveDraft(model);
  }, [model]);

  const change = (next: EditorModel) => {
    setModel(next);
    setSent(false);
  };

  if (model === undefined) return <p className="text-muted">편집기를 여는 중입니다.</p>;

  if (model === null) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-ink">어떤 업종의 홈페이지인가요?</h1>
          <p className="mt-2 break-keep text-muted">
            업종에 맞는 기본 틀에서 시작합니다. 이름·색상·섹션은 모두 직접 바꿀 수 있습니다.
          </p>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {EDITOR_TEMPLATES.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => change(normalize(t.model))}
              className="rounded-card border border-line bg-surface p-4 text-left shadow-card transition-colors hover:border-brand"
            >
              <p className="text-lg font-bold text-ink">{t.label}</p>
              <p className="mt-1 text-sm text-muted">{t.description}</p>
              <div className="pointer-events-none mt-4" aria-hidden="true">
                <SitePreview model={withNav(normalize(t.model))} showNote={false} bodyClassName="max-h-[220px]" />
              </div>
            </button>
          ))}
        </div>
      </div>
    );
  }

  const request = () => {
    const name = model.name.trim() || "홈페이지";
    downloadText(`${name}_제작요청서.json`, `${JSON.stringify(buildRequest(model, memo), null, 2)}\n`);
    setSent(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-2xl font-bold text-ink">홈페이지 직접 꾸미기</h1>
          <p className="mt-1 break-keep text-sm text-muted">바꾸는 즉시 오른쪽 미리보기에 반영되고, 이 브라우저에 자동 저장됩니다.</p>
        </div>
        <Button
          variant="secondary"
          onClick={() => {
            clearDraft();
            setModel(null);
          }}
        >
          <RotateCcw size={16} aria-hidden="true" /> 업종 다시 고르기
        </Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="min-w-0 space-y-4 lg:col-span-7">
          <div role="tablist" aria-label="편집 항목" className="flex gap-1 border-b border-line">
            {PANELS.map((p) => (
              <button
                key={p.id}
                type="button"
                role="tab"
                aria-selected={panel === p.id}
                onClick={() => setPanel(p.id)}
                className={`border-b-2 px-3 py-2 text-sm font-semibold ${
                  panel === p.id ? "border-brand text-brand" : "border-transparent text-muted hover:text-ink"
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
          <Card className="p-4 sm:p-6">
            {panel === "info" && <InfoPanel model={model} onChange={change} />}
            {panel === "theme" && <ThemePanel model={model} onChange={change} />}
            {panel === "sections" && <SectionsPanel model={model} onChange={change} />}
          </Card>

          <Card className="space-y-3 p-4 sm:p-6">
            <h2 className="text-base font-bold text-ink">제작·배포 요청</h2>
            <p className="break-keep text-sm text-muted">
              꾸민 디자인을 빌드메이트 팀에 넘기면, 팀이 사진·세부 기능을 다듬어 실제 홈페이지로 만들고 배포까지 맡습니다.
              배포 뒤 글·가격·공지는 관리 페이지에서 직접 고칠 수 있습니다.
            </p>
            <label className="block text-sm">
              <span className="mb-1 block font-semibold text-ink">팀에 남길 말 (선택)</span>
              <textarea
                rows={2}
                className={`${inputClass} h-auto`}
                value={memo}
                placeholder="예: 객실 사진은 카톡으로 보내겠습니다"
                onChange={(e) => setMemo(e.target.value)}
              />
            </label>
            <div className="flex flex-wrap items-center gap-2">
              <Button onClick={request}>
                <Send size={16} aria-hidden="true" /> 제작 요청서 만들기
              </Button>
              {sent && (
                <span className="inline-flex items-center gap-1 text-sm text-success" role="status">
                  <Download size={14} aria-hidden="true" /> 요청서 파일을 받았습니다. 팀에 전달해 주세요.
                </span>
              )}
            </div>
          </Card>
        </div>

        <aside className="min-w-0 lg:col-span-5" aria-label="사이트 미리보기">
          <div className="lg:sticky lg:top-[88px]">
            <SitePreview model={withNav(model)} showNote={false} bodyClassName="max-h-[calc(100svh-160px)]" />
          </div>
        </aside>
      </div>
    </div>
  );
}
