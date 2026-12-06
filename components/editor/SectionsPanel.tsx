"use client";

import { ArrowDown, ArrowUp, ChevronDown, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { BLOCK_LABELS, type BlockKind } from "@/components/preview/preview-model";
import {
  ADDABLE_BLOCKS,
  BODY_BLOCKS,
  ITEM_BLOCKS,
  addBlock,
  itemsToText,
  moveBlock,
  removeBlock,
  textToItems,
  updateBlock,
  type EditorModel,
} from "@/lib/editor/model-ops";
import { inputClass } from "@/components/ui/fields";

type Props = { model: EditorModel; onChange: (next: EditorModel) => void };

const ITEM_HINT: Partial<Record<BlockKind, string>> = {
  notice: "한 줄에 공지 하나씩 적습니다.",
  faq: "한 줄에 하나씩 「질문 | 답변」 형식으로 적습니다.",
  sns: "한 줄에 하나씩 「이름 | 주소」 형식으로 적습니다.",
};

const iconButton = "rounded-md p-1 text-muted hover:bg-canvas hover:text-ink disabled:opacity-30 disabled:hover:bg-transparent";

/** 섹션 순서 바꾸기·삭제·추가와 섹션별 문구 편집 */
export function SectionsPanel({ model, onChange }: Props) {
  const [open, setOpen] = useState<string | null>(model.blocks[0]?.key ?? null);
  const [adding, setAdding] = useState<BlockKind>("about");

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted">화살표로 순서를 바꾸고, 섹션을 눌러 제목과 내용을 고칩니다.</p>
      <ol className="space-y-2">
        {model.blocks.map((b, i) => {
          const c = b.content;
          const expanded = open === b.key;
          return (
            <li key={b.key} className="rounded-lg border border-line bg-surface">
              <div className="flex items-center gap-1 px-2 py-2">
                <button
                  type="button"
                  aria-expanded={expanded}
                  onClick={() => setOpen(expanded ? null : b.key)}
                  className="flex min-w-0 flex-1 items-center gap-2 text-left"
                >
                  <ChevronDown
                    size={16}
                    aria-hidden="true"
                    className={`shrink-0 text-muted transition-transform ${expanded ? "" : "-rotate-90"}`}
                  />
                  <span className="min-w-0 truncate text-sm font-semibold text-ink">{c?.heading || BLOCK_LABELS[b.kind]}</span>
                  <span className="shrink-0 rounded bg-canvas px-1.5 py-0.5 text-xs text-muted">{BLOCK_LABELS[b.kind]}</span>
                </button>
                <button type="button" aria-label="위로" className={iconButton} disabled={i === 0} onClick={() => onChange(moveBlock(model, i, -1))}>
                  <ArrowUp size={16} />
                </button>
                <button
                  type="button"
                  aria-label="아래로"
                  className={iconButton}
                  disabled={i === model.blocks.length - 1}
                  onClick={() => onChange(moveBlock(model, i, 1))}
                >
                  <ArrowDown size={16} />
                </button>
                <button type="button" aria-label="섹션 삭제" className={`${iconButton} hover:text-danger`} onClick={() => onChange(removeBlock(model, i))}>
                  <Trash2 size={16} />
                </button>
              </div>

              {expanded && c && (
                <div className="space-y-2 border-t border-line px-3 py-3">
                  <label className="block text-sm">
                    <span className="mb-1 block font-semibold text-ink">섹션 제목</span>
                    <input className={inputClass} value={c.heading} onChange={(e) => onChange(updateBlock(model, i, { heading: e.target.value }))} />
                  </label>
                  {BODY_BLOCKS.includes(b.kind) && (
                    <label className="block text-sm">
                      <span className="mb-1 block font-semibold text-ink">내용</span>
                      <textarea
                        rows={3}
                        className={`${inputClass} h-auto`}
                        value={c.body}
                        onChange={(e) => onChange(updateBlock(model, i, { body: e.target.value }))}
                      />
                    </label>
                  )}
                  {b.kind === "cta" && (
                    <label className="block text-sm">
                      <span className="mb-1 block font-semibold text-ink">버튼 문구</span>
                      <input className={inputClass} value={c.ctaLabel} onChange={(e) => onChange(updateBlock(model, i, { ctaLabel: e.target.value }))} />
                    </label>
                  )}
                  {ITEM_BLOCKS.includes(b.kind) && (
                    <ItemsField
                      hint={ITEM_HINT[b.kind] ?? ""}
                      initial={itemsToText(c.items)}
                      onCommit={(text) => onChange(updateBlock(model, i, { items: textToItems(text) }))}
                    />
                  )}
                  {b.kind === "menu" && <p className="text-sm text-muted">표 내용은 「기본 정보」의 가격·품목표에서 고칩니다.</p>}
                  {b.kind === "map" && <p className="text-sm text-muted">지도 위치는 「기본 정보」의 주소를 씁니다.</p>}
                  {(b.kind === "gallery" || b.kind === "reviews") && (
                    <p className="text-sm text-muted">사진·후기는 제작 단계에서 팀이 받아 넣습니다.</p>
                  )}
                  {(b.kind === "inquiry" || b.kind === "reservation") && (
                    <p className="text-sm text-muted">신청이 들어오면 관리 페이지와 문자로 알려 드리는 양식입니다.</p>
                  )}
                </div>
              )}
            </li>
          );
        })}
      </ol>

      <div className="flex gap-2">
        <select
          aria-label="추가할 섹션"
          className={inputClass}
          value={adding}
          onChange={(e) => setAdding(e.target.value as BlockKind)}
        >
          {ADDABLE_BLOCKS.map((k) => (
            <option key={k} value={k}>
              {BLOCK_LABELS[k]}
            </option>
          ))}
        </select>
        <button
          type="button"
          className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-line bg-surface px-3 text-sm font-semibold text-ink hover:bg-canvas"
          onClick={() => {
            const next = addBlock(model, adding);
            onChange(next);
            setOpen(next.blocks[next.blocks.length - 1].key);
          }}
        >
          <Plus size={14} aria-hidden="true" /> 섹션 추가
        </button>
      </div>
    </div>
  );
}

/** 여러 줄 항목 입력. 입력 중에는 줄을 그대로 두고, 칸을 벗어날 때 항목으로 바꾼다. */
function ItemsField({ hint, initial, onCommit }: { hint: string; initial: string; onCommit: (text: string) => void }) {
  const [text, setText] = useState(initial);
  return (
    <label className="block text-sm">
      <span className="mb-1 block font-semibold text-ink">항목</span>
      <span className="mb-1 block text-muted">{hint}</span>
      <textarea
        rows={4}
        className={`${inputClass} h-auto`}
        value={text}
        onChange={(e) => {
          setText(e.target.value);
          onCommit(e.target.value);
        }}
      />
    </label>
  );
}
