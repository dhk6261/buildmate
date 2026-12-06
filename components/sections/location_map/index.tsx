import { MapPin } from "lucide-react";
import { contentText } from "@/lib/design/section-content";
import { readVariant } from "@/lib/site/extensions";
import { ButtonLink, SectionHeading, SectionShell, type SectionProps } from "../shared";

/**
 * 오시는 길. 지도 API 키 없이도 보이도록 지도 자리는 단색 블록으로 두고,
 * 네이버 지도 검색으로 바로 가는 버튼을 준다.
 * stacked: 지도 아래 주소 / split: 지도와 주소를 나란히
 */
export function LocationMapSection({ section, ctx }: SectionProps) {
  const c = section.content;
  const address = contentText("location_map", c, "address") || ctx.business.address || "";
  const directions = contentText("location_map", c, "directions");
  const parking = contentText("location_map", c, "parking");
  if (!address) return null;

  const mapHref = `https://map.naver.com/p/search/${encodeURIComponent(address)}`;
  const mapBlock = (
    <div className="flex aspect-[16/9] w-full flex-col items-center justify-center gap-4 rounded-site bg-site-tint p-4 text-center">
      <MapPin aria-hidden="true" className="size-10 text-site-primary" strokeWidth={1.5} />
      <ButtonLink href={mapHref} ariaLabel={`네이버 지도에서 ${address} 보기 (새 창)`}>
        지도에서 위치 보기
      </ButtonLink>
    </div>
  );
  const details = (
    <dl className="space-y-4">
      <div>
        <dt className="text-sm font-semibold text-site-muted">주소</dt>
        <dd className="mt-1 text-lg break-keep">{address}</dd>
      </div>
      {directions && (
        <div>
          <dt className="text-sm font-semibold text-site-muted">찾아오는 방법</dt>
          <dd className="mt-1 leading-relaxed break-keep whitespace-pre-line">{directions}</dd>
        </div>
      )}
      {parking && (
        <div>
          <dt className="text-sm font-semibold text-site-muted">주차</dt>
          <dd className="mt-1 break-keep">{parking}</dd>
        </div>
      )}
    </dl>
  );

  const split = readVariant("location_map", c) === "split";
  return (
    <SectionShell section={section} ctx={ctx}>
      <SectionHeading section={section} />
      <div className={split ? "grid items-start gap-8 @3xl:grid-cols-2" : "space-y-8"}>
        {mapBlock}
        {details}
      </div>
    </SectionShell>
  );
}
