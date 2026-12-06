import { contentList } from "@/lib/design/section-content";
import { readVariant } from "@/lib/site/extensions";
import { SectionHeading, SectionShell, type SectionProps } from "../shared";

/** 상품·객실·체험 가격표. list: 한 줄 목록 / cards: 칸으로 나눠 보기 */
export function MenuPriceSection({ section, ctx }: SectionProps) {
  const items = contentList("menu_price", section.content, "items").filter((i) => i.name);
  if (items.length === 0) return null;

  if (readVariant("menu_price", section.content) === "cards") {
    return (
      <SectionShell section={section} ctx={ctx} wide>
        <SectionHeading section={section} />
        <ul className="grid gap-4 @2xl:grid-cols-2 @5xl:grid-cols-3">
          {items.map((item, i) => (
            <li
              key={i}
              className={`flex min-w-0 flex-col gap-2 rounded-site border border-site-line p-5 ${ctx.tone === "surface" ? "bg-site-bg" : "bg-site-surface"}`}
            >
              <h3 className="text-lg font-bold break-keep text-site-text">{item.name}</h3>
              {item.description && <p className="text-sm leading-relaxed break-keep text-site-muted">{item.description}</p>}
              <p className="mt-auto pt-2 text-xl font-bold text-site-primary">{item.price}</p>
            </li>
          ))}
        </ul>
      </SectionShell>
    );
  }

  return (
    <SectionShell section={section} ctx={ctx}>
      <SectionHeading section={section} />
      <ul className="divide-y divide-site-line border-y border-site-line">
        {items.map((item, i) => (
          <li key={i} className="flex items-start justify-between gap-4 py-4">
            <div className="min-w-0">
              <p className="font-semibold break-keep text-site-text">{item.name}</p>
              {item.description && <p className="mt-1 text-sm break-keep text-site-muted">{item.description}</p>}
            </div>
            <p className="shrink-0 font-bold text-site-primary">{item.price}</p>
          </li>
        ))}
      </ul>
    </SectionShell>
  );
}
