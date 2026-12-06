import { Megaphone } from "lucide-react";
import { contentText } from "@/lib/design/section-content";
import { readNoticeItems, readVariant } from "@/lib/site/extensions";
import { SectionHeading, SectionShell, type SectionProps } from "../shared";

/** 공지. list: 목록 / banner: 눈에 띄는 띠 (가장 최근 글 하나를 크게) */
export function NoticeSection({ section, ctx }: SectionProps) {
  const items = readNoticeItems(section.content);
  const empty = contentText("notice", section.content, "emptyMessage") || "새 소식이 없습니다.";

  if (readVariant("notice", section.content) === "banner") {
    const [first, ...rest] = items;
    return (
      <SectionShell section={section} ctx={ctx}>
        <SectionHeading section={section} />
        <div className="flex items-start gap-4 rounded-site border-2 border-site-primary bg-site-tint p-5 @2xl:p-6">
          <Megaphone aria-hidden="true" className="mt-1 size-6 shrink-0 text-site-primary" />
          <div className="min-w-0">
            {first ? (
              <>
                <p className="text-lg font-bold break-keep">{first.title}</p>
                {first.date && <p className="mt-1 text-sm font-semibold">{first.date}</p>}
                {first.body && <p className="mt-2 leading-relaxed break-keep whitespace-pre-line">{first.body}</p>}
              </>
            ) : (
              <p>{empty}</p>
            )}
          </div>
        </div>
        {rest.length > 0 && (
          <ul className="mt-4 space-y-2">
            {rest.map((n, i) => (
              <li key={i} className="flex flex-wrap gap-x-3 break-keep">
                <span className="font-semibold">{n.title}</span>
                {n.date && <span className="text-site-muted">{n.date}</span>}
              </li>
            ))}
          </ul>
        )}
      </SectionShell>
    );
  }

  return (
    <SectionShell section={section} ctx={ctx}>
      <SectionHeading section={section} />
      {items.length === 0 ? (
        <p className="text-site-muted">{empty}</p>
      ) : (
        <ul className="divide-y divide-site-line border-y border-site-line">
          {items.map((n, i) => (
            <li key={i} className="py-4">
              <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                <p className="font-semibold break-keep">{n.title}</p>
                {n.date && <p className="text-sm text-site-muted">{n.date}</p>}
              </div>
              {n.body && <p className="mt-2 text-sm leading-relaxed break-keep text-site-muted">{n.body}</p>}
            </li>
          ))}
        </ul>
      )}
    </SectionShell>
  );
}
