"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { stashForLogin, type StoredResult } from "@/lib/ui/session";

type Status =
  | { kind: "idle" }
  | { kind: "saving" }
  | { kind: "saved"; id: string }
  | { kind: "error"; message: string };

/** 결과를 저장한다. 저장 중에는 버튼을 막고, 서버도 같은 saveId를 한 번만 저장한다. */
export function SaveButton({ result }: { result: StoredResult }) {
  const router = useRouter();
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  // 상태 반영 전에 들어온 두 번째 클릭까지 막는다.
  const inFlight = useRef(false);

  const save = async () => {
    if (inFlight.current || status.kind === "saved") return;
    inFlight.current = true;
    setStatus({ kind: "saving" });
    try {
      const res = await fetch("/api/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: result.saveId,
          input: result.input,
          references: result.references,
          design: result.design,
          attempts: result.meta.attempts,
        }),
      });
      if (res.status === 401) {
        stashForLogin(result);
        router.push(`/login?next=${encodeURIComponent("/result")}`);
        return;
      }
      const data = (await res.json().catch(() => null)) as { id?: string; error?: string } | null;
      if (res.ok && data?.id) {
        setStatus({ kind: "saved", id: data.id });
        return;
      }
      setStatus({ kind: "error", message: data?.error ?? "저장하지 못했습니다. 잠시 후 다시 시도해 주세요." });
    } catch {
      setStatus({ kind: "error", message: "서버에 연결하지 못했습니다. 인터넷 연결을 확인해 주세요." });
    } finally {
      inFlight.current = false;
    }
  };

  if (status.kind === "saved") {
    return (
      <p className="text-sm text-green-800" role="status">
        저장했습니다.{" "}
        <Link href={`/projects/${status.id}`} className="font-semibold underline">
          저장한 설계 보기
        </Link>
      </p>
    );
  }

  return (
    <div className="flex flex-col items-end gap-1">
      <button
        type="button"
        onClick={save}
        disabled={status.kind === "saving"}
        aria-busy={status.kind === "saving"}
        className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {status.kind === "saving" ? "저장 중…" : "저장"}
      </button>
      {status.kind === "error" && (
        <p role="alert" className="text-right text-sm text-red-600">
          {status.message}
        </p>
      )}
    </div>
  );
}
