import { contentText } from "@/lib/design/section-content";
import { readVariant, safeHref } from "@/lib/site/extensions";
import { BodyText, ButtonLink, industryIcon, SiteImage, type SectionProps } from "../shared";

/** 첫 화면. full-image: 사진(또는 대표색 블록)을 화면 가득 / split: 사진과 글을 나란히 */
export function HeroSection({ section, ctx }: SectionProps) {
  const c = section.content;
  const sub = contentText("hero", c, "subheading");
  const ctaLabel = contentText("hero", c, "ctaLabel");
  const ctaHref = safeHref(contentText("hero", c, "ctaHref"));
  const image = contentText("hero", c, "imageUrl");
  const title = section.heading || ctx.business.name;
  const hasPhoto = /^https?:\/\//i.test(image);

  if (readVariant("hero", c) === "split") {
    return (
      <section id={section.id} data-section-id={section.id} className="bg-site-bg px-5 py-12 @2xl:px-8 @2xl:py-20">
        <div className="mx-auto grid w-full max-w-6xl items-center gap-8 @3xl:grid-cols-2 @3xl:gap-12">
          <div className="min-w-0">
            <p className="mb-3 text-sm font-semibold text-site-primary">{ctx.business.region}</p>
            <h1 className="text-3xl font-bold leading-tight break-keep text-site-text @2xl:text-5xl">{title}</h1>
            <BodyText text={sub} className="mt-4 text-lg text-site-muted" />
            {ctaLabel && ctaHref && (
              <div className="mt-8">
                <ButtonLink href={ctaHref}>{ctaLabel}</ButtonLink>
              </div>
            )}
          </div>
          <SiteImage src={image} alt={`${ctx.business.name} 대표 사진`} industry={ctx.industry} aspect="photo" />
        </div>
      </section>
    );
  }

  const Icon = industryIcon(ctx.industry);
  return (
    <section
      id={section.id}
      data-section-id={section.id}
      className={`relative isolate overflow-hidden px-5 py-24 @2xl:px-8 @2xl:py-36 ${hasPhoto ? "text-white" : "bg-site-primary text-site-on-primary"}`}
    >
      {hasPhoto ? (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={image} alt="" className="absolute inset-0 -z-20 size-full object-cover" />
          {/* 사진 위 흰 글씨 대비 확보용 어두운 막 */}
          <div aria-hidden="true" className="absolute inset-0 -z-10 bg-black/55" />
        </>
      ) : (
        <Icon aria-hidden="true" strokeWidth={1} className="absolute -right-10 -bottom-10 -z-10 size-64 opacity-15 @2xl:size-96" />
      )}
      <div className="mx-auto w-full max-w-5xl">
        <p className="mb-3 text-sm font-semibold">{ctx.business.region}</p>
        <h1 className="max-w-3xl text-3xl font-bold leading-tight break-keep @2xl:text-5xl">{title}</h1>
        <BodyText text={sub} className="mt-4 text-lg" />
        {ctaLabel && ctaHref && (
          <div className="mt-8">
            <ButtonLink href={ctaHref} tone="secondary">
              {ctaLabel}
            </ButtonLink>
          </div>
        )}
      </div>
    </section>
  );
}
