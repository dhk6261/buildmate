import { AtSign, ImageIcon, MapPin, Star } from "lucide-react";
import type { ReactNode } from "react";
import { BLOCK_LABELS, type BlockKind, type PreviewBlockEntry, type PreviewModel } from "./preview-model";

/** 값이 없는 자리를 채우는 회색 막대 */
export function Bar({ w = "100%", h = 8, className = "" }: { w?: string; h?: number; className?: string }) {
  return <span aria-hidden="true" className={`block rounded bg-black/10 ${className}`} style={{ width: w, height: h }} />;
}

/** 배경색에 맞춰 버튼 글자색(흰색/검정)을 고른다. */
export function onColor(hex: string): string {
  const n = parseInt(hex.slice(1), 16);
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  return (r * 299 + g * 587 + b * 114) / 1000 > 160 ? "#111827" : "#ffffff";
}

export function PointButton({ color, children }: { color: string; children: ReactNode }) {
  return (
    <span
      className="inline-flex items-center rounded-md px-3 py-1 text-[11px] font-semibold"
      style={{ backgroundColor: color, color: onColor(color) }}
    >
      {children}
    </span>
  );
}

function Block({ kind, color, title, children }: { kind: BlockKind; color: string; title?: string; children: ReactNode }) {
  return (
    <div className="border-t border-black/5 px-4 py-4" data-preview-block={kind}>
      <p className="mb-2 break-keep text-xs font-bold" style={{ color }}>
        {title || BLOCK_LABELS[kind]}
      </p>
      {children}
    </div>
  );
}

function FormFields({ rows }: { rows: number }) {
  return (
    <div className="space-y-2">
      {Array.from({ length: rows }, (_, i) => (
        <span key={i} aria-hidden="true" className="block h-6 rounded border border-black/10 bg-white" />
      ))}
    </div>
  );
}

function ValueOrBar({ value, w }: { value: string; w: string }) {
  return value ? <span className="break-words">{value}</span> : <Bar w={w} className="inline-block align-middle" />;
}

function TextOrBars({ value }: { value: string }) {
  if (value) return <p className="whitespace-pre-line break-keep text-xs leading-relaxed">{value}</p>;
  return (
    <div className="space-y-1">
      <Bar w="95%" />
      <Bar w="88%" />
      <Bar w="60%" />
    </div>
  );
}

