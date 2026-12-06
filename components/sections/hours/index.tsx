import { Clock } from "lucide-react";
import { contentText } from "@/lib/design/section-content";
import { readVariant } from "@/lib/site/extensions";
import { BodyText, SectionHeading, SectionShell, type SectionProps } from "../shared";

/** "평일 10:00 - 19:00" 한 줄을 [평일, 10:00 - 19:00]으로 나눈다. 나눌 수 없으면 한 칸 */
function splitLine(line: string): [string, string] | [string] {
  const m = line.match(/^(\S+)\s+(.+)$/);
  return m ? [m[1], m[2]] : [line];
}

/** 영업시간. table: 요일별 표 / inline: 짧은 안내문 */
export function HoursSection({ section, ctx }: SectionProps) {
  const hours = contentText("hours", section.content, "hours");
  const closed = contentText("hours", section.content, "closedDays");
  if (!hours && !closed) return null;

  if (readVariant("hours", section.content) === "inline") {
    return (
      <SectionShell section={section} ctx={ctx}>
        <SectionHeading section={section} />
        <div className="flex items-start gap-3">
          <Clock aria-hidden="true" className="mt-1 size-5 shrink-0 text-site-primary" />
          <div className="min-w-0">
            <BodyText text={hours} className="text-lg" />
            {closed && <p className="mt-2 break-keep text-site-muted">휴무: {closed}</p>}
          </div>
        </div>
      </SectionShell>
    );
  }

  const rows = hours.split("\n").map((l) => l.trim()).filter(Boolean).map(splitLine);
  return (
    <SectionShell section={section} ctx={ctx}>
      <SectionHeading section={section} />
      <dl className="max-w-xl divide-y divide-site-line border-y border-site-line">
        {rows.map((row, i) => (
          <div key={i} className="grid grid-cols-[6rem_1fr] gap-4 py-3">
            {row.length === 2 ? (
              <>
                <dt className="font-semibold break-keep">{row[0]}</dt>
                <dd className="break-keep">{row[1]}</dd>
              </>
            ) : (
              <dd className="col-span-2 break-keep">{row[0]}</dd>
            )}
          </div>
        ))}
        {closed && (
          <div className="grid grid-cols-[6rem_1fr] gap-4 py-3">
            <dt className="font-semibold">휴무</dt>
            <dd className="break-keep text-site-muted">{closed}</dd>
          </div>
        )}
      </dl>
    </SectionShell>
  );
}
