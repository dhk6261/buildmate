import { contentText } from "@/lib/design/section-content";
import { readVariant, safeHref } from "@/lib/site/extensions";
import { BodyText, ButtonLink, type SectionProps } from "../shared";

/** 행동 유도 띠. solid: 대표색을 채운 띠 / outline: 테두리만 있는 띠 */
export function CtaBannerSection({ section, ctx }: SectionProps) {
  const c = section.content;
  const body = contentText("cta_banner", c, "body");
  const label = contentText("cta_banner", c, "ctaLabel");
  const href = safeHref(contentText("cta_banner", c, "ctaHref"));
  const solid = readVariant("cta_banner", c) === "solid";

  return (
    <section
      id={section.id}
      data-section-id={section.id}
      className={`px-5 py-14 sm:px-8 sm:py-20 ${ctx.tone === "surface" ? "bg-site-surface" : "bg-site-bg"}`}
    >
      <div
        className={`mx-auto flex w-full max-w-5xl flex-col items-start gap-6 rounded-site p-8 sm:flex-row sm:items-center sm:justify-between sm:p-10 ${
          solid ? "bg-site-primary text-site-on-primary" : "border-2 border-site-primary"
        }`}
      >
        <div className="min-w-0">
          {section.heading && <h2 className="text-2xl font-bold leading-snug break-keep sm:text-3xl">{section.heading}</h2>}
          <BodyText text={body} className="mt-2" />
        </div>
        {label && href && (
          <div className="shrink-0">
            <ButtonLink href={href} tone={solid ? "secondary" : "primary"}>
              {label}
            </ButtonLink>
          </div>
        )}
      </div>
    </section>
  );
}
