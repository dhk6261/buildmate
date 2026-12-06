"use client";

import { useEffect, useRef, useState } from "react";
import type { SiteConfig } from "@/lib/design-schema";
import { SiteRenderer } from "@/components/site/SiteRenderer";

const RENDER_WIDTH = 1024;

/**
 * 실제 렌더러를 1024px 폭으로 그린 뒤 카드 폭에 맞춰 축소한 미리보기.
 * 렌더러가 자기 폭(@container) 기준으로 배치하므로 축소해도 PC 배치 그대로 보인다.
 * 장식용이라 보조기기·키보드에서는 건너뛴다(aria-hidden, inert).
 */
export function PresetThumb({ config, height = 240 }: { config: SiteConfig; height?: number }) {
  const box = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.3);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => setScale(entry.contentRect.width / RENDER_WIDTH));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  return (
    <div ref={box} aria-hidden="true" inert className="relative w-full overflow-hidden rounded-md border border-line bg-surface" style={{ height }}>
      <div className="pointer-events-none absolute top-0 left-0 origin-top-left" style={{ width: RENDER_WIDTH, transform: `scale(${scale})` }}>
        <SiteRenderer config={config} pageId="home" />
      </div>
    </div>
  );
}
