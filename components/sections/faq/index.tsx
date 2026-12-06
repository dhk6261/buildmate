import { ChevronDown } from "lucide-react";
import { contentList } from "@/lib/design/section-content";
import { readVariant } from "@/lib/site/extensions";
import { SectionHeading, SectionShell, type SectionProps } from "../shared";

/** 자주 묻는 질문. accordion: 눌러서 펼치기 (details, 스크립트 없음) / list: 모두 펼쳐 보기 */
export function FaqSection({ section, ctx }: SectionProps) {
  const items = contentList("faq", section.content, "items").filter((i) => i.question);
  if (items.length === 0) return null;

  if (readVariant("faq", section.content) === "accordion") {
    return (
      <SectionShell section={section} ctx={ctx}>
        <SectionHeading section={section} />
        <div className="max-w-3xl divide-y divide-site-line border-y border-site-line">
          {items.map((item, i) => (
            <details key={i} className="group">
              <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-3 font-semibold break-keep focus-visible:outline-2 focus-visible:outline-site-text [&::-webkit-details-marker]:hidden">
                <span>{item.question}</span>
                <ChevronDown
                  aria-hidden="true"
                  className="size-5 shrink-0 text-site-primary transition-transform duration-200 group-open:rotate-180 motion-reduce:transition-none"
                />
              </summary>
              <p className="pb-4 leading-relaxed break-keep whitespace-pre-line text-site-muted">{item.answer}</p>
            </details>
          ))}
        </div>
      </SectionShell>
    );
  }

  return (
    <SectionShell section={section} ctx={ctx}>
      <SectionHeading section={section} />
      <dl className="max-w-3xl space-y-6">
        {items.map((item, i) => (
          <div key={i}>
            <dt className="font-semibold break-keep">
              <span className="mr-2 text-site-primary" aria-hidden="true">
                Q.
              </span>
              {item.question}
            </dt>
            <dd className="mt-2 leading-relaxed break-keep whitespace-pre-line text-site-muted">{item.answer}</dd>
          </div>
        ))}
      </dl>
    </SectionShell>
  );
}
