import { ImageIcon, MapPin, Star } from "lucide-react";
import type { ReactNode } from "react";
import { BLOCK_LABELS, type BlockKind, type PreviewModel } from "./preview-model";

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

function Block({ kind, color, children }: { kind: BlockKind; color: string; children: ReactNode }) {
  return (
    <div className="border-t border-black/5 px-4 py-4" data-preview-block={kind}>
      <p className="mb-2 text-xs font-bold" style={{ color }}>
        {BLOCK_LABELS[kind]}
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

export function PreviewBlock({ kind, model }: { kind: BlockKind; model: PreviewModel }) {
  const color = model.primaryColor;
  switch (kind) {
    case "reservation":
      return (
        <Block kind={kind} color={color}>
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
        <Block kind={kind} color={color}>
          <FormFields rows={2} />
          <span aria-hidden="true" className="mt-2 block h-12 rounded border border-black/10 bg-white" />
          <div className="mt-2">
            <PointButton color={color}>문의 보내기</PointButton>
          </div>
        </Block>
      );
    case "notice":
      return (
        <Block kind={kind} color={color}>
          <ul className="space-y-2">
            {["70%", "55%", "62%"].map((w) => (
              <li key={w} className="flex items-center gap-2">
                <span aria-hidden="true" className="h-1.5 w-1.5 shrink-0 rounded-full" style={{ backgroundColor: color }} />
                <Bar w={w} />
              </li>
            ))}
          </ul>
        </Block>
      );
    case "menu":
      return (
        <Block kind={kind} color={color}>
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
        <Block kind={kind} color={color}>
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
        <Block kind={kind} color={color}>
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
        <Block kind={kind} color={color}>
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
