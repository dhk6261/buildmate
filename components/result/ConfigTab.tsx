"use client";

import { Download } from "lucide-react";
import type { ReactNode } from "react";
import type { BuildDesign } from "@/lib/design-schema";
import { Card, CopyButton, downloadText, smallButtonClass } from "./common";

const TOKEN = /("(?:\\u[a-fA-F0-9]{4}|\\[^u]|[^\\"])*")(\s*:)?|\b(true|false|null)\b|(-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?)/g;

/** JSON 문자열에 색을 입힌다. 글자는 그대로 두고 span으로만 감싼다. */
function highlightJson(json: string): ReactNode[] {
  const out: ReactNode[] = [];
  let last = 0;
  for (const m of json.matchAll(TOKEN)) {
    const index = m.index ?? 0;
    if (index > last) out.push(json.slice(last, index));
    const [whole, str, colon, literal, num] = m;
    if (str !== undefined && colon !== undefined) {
      out.push(
        <span key={index} className="text-sky-300">
          {str}
        </span>,
        colon,
      );
    } else if (str !== undefined) {
      out.push(<span key={index} className="text-emerald-300">{str}</span>);
    } else if (literal !== undefined) {
      out.push(<span key={index} className="text-violet-300">{literal}</span>);
    } else if (num !== undefined) {
      out.push(<span key={index} className="text-amber-300">{num}</span>);
    } else {
      out.push(whole);
    }
    last = index + whole.length;
  }
  if (last < json.length) out.push(json.slice(last));
  return out;
}

export function siteConfigJson(design: BuildDesign): string {
  return JSON.stringify(design.siteConfig, null, 2);
}

export function DownloadConfigButton({ design, label = "다운로드" }: { design: BuildDesign; label?: string }) {
  return (
    <button type="button" className={smallButtonClass} onClick={() => downloadText("site.config.json", `${siteConfigJson(design)}\n`)}>
      <Download size={14} aria-hidden="true" /> {label}
    </button>
  );
}

export function ConfigTab({ design }: { design: BuildDesign }) {
  const json = siteConfigJson(design);
  return (
    <Card
      title="site.config.json"
      actions={
        <div className="flex flex-wrap gap-2">
          <CopyButton text={json} />
          <DownloadConfigButton design={design} />
        </div>
      }
    >
      <p className="mb-4 break-keep text-sm text-muted">
        사이트의 문구·색상·페이지 구성을 담은 파일입니다. 프로젝트 최상위 폴더에 넣고 첫 페이즈를 시작하세요.
      </p>
      <pre
        data-config-json
        className="max-h-[36rem] overflow-auto rounded-lg bg-ink p-4 font-mono text-xs leading-relaxed text-slate-200"
      >
        {highlightJson(json)}
      </pre>
    </Card>
  );
}
