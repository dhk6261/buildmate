"use client";

import Link from "next/link";
import { useState } from "react";
import type { ProjectListItem } from "@/lib/projects/schema";

const formatDate = (iso: string) =>
  new Date(iso).toLocaleString("ko-KR", { dateStyle: "medium", timeStyle: "short" });

export function ProjectList({ initialItems }: { initialItems: ProjectListItem[] }) {
  const [items, setItems] = useState(initialItems);
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const remove = async (id: string) => {
    if (deletingId) return;
    setDeletingId(id);
    setError(null);
    try {
      const res = await fetch(`/api/projects/${id}`, { method: "DELETE" });
      if (res.ok || res.status === 404) {
        setItems((prev) => prev.filter((p) => p.id !== id));
        setConfirmId(null);
      } else {
        const data = (await res.json().catch(() => null)) as { error?: string } | null;
        setError(data?.error ?? "삭제하지 못했습니다.");
      }
    } catch {
      setError("서버에 연결하지 못했습니다.");
    } finally {
      setDeletingId(null);
    }
  };

  if (items.length === 0) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-6">
        <p className="mb-4 text-slate-700">저장한 설계가 없습니다.</p>
        <Link href="/new" className="inline-block rounded-lg bg-blue-600 px-4 py-2 font-semibold text-white hover:bg-blue-700">
          새 설계 만들기
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {error && (
        <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
          {error}
        </p>
      )}
      <ul className="divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white">
        {items.map((p) => (
          <li key={p.id} className="flex min-w-0 flex-wrap items-center justify-between gap-3 p-4">
            <Link href={`/projects/${p.id}`} className="min-w-0 flex-1 hover:underline">
              <span className="block break-words font-semibold text-slate-900">{p.business_name}</span>
              <span className="block text-sm text-slate-500">{formatDate(p.created_at)}</span>
            </Link>
            {confirmId === p.id ? (
              <div className="flex items-center gap-2">
                <span className="text-sm text-slate-700">삭제할까요?</span>
                <button
                  type="button"
                  disabled={deletingId === p.id}
                  onClick={() => remove(p.id)}
                  className="rounded-lg bg-red-600 px-3 py-1.5 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60"
                >
                  {deletingId === p.id ? "삭제 중…" : "삭제"}
                </button>
                <button
                  type="button"
                  disabled={deletingId === p.id}
                  onClick={() => setConfirmId(null)}
                  className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm text-slate-700 hover:bg-slate-100"
                >
                  취소
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmId(p.id)}
                className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm text-slate-700 hover:bg-slate-100"
              >
                삭제
              </button>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
