import { contentList } from "@/lib/design/section-content";
import { readVariant } from "@/lib/site/extensions";
import { SectionHeading, SectionShell, SiteImage, type SectionProps } from "../shared";

/** 사진 모음. grid: 바둑판 / featured: 첫 사진을 크게 */
export function GallerySection({ section, ctx }: SectionProps) {
  const items = contentList("gallery", section.content, "items");
  if (items.length === 0) return null;
  const featured = readVariant("gallery", section.content) === "featured";

  return (
    <SectionShell section={section} ctx={ctx} wide>
      <SectionHeading section={section} />
      <ul className={`grid grid-cols-2 gap-3 @2xl:gap-4 ${featured ? "@3xl:grid-cols-4" : "@3xl:grid-cols-3"}`}>
        {items.map((item, i) => {
          const big = featured && i === 0;
          return (
            <li key={i} className={`min-w-0 ${big ? "col-span-2 @3xl:row-span-2" : ""}`}>
              <figure>
                <SiteImage
                  src={item.imageUrl}
                  alt={item.caption || `${ctx.business.name} 사진 ${i + 1}`}
                  industry={ctx.industry}
                  aspect={big ? "photo" : "square"}
                />
                {item.caption && <figcaption className="mt-2 text-sm break-keep text-site-muted">{item.caption}</figcaption>}
              </figure>
            </li>
          );
        })}
      </ul>
    </SectionShell>
  );
}
