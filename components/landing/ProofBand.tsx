import { CalendarCheck, Clock, Coins, SearchCheck } from "lucide-react";
import { StatTile } from "@/components/ui/StatTile";

const STATS = [
  { label: "구축 비용", before: "외주 2,000만 원", value: "월 20달러", icon: <Coins size={16} /> },
  { label: "구축 기간", before: "외주 2개월 이상", value: "활동일 3일", icon: <CalendarCheck size={16} /> },
  { label: "사용자 투입 시간", value: "약 6시간 15분", detail: "AI 도구에 작업을 맡기고 결과를 확인한 시간", icon: <Clock size={16} /> },
  { label: "실패 분석", value: "31건", detail: "실패 사례를 분석해 지시문에 반영", icon: <SearchCheck size={16} /> },
];

/** 실측 근거 띠 */
export function ProofBand() {
  return (
    <section aria-labelledby="proof-title">
      <h2 id="proof-title" className="sr-only">
        실측 근거
      </h2>
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4">
        {STATS.map((s) => (
          <StatTile key={s.label} {...s} />
        ))}
      </div>
      <p className="mt-2 text-xs text-muted">출처: PawConnect 재구축 실측(세션 로그·Git 이력)</p>
    </section>
  );
}
