"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { CheckCircle2, Download } from "lucide-react";
import type { SiteConfig } from "@/lib/design-schema";
import { clearEditor, downloadConfig, initialSaved, loadEditor, newRequestId, saveEditor, type EditorSaved } from "@/lib/editor/storage";
import { StartWizard } from "./start/StartWizard";
import { editorButton } from "./ui";
import { Workspace } from "./workspace/Workspace";

const SAVE_DELAY_MS = 400;

/**
 * /editor 전체 흐름: 시작 3단계 → 편집 → 제작 요청 완료.
 * 진행 상황은 이 기기(localStorage)에 자동 저장되어, 새로고침하거나 로그인하고 돌아와도 이어서 할 수 있다.
 */
export function EditorApp() {
  const [saved, setSaved] = useState<EditorSaved | null>(null);
  const [done, setDone] = useState<SiteConfig | null>(null);
  const [saveNote, setSaveNote] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const latest = useRef<EditorSaved | null>(null);

  // 저장 값은 브라우저에만 있으므로 화면이 뜬 뒤에 읽는다
  useEffect(() => {
    const loaded = loadEditor() ?? initialSaved();
    latest.current = loaded;
    setSaved(loaded);
  }, []);

  const persist = useCallback((next: EditorSaved) => {
    latest.current = next;
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      setSaveNote(saveEditor(next) ? "이 기기에 자동 저장됨" : "이 기기에 저장하지 못했어요. 파일로 저장해 두세요.");
    }, SAVE_DELAY_MS);
  }, []);

  const change = useCallback(
    (patch: Partial<EditorSaved>) => {
      const base = latest.current;
      if (!base) return;
      const next = { ...base, ...patch };
      setSaved(next);
      persist(next);
    },
    [persist],
  );

  // 편집 중 변경은 화면을 다시 그리지 않고 저장만 한다 (Workspace가 자기 상태를 가진다)
  const onConfigChange = useCallback(
    (config: SiteConfig) => {
      if (latest.current) persist({ ...latest.current, config });
    },
    [persist],
  );

  if (!saved) {
    return <p className="p-8 text-center text-muted" role="status">불러오는 중…</p>;
  }

  if (done) {
    return (
      <main className="mx-auto flex w-full max-w-xl flex-col items-center px-4 py-16 text-center">
        <CheckCircle2 aria-hidden="true" className="size-14 text-success" />
        <h1 className="mt-4 text-2xl font-bold text-ink">제작 요청을 보냈어요</h1>
        <p className="mt-3 break-keep text-lg text-ink">담당자가 확인 후 연락드립니다.</p>
        <p className="mt-2 break-keep text-muted">꾸민 내용은 그대로 남아 있어요. 연락을 기다리는 동안 더 고쳐도 괜찮아요.</p>
        <div className="mt-8 flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
          <button type="button" className={editorButton.primary} onClick={() => setDone(null)}>
            계속 고치기
          </button>
          <button type="button" className={editorButton.secondary} onClick={() => downloadConfig(done)}>
            <Download aria-hidden="true" className="size-5" /> 파일로 저장
          </button>
        </div>
      </main>
    );
  }

  if (saved.phase === "start" || !saved.config) {
    return (
      <StartWizard
        step={saved.startStep}
        draft={saved.draft}
        onDraft={(draft) => change({ draft })}
        onStep={(startStep) => change({ startStep })}
        onDone={(config, presetId) => change({ phase: "edit", config, presetId })}
      />
    );
  }

  return (
    <Workspace
      initial={saved.config}
      requestId={saved.requestId}
      saveNote={saveNote}
      onChange={onConfigChange}
      onRequested={(config) => {
        // 다음 요청은 새 요청으로 저장되도록 id를 바꾼다
        change({ config, requestId: newRequestId() });
        setDone(config);
      }}
      onRestart={() => {
        clearEditor();
        const fresh = initialSaved();
        latest.current = fresh;
        setSaved(fresh);
      }}
    />
  );
}
