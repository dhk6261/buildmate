"use client";

import { useState, type ReactNode } from "react";

const CLIPBOARD_TIMEOUT_MS = 1_500;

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

export function CopyButton({ text, label = "복사" }: { text: string; label?: string }) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");
  return (
    <button
      type="button"
      className="shrink-0 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-semibold text-slate-700 hover:bg-slate-100"
      onClick={async () => {
        setState((await writeClipboard(text)) ? "copied" : "failed");
        setTimeout(() => setState("idle"), 2000);
      }}
    >
      <span aria-live="polite">{state === "copied" ? "복사됨" : state === "failed" ? "복사 실패" : label}</span>
    </button>
  );
}

/** 표가 넓을 때 표 영역 안에서만 가로 스크롤되게 감싼다. */
export function TableScroll({ children }: { children: ReactNode }) {
  return (
    <div className="w-full overflow-x-auto rounded-lg border border-slate-200" tabIndex={0}>
      {children}
    </div>
  );
}

export const thClass = "whitespace-nowrap bg-slate-50 px-3 py-2 text-left text-sm font-semibold text-slate-700";
export const tdClass = "border-t border-slate-200 px-3 py-2 align-top text-sm text-slate-800";

export function Card({ title, children, actions }: { title?: ReactNode; children: ReactNode; actions?: ReactNode }) {
  return (
    <section className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4 sm:p-6">
      {(title || actions) && (
        <div className="mb-4 flex flex-wrap items-start justify-between gap-2">
          {title && <h3 className="min-w-0 break-words text-lg font-bold text-slate-900">{title}</h3>}
          {actions}
        </div>
      )}
      {children}
    </section>
  );
}

export function Badge({ children, tone = "slate" }: { children: ReactNode; tone?: "slate" | "blue" | "green" | "amber" }) {
  const tones = {
    slate: "bg-slate-100 text-slate-700",
    blue: "bg-blue-100 text-blue-800",
    green: "bg-green-100 text-green-800",
    amber: "bg-amber-100 text-amber-900",
  };
  return <span className={`inline-block rounded-full px-2 py-0.5 text-xs font-semibold ${tones[tone]}`}>{children}</span>;
}
