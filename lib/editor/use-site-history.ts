"use client";

import { useCallback, useRef, useState } from "react";
import { SiteConfigSchema, type SiteConfig } from "@/lib/design-schema";

/**
 * 에디터 상태: SiteConfig 하나 + 되돌리기 기록(최근 20단계).
 * - 바뀔 때마다 SiteConfigSchema로 검사하고, 통과하지 못하면 바꾸지 않고 안내 문구를 돌려준다.
 * - 같은 입력칸에서 이어서 타자를 치면(1초 안) 한 단계로 묶는다.
 */

export const HISTORY_LIMIT = 20;
const MERGE_MS = 1000;

export type UpdateResult = { ok: true } | { ok: false; message: string };

export function useSiteHistory(initial: SiteConfig) {
  const [config, setConfig] = useState(initial);
  // 기록은 ref에 두고, 화면에는 개수만 상태로 알린다 (state 갱신 함수 안에서 다른 상태를 바꾸지 않기 위해)
  const past = useRef<SiteConfig[]>([]);
  const [undoCount, setUndoCount] = useState(0);
  const last = useRef<{ key: string; at: number } | null>(null);
  const current = useRef(initial);

  const update = useCallback((recipe: (draft: SiteConfig) => void, mergeKey?: string): UpdateResult => {
    const prev = current.current;
    const draft = structuredClone(prev);
    recipe(draft);
    const parsed = SiteConfigSchema.safeParse(draft);
    if (!parsed.success) {
      return { ok: false, message: "이 값은 넣을 수 없어요. 글자 수나 형식을 확인해 주세요." };
    }
    const now = Date.now();
    const merge = mergeKey !== undefined && last.current?.key === mergeKey && now - last.current.at < MERGE_MS;
    last.current = mergeKey !== undefined ? { key: mergeKey, at: now } : null;
    if (!merge) {
      past.current = [...past.current, prev].slice(-HISTORY_LIMIT);
      setUndoCount(past.current.length);
    }
    current.current = parsed.data;
    setConfig(parsed.data);
    return { ok: true };
  }, []);

  const undo = useCallback(() => {
    const prev = past.current[past.current.length - 1];
    if (!prev) return;
    past.current = past.current.slice(0, -1);
    current.current = prev;
    last.current = null;
    setConfig(prev);
    setUndoCount(past.current.length);
  }, []);

  /** 기록 없이 통째로 바꾼다 (처음 만들 때) */
  const reset = useCallback((next: SiteConfig) => {
    current.current = next;
    last.current = null;
    setConfig(next);
    past.current = [];
    setUndoCount(0);
  }, []);

  return { config, update, undo, canUndo: undoCount > 0, undoCount, reset };
}