export function PreviewBlock({ entry, model }: { entry: PreviewBlockEntry; model: PreviewModel }) {
  const color = model.primaryColor;
  const { kind } = entry;
  const content = entry.content;
  switch (kind) {
    case "about":
      return (
        <Block kind={kind} color={color} title={content?.heading}>
          <TextOrBars value={content?.body ?? ""} />
        </Block>
      );
    case "faq":
      return (
        <Block kind={kind} color={color} title={content?.heading}>
          {content && content.items.length > 0 ? (
            <ul className="divide-y divide-black/5 text-xs">
              {content.items.slice(0, 4).map((item, i) => (
                <li key={i} className="py-2 first:pt-0">
                  <p className="font-semibold">
                    <span style={{ color }}>Q. </span>
                    {item.label || <Bar w="70%" className="inline-block align-middle" />}
                  </p>
                  {item.detail ? (
                    <p className="mt-1 line-clamp-2 break-keep opacity-70">{item.detail}</p>
                  ) : (
                    <Bar w="85%" h={6} className="mt-1" />
                  )}
                </li>
              ))}
            </ul>
          ) : (
            <ul className="space-y-2">
              {["75%", "60%", "68%"].map((w) => (
                <li key={w} className="flex items-center gap-2 text-xs font-semibold">
                  <span style={{ color }}>Q.</span>
                  <Bar w={w} />
                </li>
              ))}
            </ul>
          )}
        </Block>
      );
    case "sns":
      return (
        <Block kind={kind} color={color} title={content?.heading}>
          <ul className="flex flex-wrap gap-2">
            {content && content.items.length > 0
              ? content.items.slice(0, 5).map((item, i) => (
                  <li
                    key={i}
                    className="inline-flex min-w-0 max-w-full items-center gap-1 rounded-full border border-black/10 bg-white px-2 py-1 text-[11px]"
                  >
                    <AtSign size={12} className="shrink-0" style={{ color }} aria-hidden="true" />
                    <span className="min-w-0 truncate">{item.label}</span>
                  </li>
                ))
              : [0, 1, 2].map((i) => (
                  <li key={i} className="inline-flex items-center gap-1 rounded-full border border-black/10 bg-white px-2 py-1">
                    <AtSign size={12} className="shrink-0 text-black/20" aria-hidden="true" />
                    <Bar w="48px" h={6} />
                  </li>
                ))}
          </ul>
        </Block>
      );
    case "cta":
      return (
        <div className="border-t border-black/5 px-4 py-4" data-preview-block={kind}>
          <div className="rounded-lg px-4 py-4" style={{ backgroundColor: `${color}1f` }}>
            <p className="break-keep text-sm font-bold">{content?.heading || <Bar w="50%" h={10} />}</p>
            <div className="mt-1 text-xs opacity-80">
              {content?.body ? <p className="break-keep">{content.body}</p> : <Bar w="80%" h={6} className="mt-1" />}
            </div>
            <div className="mt-2">
              {content?.ctaLabel ? (
                <PointButton color={color}>{content.ctaLabel}</PointButton>
              ) : (
                <span aria-hidden="true" className="inline-block h-6 w-16 rounded-md" style={{ backgroundColor: color }} />
              )}
            </div>
          </div>
        </div>
      );
    case "reservation":
      return (
        <Block kind={kind} color={color} title={content?.heading}>
          <div className="mb-2 grid grid-cols-2 gap-2">
            <FormFields rows={1} />
            <FormFields rows={1} />
          </div>
          <FormFields rows={1} />
          <div className="mt-2">
            <PointButton color={color}>예약하기</PointButton>
          </div>
        </Block>
      );
    case "inquiry":
      return (
        <Block kind={kind} color={color} title={content?.heading}>
          <FormFields rows={2} />
          <span aria-hidden="true" className="mt-2 block h-12 rounded border border-black/10 bg-white" />
          <div className="mt-2">
            <PointButton color={color}>문의 보내기</PointButton>
          </div>
        </Block>
      );
    case "notice":
      return (
        <Block kind={kind} color={color} title={content?.heading}>
          {content && content.items.length > 0 ? (
            <ul className="space-y-1 text-xs">
              {content.items.slice(0, 4).map((item, i) => (
                <li key={i} className="flex items-center gap-2">
                  <span aria-hidden="true" className="h-1.5 w-1.5 shrink-0 rounded-full" style={{ backgroundColor: color }} />
                  <span className="min-w-0 truncate">{item.label}</span>
                </li>
              ))}
            </ul>
          ) : (
          <ul className="space-y-2">
            {["70%", "55%", "62%"].map((w) => (
              <li key={w} className="flex items-center gap-2">
                <span aria-hidden="true" className="h-1.5 w-1.5 shrink-0 rounded-full" style={{ backgroundColor: color }} />
                <Bar w={w} />
              </li>
            ))}
          </ul>
          )}
        </Block>
      );
    case "menu":
      return (
        <Block kind={kind} color={color} title={content?.heading}>
          {model.priceItems.length > 0 ? (
            <ul className="divide-y divide-black/5 text-xs">
              {model.priceItems.slice(0, 6).map((p, i) => (
                <li key={i} className="flex justify-between gap-2 py-1">
                  <span className="min-w-0 truncate">{p.name || <Bar w="60px" className="inline-block" />}</span>
                  <span className="shrink-0 tabular-nums opacity-70">{p.price || <Bar w="40px" className="inline-block" />}</span>
                </li>
              ))}
              {model.priceItems.length > 6 && <li className="py-1 text-[11px] opacity-60">외 {model.priceItems.length - 6}개</li>}
            </ul>
          ) : (
            <ul className="space-y-2">
              {[0, 1, 2].map((i) => (
                <li key={i} className="flex justify-between gap-4">
                  <Bar w="45%" />
                  <Bar w="20%" />
                </li>
              ))}
            </ul>
          )}
        </Block>
      );
    case "gallery":
      return (
        <Block kind={kind} color={color} title={content?.heading}>
          <div className="grid grid-cols-3 gap-1">
            {Array.from({ length: 6 }, (_, i) => (
              <span key={i} aria-hidden="true" className="flex aspect-square items-center justify-center rounded bg-black/5 text-black/20">
                <ImageIcon size={14} />
              </span>
            ))}
          </div>
        </Block>
      );
    case "map":
      return (
        <Block kind={kind} color={color} title={content?.heading}>
          <div className="flex h-20 items-center justify-center rounded bg-black/5" aria-hidden="true">
            <MapPin size={20} style={{ color }} />
          </div>
          <p className="mt-2 text-xs">
            <ValueOrBar value={model.address} w="70%" />
          </p>
        </Block>
      );
    case "reviews":
      return (
        <Block kind={kind} color={color} title={content?.heading}>
          <div className="grid grid-cols-2 gap-2">
            {[0, 1].map((i) => (
              <div key={i} className="space-y-1 rounded border border-black/5 bg-white p-2">
                <span className="flex gap-0.5" aria-hidden="true" style={{ color }}>
                  {Array.from({ length: 5 }, (_, j) => (
                    <Star key={j} size={10} fill="currentColor" />
                  ))}
                </span>
                <Bar w="90%" h={6} />
                <Bar w="60%" h={6} />
              </div>
            ))}
          </div>
        </Block>
      );
  }
}

/** 하단 가게 정보 (주소·전화·영업시간) */
export function PreviewFooter({ model }: { model: PreviewModel }) {
  const rows: [string, string][] = [
    ["영업시간", model.hours],
    ["주소", model.address],
    ["전화", model.phone],
  ];
  return (
    <div className="space-y-1 border-t border-black/5 bg-black/[0.03] px-4 py-3 text-[11px]">
      {rows.map(([label, value]) => (
        <p key={label} className="flex min-w-0 items-center gap-2">
          <span className="w-12 shrink-0 opacity-60">{label}</span>
          <span className="min-w-0 flex-1">
            <ValueOrBar value={value} w="60%" />
          </span>
        </p>
      ))}
    </div>
  );
}
