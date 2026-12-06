import { contentText } from "@/lib/design/section-content";
import { readVariant } from "@/lib/site/extensions";
import { BodyText, SectionHeading, SectionShell, SiteImage, type SectionProps } from "../shared";

/** 소개. centered: 가운데 정렬 글 / with-image: 사진 자리와 글을 나란히 */
export function AboutSection({ section, ctx }: SectionProps) {
  const body = contentText("about", section.content, "body");

  if (readVariant("about", section.content) === "with-image") {
    return (
      <SectionShell section={section} ctx={ctx}>
        <div className="grid items-center gap-8 @3xl:grid-cols-2 @3xl:gap-12">
          <SiteImage src="" alt={`${ctx.business.name} 소개 사진`} industry={ctx.industry} aspect="photo" />
          <div className="min-w-0">
            <SectionHeading section={section} />
            <BodyText text={body} />
          </div>
        </div>
      </SectionShell>
    );
  }

  return (
    <SectionShell section={section} ctx={ctx}>
      <div className="mx-auto max-w-2xl text-center">
        <SectionHeading section={section} center />
        <BodyText text={body} className="mx-auto" />
      </div>
    </SectionShell>
  );
}
