import { z } from "zod";
import { SiteConfigSchema, type SiteConfig } from "@/lib/design-schema";
import { EMPTY_DRAFT, type StartDraft } from "./start";

/**
 * 에디터 자동 저장 (localStorage). 사생활 보호 모드·저장 공간 부족 등으로 실패해도 화면은 계속 동작한다.
 * 저장 값이 깨졌거나 형식이 다르면 버리고 처음부터 시작한다.
 */

const KEY = "buildmate-editor-v1";

export type EditorSaved = {
  phase: "start" | "edit";
  startStep: 1 | 2 | 3;
  draft: StartDraft;
  presetId: string | null;
  config: SiteConfig | null;
  /** 제작 요청 중복 방지용 id. 요청이 끝나면 새로 만든다 */
  requestId: string;
};

const SavedSchema = z.object({
  phase: z.enum(["start", "edit"]),
  startStep: z.union([z.literal(1), z.literal(2), z.literal(3)]),
  draft: z.object({
    industry: z.enum(["lodging", "retail", "local_specialty", "beauty", "tour_experience"]).nullable(),
    name: z.string(),
    region: z.string(),
    tagline: z.string(),
    presetId: z.string().nullable(),
    address: z.string(),
    phone: z.string(),
    hours: z.string(),
    prices: z.array(z.object({ name: z.string(), price: z.string() })),
    sns: z.array(z.string()),
  }),
  presetId: z.string().nullable(),
  config: SiteConfigSchema.nullable(),
  requestId: z.uuid(),
});

export function newRequestId(): string {
  return crypto.randomUUID();
}

export function initialSaved(): EditorSaved {
  return { phase: "start", startStep: 1, draft: EMPTY_DRAFT, presetId: null, config: null, requestId: newRequestId() };
}

export function loadEditor(): EditorSaved | null {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return null;
    const parsed = SavedSchema.safeParse(JSON.parse(raw));
    if (!parsed.success) return null;
    const saved = parsed.data as EditorSaved;
    if (saved.phase === "edit" && !saved.config) return null;
    return saved;
  } catch {
    return null;
  }
}

/** 저장에 성공하면 true */
export function saveEditor(value: EditorSaved): boolean {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function clearEditor(): void {
  try {
    window.localStorage.removeItem(KEY);
  } catch {
    // 지울 수 없어도 다음 저장 때 덮어쓴다
  }
}

/** site.config.json 파일로 내려받는다 */
export function downloadConfig(config: SiteConfig): void {
  const valid = SiteConfigSchema.parse(config);
  const blob = new Blob([JSON.stringify(valid, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "site.config.json";
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
