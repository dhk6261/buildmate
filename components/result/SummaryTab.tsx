"use client";

import type { ResultData } from "@/lib/ui/session";
import { MODULE_LABELS, REFERENCE_STATUS_INFO } from "@/lib/ui/labels";
import { Badge, Card } from "./common";

export function SummaryTab({ result }: { result: ResultData }) {
  const { design, references, referenceError, input } = result;
  const hasFailedReference = Boolean(referenceError) || references.some((r) => r.status !== "ok");

  return (
    <div className="space-y-4">
      <Card title="설계 요약">
        <p className="break-words leading-relaxed text-slate-800">{design.summary}</p>
      </Card>

      <Card title="사용자 역할">
        <ul className="space-y-2">
          {design.roles.map((role) => (
            <li key={role.id} className="min-w-0 break-words">
              <span className="font-semibold text-slate-900">{role.label}</span>
              <span className="ml-2 text-sm text-slate-500">({role.id})</span>
              <p className="text-sm text-slate-600">{role.description}</p>
            </li>
          ))}
        </ul>
      </Card>

      <Card title="기술 스택">
        <p className="mb-3 text-slate-800">Next.js · TypeScript · Supabase · Vercel</p>
        {design.techStack.modules.length === 0 ? (
          <p className="text-sm text-slate-600">추가 모듈 없이 기본 구성으로 만듭니다.</p>
        ) : (
          <ul className="space-y-2">
            {design.techStack.modules.map((m) => (
              <li key={m.key} className="min-w-0 break-words">
                <Badge tone="blue">{MODULE_LABELS[m.key]}</Badge>
                <p className="mt-1 text-sm text-slate-600">{m.reason}</p>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Card title="참고 사이트">
        {input.referenceUrls.length === 0 ? (
          <p className="text-sm text-slate-600">참고 사이트 없이 직접 입력한 정보로 설계했습니다.</p>
        ) : (
          <>
            {hasFailedReference && (
              <p className="mb-3 rounded-lg bg-amber-50 p-3 text-sm text-amber-900">
                일부 참고 사이트를 읽지 못했습니다. 직접 입력한 정보로 설계했습니다.
              </p>
            )}
            {references.length === 0 ? (
              <ul className="space-y-1 text-sm text-slate-600">
                {input.referenceUrls.map((url) => (
                  <li key={url} className="break-all">
                    {url}
                  </li>
                ))}
              </ul>
            ) : (
              <ul className="space-y-3">
                {references.map((ref) => {
                  const info = REFERENCE_STATUS_INFO[ref.status];
                  return (
                    <li key={ref.url} className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge tone={info.tone === "ok" ? "green" : "amber"}>{info.label}</Badge>
                        <span className="min-w-0 break-all text-sm text-slate-800">{ref.title ?? ref.url}</span>
                      </div>
                      {ref.title && <p className="break-all text-xs text-slate-500">{ref.url}</p>}
                      {ref.notes && <p className="mt-1 break-words text-sm text-slate-600">{ref.notes}</p>}
                    </li>
                  );
                })}
              </ul>
            )}
          </>
        )}
      </Card>
    </div>
  );
}
