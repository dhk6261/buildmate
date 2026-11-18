"use client";

import type { BuildDesign } from "@/lib/design-schema";
import { Card, CopyButton } from "./common";

function download(filename: string, text: string) {
  const url = URL.createObjectURL(new Blob([text], { type: "application/json;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export function ConfigTab({ design }: { design: BuildDesign }) {
  const json = JSON.stringify(design.siteConfig, null, 2);
  return (
    <Card
      title="site.config.json"
      actions={
        <div className="flex flex-wrap gap-2">
          <CopyButton text={json} />
          <button
            type="button"
            className="rounded-lg bg-blue-600 px-3 py-1.5 text-sm font-semibold text-white hover:bg-blue-700"
            onClick={() => download("site.config.json", `${json}\n`)}
          >
            다운로드
          </button>
        </div>
      }
    >
      <p className="mb-3 text-sm text-slate-600">
        사이트의 문구·색상·페이지 구성을 담은 파일입니다. 프로젝트 최상위 폴더에 넣고 첫 페이즈를 시작하세요.
      </p>
      <pre className="max-h-[32rem] overflow-auto rounded-lg bg-slate-900 p-4 text-xs leading-relaxed text-slate-100">
        {json}
      </pre>
    </Card>
  );
}
