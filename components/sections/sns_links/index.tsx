import { Camera, CirclePlay, Globe, MessageCircle, PenLine, type LucideIcon } from "lucide-react";
import { contentList } from "@/lib/design/section-content";
import { readVariant, safeHref } from "@/lib/site/extensions";
import { ButtonLink, SectionHeading, SectionShell, type SectionProps } from "../shared";

/** 주소로 아이콘을 고른다 (브랜드 로고 대신 일반 아이콘) */
function iconFor(url: string): LucideIcon {
  if (/instagram\.com/i.test(url)) return Camera;
  if (/youtube\.com|youtu\.be/i.test(url)) return CirclePlay;
  if (/blog\.naver\.com|tistory\.com|brunch\.co\.kr/i.test(url)) return PenLine;
  if (/kakao\.com|pf\.kakao/i.test(url)) return MessageCircle;
  return Globe;
}

/** SNS 바로가기. buttons: 이름이 있는 버튼 / icons: 작은 아이콘 줄 */
export function SnsLinksSection({ section, ctx }: SectionProps) {
  const links = contentList("sns_links", section.content, "items")
    .map((i) => ({ label: i.label || "바로가기", href: safeHref(i.url) }))
    .filter((i): i is { label: string; href: string } => Boolean(i.href));
  if (links.length === 0) return null;
  const iconsOnly = readVariant("sns_links", section.content) === "icons";

  return (
    <SectionShell section={section} ctx={ctx}>
      <SectionHeading section={section} />
      <ul className="flex flex-wrap gap-3">
        {links.map(({ label, href }) => {
          const Icon = iconFor(href);
          return (
            <li key={href + label}>
              {iconsOnly ? (
                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${label} (새 창)`}
                  title={label}
                  className="inline-flex size-12 items-center justify-center rounded-full border-2 border-site-primary text-site-primary transition-opacity duration-200 hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-site-text motion-reduce:transition-none"
                >
                  <Icon aria-hidden="true" className="size-5" />
                </a>
              ) : (
                <ButtonLink href={href} tone="outline" ariaLabel={`${label} (새 창)`}>
                  <Icon aria-hidden="true" className="size-5" />
                  {label}
                </ButtonLink>
              )}
            </li>
          );
        })}
      </ul>
    </SectionShell>
  );
}
