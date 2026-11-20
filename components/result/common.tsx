"use client";

import { Check, Copy } from "lucide-react";
import { useState, type ReactNode } from "react";

const CLIPBOARD_TIMEOUT_MS = 1_500;
const COPIED_MS = 2_000;

async function writeClipboard(text: string): Promise<boolean> {
  try {
    // 브라우저 권한 창 등으로 응답이 없을 때 버튼이 멈춰 보이지 않도록 시간 제한을 둔다.
    await Promise.race([
      navigator.clipboard.writeText(text),
      new Promise((_, reject) => setTimeout(() => reject(new Error("timeout")), CLIPBOARD_TIMEOUT_MS)),
    ]);
    return true;
  } catch {
    // 클립보드 API를 쓸 수 없거나 응답이 없는 환경용 대체 방법
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand("copy");
    textarea.remove();
    return ok;
  }
}

/** 텍스트 파일 내려받기 */
export function downloadText(filename: string, text: string, type = "application/json;charset=utf-8") {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export const smallButtonClass =
  "inline-flex h-8 shrink-0 items-center gap-1 rounded-lg border border-line bg-surface px-3 text-sm font-semibold text-ink hover:bg-canvas";

/** 누르면 2초간 "복사됨"으로 바뀌는 복사 버튼 */
export function CopyButton({ text, label = "복사" }: { text: string; label?: string }) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");
  return (
    <button
      type="button"
      className={`${smallButtonClass} ${state === "copied" ? "border-success/40 text-success" : ""}`}
      onClick={async () => {
        setState((await writeClipboard(text)) ? "copied" : "failed");
        setTimeout(() => setState("idle"), COPIED_MS);
      }}
    >
      {state === "copied" ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
      <span aria-live="polite">{state === "copied" ? "복사됨" : state === "failed" ? "복사 실패" : label}</span>
    </button>
  );
}

/** 표가 넓을 때 표 영역 안에서만 가로 스크롤되게 감싼다. */
export function TableScroll({ children }: { children: ReactNode }) {
  return (
    <div className="w-full overflow-x-auto rounded-lg border border-line" tabIndex={0}>
      {children}
    </div>
  );
}

export const thClass = "whitespace-nowrap bg-canvas px-3 py-2 text-left text-sm font-semibold text-ink";
export const tdClass = "border-t border-line px-3 py-2 align-top text-sm text-ink";

/** 탭 안의 내용 카드: 제목 + 오른쪽 동작 버튼 */
export function Card({ title, children, actions }: { title?: ReactNode; children: ReactNode; actions?: ReactNode }) {
  return (
    <section className="min-w-0 rounded-card border border-line bg-surface p-4 shadow-card sm:p-6">
      {(title || actions) && (
        <div className="mb-4 flex flex-wrap items-start justify-between gap-2">
          {title && <h3 className="min-w-0 break-words text-base font-bold text-ink">{title}</h3>}
          {actions}
        </div>
      )}
      {children}
    </section>
  );
}
