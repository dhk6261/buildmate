"use client";

import type { ResultData } from "@/lib/ui/session";
import { Card } from "./common";

const seconds = (ms: number) => `${(ms / 1000).toFixed(1)}초`;
const tokens = (n: number) => `${n.toLocaleString("ko-KR")} 토큰`;

const NOT_RECORDED = "저장된 설계에는 기록되지 않음";

export function MetaTab({ result }: { result: ResultData }) {
  const { meta, createdAt } = result;
  const isDemo = meta.attempts === 0;
  const rows: [string, string][] = [
    ["생성 방식", isDemo ? "데모 모드 (AI를 호출하지 않고 샘플 설계를 보여줍니다)" : "AI 생성"],
    ["시도 횟수", isDemo ? "0회" : `${meta.attempts}회${meta.attempts > 1 ? " (검증 오류로 1회 재생성)" : ""}`],
    ["입력 토큰", meta.usage ? tokens(meta.usage.inputTokens) : NOT_RECORDED],
    ["출력 토큰", meta.usage ? tokens(meta.usage.outputTokens) : NOT_RECORDED],
    ["서버 생성 시간", meta.elapsedMs !== undefined ? seconds(meta.elapsedMs) : NOT_RECORDED],
    [
      "전체 소요 시간",
      meta.clientElapsedMs !== undefined ? `${seconds(meta.clientElapsedMs)} (참고 사이트 읽기 포함)` : NOT_RECORDED,
    ],
    ["생성 시각", new Date(createdAt).toLocaleString("ko-KR")],
  ];
  return (
    <Card title="생성 정보">
      <dl className="divide-y divide-slate-200">
        {rows.map(([label, value]) => (
          <div key={label} className="grid gap-1 py-2 sm:grid-cols-[10rem_1fr]">
            <dt className="text-sm text-slate-500">{label}</dt>
            <dd className="break-words text-sm font-semibold text-slate-800">{value}</dd>
          </div>
        ))}
      </dl>
    </Card>
  );
}
