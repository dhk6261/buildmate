"use client";

import { Eye, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { SitePreview } from "@/components/preview/SitePreview";
import type { PreviewInput } from "@/components/preview/preview-model";
import { Button } from "@/components/ui/Button";

/** lg 미만: "미리보기 열기" 버튼 + 하단 시트 */
export function PreviewSheet({ input }: { input: PreviewInput }) {
  const [open, setOpen] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);
  const openerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    const opener = openerRef.current;
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
      opener?.focus();
    };
  }, [open]);

  return (
    <div className="lg:hidden">
      <Button ref={openerRef} variant="secondary" className="w-full" onClick={() => setOpen(true)} aria-haspopup="dialog">
        <Eye size={16} aria-hidden="true" /> 미리보기 열기
      </Button>

      {open && (
        <div className="fixed inset-0 z-50 flex flex-col justify-end">
          <button type="button" aria-label="미리보기 닫기" className="absolute inset-0 bg-ink/40" onClick={() => setOpen(false)} />
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="preview-sheet-title"
            className="relative max-h-[85svh] overflow-y-auto rounded-t-card bg-canvas px-4 pb-6 pt-2 shadow-card"
          >
            <span aria-hidden="true" className="mx-auto mb-2 block h-1 w-10 rounded-full bg-line" />
            <div className="mb-4 flex items-center justify-between">
              <h2 id="preview-sheet-title" className="text-base font-bold text-ink">
                사이트 미리보기
              </h2>
              <button
                ref={closeRef}
                type="button"
                onClick={() => setOpen(false)}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-muted hover:bg-surface hover:text-ink"
              >
                <X size={18} aria-hidden="true" />
                <span className="sr-only">닫기</span>
              </button>
            </div>
            <SitePreview input={input} />
          </div>
        </div>
      )}
    </div>
  );
}
