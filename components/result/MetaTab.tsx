"use client";

import { ArrowDownToLine, ArrowUpFromLine, Clock, RefreshCw } from "lucide-react";
import type { ResultData } from "@/lib/ui/session";
import { StatTile } from "@/components/ui/StatTile";
import { Card } from "./common";

const seconds = (ms: number) => `${(ms / 1000).toFixed(1)}초`;
const tokens = (n: number) => n.toLocaleString("ko-KR");

const NOT_RECORDED = "기록 없음";
const NOT_RECORDED_DETAIL = "저장된 설계에는 기록되지 않습니다";

export function MetaTab({ result }: { result: ResultData }) {
  const { meta, createdAt } = result;
  const isDemo = meta.attempts === 0;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-2 sm:gap-4">
        <StatTile
          label="시도 횟수"
          icon={<RefreshCw size={16} />}
          value={`${meta.attempts}회`}
          detail={isDemo ? "데모 모드: AI를 호출하지 않음" : meta.attempts > 1 ? "검증 오류로 다시 생성함" : "한 번에 생성"}
        />
        <StatTile
          label="소요 시간"
          icon={<Clock size={16} />}
          value={meta.clientElapsedMs !== undefined ? seconds(meta.clientElapsedMs) : NOT_RECORDED}
          detail={meta.elapsedMs !== undefined ? `서버 생성 ${seconds(meta.elapsedMs)} · 참고 사이트 읽기 포함` : NOT_RECORDED_DETAIL}
        />
        <StatTile
          label="입력 토큰"
          icon={<ArrowUpFromLine size={16} />}
          value={meta.usage ? tokens(meta.usage.inputTokens) : NOT_RECORDED}
          detail={meta.usage ? undefined : NOT_RECORDED_DETAIL}
        />
        <StatTile
          label="출력 토큰"
          icon={<ArrowDownToLine size={16} />}
          value={meta.usage ? tokens(meta.usage.outputTokens) : NOT_RECORDED}
          detail={meta.usage ? undefined : NOT_RECORDED_DETAIL}
        />
      </div>
      <Card>
        <dl className="grid gap-2 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-muted">생성 방식</dt>
            <dd className="font-semibold text-ink">{isDemo ? "데모 (샘플 설계)" : "AI 생성"}</dd>
          </div>
          <div>
            <dt className="text-muted">생성 시각</dt>
            <dd className="font-semibold text-ink">{new Date(createdAt).toLocaleString("ko-KR")}</dd>
          </div>
        </dl>
      </Card>
    </div>
  );
}
