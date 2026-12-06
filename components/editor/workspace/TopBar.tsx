"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Download, Send, Undo2 } from "lucide-react";
import type { SiteConfig } from "@/lib/design-schema";
import { configToProjectBody } from "@/lib/editor/request";
import { downloadConfig } from "@/lib/editor/storage";
import { editorButton } from "../ui";

type Props = {
  config: SiteConfig;
  requestId: string;
  canUndo: boolean;
  undoCount: number;
  onUndo: () => void;
  onRequested: () => void;
  saveNote: string;
};

/** 상단 버튼: 되돌리기, 파일로 저장, 빌드메이트에 제작 요청 */
export function TopBar({ config, requestId, canUndo, undoCount, onUndo, onRequested, saveNote }: Props) {
  const router = useRouter();
  const [sending, setSending] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  // 상태가 반영되기 전 두 번째 클릭까지 막는다
  const inFlight = useRef(false);

  const save = () => {
    try {
      downloadConfig(config);
      setMessage(null);
    } catch {
      setMessage("파일을 만들지 못했어요. 비어 있거나 너무 긴 칸이 있는지 확인해 주세요.");
    }
  };

  const request = async () => {
    if (inFlight.current) return;
    if (!config.business.name.trim()) {
      setMessage("가게 이름을 먼저 적어 주세요. (내용 → 가게 정보)");
      return;
    }
    inFlight.current = true;
    setSending(true);
    setMessage(null);
    try {
      const res = await fetch("/api/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(configToProjectBody(config, requestId)),
      });
      if (res.status === 401) {
        // 편집 내용은 이 기기에 자동 저장되어 있어 로그인 후 그대로 돌아온다
        router.push(`/login?next=${encodeURIComponent("/editor")}`);
        return;
      }
      if (res.ok) {
        onRequested();
        return;
      }
      setMessage(
        res.status === 503
          ? "지금은 제작 요청을 받을 수 없어요. 파일로 저장해서 보내 주세요."
          : "요청을 보내지 못했어요. 잠시 후 다시 눌러 주세요.",
      );
    } catch {
      setMessage("인터넷 연결을 확인한 뒤 다시 눌러 주세요.");
    } finally {
      inFlight.current = false;
      setSending(false);
    }
  };

  return (
    <div className="border-b border-line bg-surface">
      <div className="flex flex-wrap items-center gap-2 px-3 py-2 sm:px-4">
        <button
          type="button"
          className={editorButton.secondary}
          onClick={onUndo}
          disabled={!canUndo}
          aria-label={`되돌리기 (${undoCount}번 가능)`}
          title="되돌리기"
        >
          <Undo2 aria-hidden="true" className="size-5" />
          <span className="hidden sm:inline">되돌리기</span>
        </button>
        <p className="mr-auto hidden text-sm text-muted md:block" aria-live="polite">
          {saveNote}
        </p>
        <button type="button" className={editorButton.secondary} onClick={save}>
          <Download aria-hidden="true" className="size-5" />
          <span className="sm:hidden">파일 저장</span>
          <span className="hidden sm:inline">파일로 저장</span>
        </button>
        <button type="button" className={editorButton.primary} onClick={request} disabled={sending} aria-busy={sending}>
          <Send aria-hidden="true" className="size-5" />
          {sending ? (
            "보내는 중…"
          ) : (
            <>
              <span className="sm:hidden">제작 요청</span>
              <span className="hidden sm:inline">빌드메이트에 제작 요청</span>
            </>
          )}
        </button>
      </div>
      {message && (
        <p role="alert" className="border-t border-line bg-canvas px-4 py-2 text-sm text-danger">
          {message}
        </p>
      )}
    </div>
  );
}
