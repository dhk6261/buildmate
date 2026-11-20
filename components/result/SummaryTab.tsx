"use client";

import { KeyRound, User, UserCheck, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import type { ROLE_IDS, ReferenceAnalysis } from "@/lib/design-schema";
import type { ResultData } from "@/lib/ui/session";
import { MODULE_LABELS, REFERENCE_STATUS_INFO } from "@/lib/ui/labels";
import { Badge, type BadgeTone } from "@/components/ui/Badge";
import { Card } from "./common";

const ROLE_ICONS: Record<(typeof ROLE_IDS)[number], LucideIcon> = {
  visitor: User,
  member: UserCheck,
  owner: KeyRound,
};

const BASE_STACK = ["Next.js", "TypeScript", "Supabase", "Vercel"];

const STATUS_TONE: Record<ReferenceAnalysis["status"], BadgeTone> = {
  ok: "success",
  blocked: "warning",
  js_rendered: "warning",
  failed: "danger",
};

/** 마우스를 올리거나 포커스하면 이유가 보이는 칩 */
function TipChip({ id, label, tip }: { id: string; label: string; tip: string }) {
  return (
    <span className="group inline-flex">
      <button
        type="button"
        aria-describedby={id}
        className="inline-flex h-8 items-center rounded-full border border-brand/30 bg-brand-soft px-3 text-sm font-semibold text-brand"
      >
        {label}
      </button>
      <span
        id={id}
        role="tooltip"
        className="absolute left-0 top-full z-20 mt-2 hidden w-80 max-w-full rounded-lg bg-ink px-3 py-2 text-xs leading-relaxed text-white shadow-card group-focus-within:block group-hover:block"
      >
        {tip}
      </span>
    </span>
  );
}

export function SummaryTab({ result, previewSlot }: { result: ResultData; previewSlot?: ReactNode }) {
  const { design, references, referenceError, input } = result;
  const pages = design.siteConfig.pages;

  return (
    <div className="space-y-4">
      <Card title="설계 요약">
        <p className="break-words leading-relaxed text-ink">{design.summary}</p>
      </Card>

      <Card title="사용자 역할">
        <ul className="grid gap-2 sm:grid-cols-2 sm:gap-4">
          {design.roles.map((role) => {
            const Icon = ROLE_ICONS[role.id];
            const pageCount = pages.filter((p) => p.access.includes(role.id)).length;
            return (
              <li key={role.id} className="flex min-w-0 gap-4 rounded-lg border border-line p-4">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-soft text-brand">
                  <Icon size={18} aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="font-semibold text-ink">{role.label}</p>
                  <p className="break-keep text-sm text-muted">{role.description}</p>
                  <p className="mt-2 text-xs font-semibold text-brand">접근 가능한 페이지 {pageCount}개</p>
                </div>
              </li>
            );
          })}
        </ul>
      </Card>

      <Card title="기술 스택">
        {/* 툴팁은 칩 줄 아래 왼쪽에 붙여 화면 밖으로 나가지 않게 한다 */}
        <div className="relative flex flex-wrap gap-2">
          {BASE_STACK.map((name) => (
            <span key={name} className="inline-flex h-8 items-center rounded-full border border-line bg-canvas px-3 text-sm font-semibold text-ink">
              {name}
            </span>
          ))}
          {design.techStack.modules.map((m) => (
            <TipChip key={m.key} id={`module-tip-${m.key}`} label={`+ ${MODULE_LABELS[m.key]}`} tip={m.reason} />
          ))}
        </div>
        <p className="mt-2 text-xs text-muted">
          {design.techStack.modules.length === 0
            ? "추가 모듈 없이 기본 구성으로 만듭니다."
            : "추가 모듈에 마우스를 올리거나 눌러서 필요한 이유를 확인하세요."}
        </p>
      </Card>

      <Card title="참고 사이트 분석">
        {input.referenceUrls.length === 0 ? (
          <p className="text-sm text-muted">참고 사이트 없이 직접 입력한 정보로 설계했습니다.</p>
        ) : (
          <>
            {referenceError && (
              <p className="mb-4 rounded-lg bg-warning/10 p-4 text-sm text-warning">
                참고 사이트를 읽지 못했습니다. 직접 입력한 정보로 설계했습니다.
              </p>
            )}
            <ul className="divide-y divide-line">
              {input.referenceUrls.map((url) => {
                const ref = references.find((r) => r.url === url);
                const info = ref ? REFERENCE_STATUS_INFO[ref.status] : null;
                return (
                  <li key={url} className="min-w-0 py-2 first:pt-0 last:pb-0">
                    <div className="flex flex-wrap items-center gap-2">
                      {ref && info ? <Badge tone={STATUS_TONE[ref.status]}>{info.label}</Badge> : <Badge tone="danger">읽지 못함</Badge>}
                      <span className="min-w-0 break-all text-sm font-semibold text-ink">{ref?.title ?? url}</span>
                    </div>
                    {ref?.title && <p className="break-all text-xs text-muted">{url}</p>}
                    {ref?.notes && <p className="mt-1 break-words text-sm text-muted">{ref.notes}</p>}
                  </li>
                );
              })}
            </ul>
          </>
        )}
      </Card>

      {previewSlot}
    </div>
  );
}
