import { z } from "zod";

export const SCHEMA_VERSION = "1.0.0";

export const BUSINESS_CATEGORIES = [
  "restaurant",
  "cafe",
  "lodging",
  "tour_experience",
  "pet",
  "retail",
  "beauty",
  "local_specialty",
  "other",
] as const;

export const GANGWON_REGIONS = [
  "춘천시", "원주시", "강릉시", "동해시", "태백시", "속초시", "삼척시",
  "홍천군", "횡성군", "영월군", "평창군", "정선군", "철원군", "화천군",
  "양구군", "인제군", "고성군", "양양군",
] as const;

export const SECTION_TYPES = [
  "hero",
  "about",
  "menu_price",
  "gallery",
  "hours",
  "location_map",
  "contact",
  "reviews",
  "notice",
  "reservation_form",
  "inquiry_form",
  "faq",
  "sns_links",
  "cta_banner",
] as const;

export const FEATURE_KEYS = [
  "reservation",
  "inquiry",
  "notice_board",
  "menu_management",
  "gallery_management",
  "map",
  "reviews",
  "admin_dashboard",
] as const;

export const OPTIONAL_MODULES = [
  "supabase_auth",
  "supabase_storage",
  "kakao_map",
  "naver_map",
  "resend_email",
] as const;

export const FONT_OPTIONS = ["Pretendard", "Noto Sans KR", "Nanum Myeongjo", "Gowun Dodum"] as const;

export const ROLE_IDS = ["visitor", "member", "owner"] as const;

const slug = z.string().regex(/^[a-z][a-z0-9-]*$/);
const hexColor = z.string().regex(/^#[0-9a-fA-F]{6}$/);

export const BusinessInputSchema = z.object({
  businessName: z.string().min(1).max(50),
  region: z.enum(GANGWON_REGIONS),
  category: z.enum(BUSINESS_CATEGORIES),
  categoryDetail: z.string().max(50).optional(),
  description: z.string().min(10).max(1000),
  coreInfo: z.object({
    address: z.string().optional(),
    phone: z.string().optional(),
    hours: z.string().optional(),
    priceItems: z.array(z.object({ name: z.string(), price: z.string() })).max(50).optional(),
    snsUrls: z.array(z.string().url()).max(5).optional(),
  }),
  features: z.array(z.enum(FEATURE_KEYS)).min(1),
  extraRequests: z.string().max(500).optional(),
  referenceUrls: z.array(z.string().url()).max(3),
  designPreference: z
    .object({
      mood: z.string().max(100).optional(),
      primaryColor: hexColor.optional(),
    })
    .optional(),
});
export type BusinessInput = z.infer<typeof BusinessInputSchema>;

export const ReferenceAnalysisSchema = z.object({
  url: z.string().url(),
  status: z.enum(["ok", "blocked", "js_rendered", "failed"]),
  title: z.string().optional(),
  navItems: z.array(z.string()).max(20),
  detectedSections: z.array(z.enum(SECTION_TYPES)),
  toneKeywords: z.array(z.string()).max(5),
  colorHints: z.array(hexColor).max(5),
  notes: z.string().max(300),
});
export type ReferenceAnalysis = z.infer<typeof ReferenceAnalysisSchema>;

const SectionSchema = z.object({
  id: slug,
  type: z.enum(SECTION_TYPES),
  heading: z.string().max(60),
  content: z.record(z.string(), z.unknown()),
});

const PageSchema = z.object({
  id: slug,
  title: z.string().max(30),
  path: z.string().regex(/^\/[a-z0-9\-\/]*$/),
  access: z.array(z.enum(ROLE_IDS)).min(1),
  showInNav: z.boolean(),
  sections: z.array(SectionSchema).min(1).max(12),
});

export const SiteConfigSchema = z.object({
  business: z.object({
    name: z.string(),
    region: z.enum(GANGWON_REGIONS),
    tagline: z.string().max(60),
    address: z.string().optional(),
    phone: z.string().optional(),
    hours: z.string().optional(),
  }),
  theme: z.object({
    primaryColor: hexColor,
    secondaryColor: hexColor,
    backgroundColor: hexColor,
    textColor: hexColor,
    font: z.enum(FONT_OPTIONS),
    radius: z.enum(["none", "small", "medium", "large"]),
  }),
  pages: z.array(PageSchema).min(1).max(10),
});
export type SiteConfig = z.infer<typeof SiteConfigSchema>;

const ColumnSchema = z.object({
  name: z.string().regex(/^[a-z][a-z0-9_]*$/),
  type: z.enum(["uuid", "text", "integer", "numeric", "boolean", "timestamptz", "date", "jsonb"]),
  required: z.boolean(),
  references: z.string().optional(),
});

const TableSchema = z.object({
  name: z.string().regex(/^[a-z][a-z0-9_]*$/),
  purpose: z.string().max(100),
  columns: z.array(ColumnSchema).min(1),
  readAccess: z.array(z.enum(ROLE_IDS)).min(1),
  writeAccess: z.array(z.enum(ROLE_IDS)).min(1),
});

const DoneCriterionSchema = z.object({
  id: z.string().regex(/^P\d+-C\d+$/),
  check: z.string().max(150),
  method: z.enum(["build", "typecheck", "lint", "manual_visual", "manual_flow"]),
});

const PhaseSchema = z.object({
  id: z.string().regex(/^P\d+$/),
  title: z.string().max(40),
  goal: z.string().max(200),
  dependsOn: z.array(z.string().regex(/^P\d+$/)),
  scope: z.object({
    pageIds: z.array(slug),
    tableNames: z.array(z.string()),
    modules: z.array(z.enum(OPTIONAL_MODULES)),
  }),
  tasks: z.array(z.string().max(200)).min(1).max(10),
  outOfScope: z.array(z.string().max(150)),
  doneCriteria: z.array(DoneCriterionSchema).min(2),
  riskFocus: z.array(
    z.enum(["env_mismatch", "type_error", "placeholder_left", "plan_drift", "ops_requirement_missing"]),
  ),
});

export const BuildDesignSchema = z.object({
  schemaVersion: z.literal(SCHEMA_VERSION),
  summary: z.string().max(300),
  roles: z.array(
    z.object({ id: z.enum(ROLE_IDS), label: z.string(), description: z.string().max(100) }),
  ).min(1),
  siteConfig: SiteConfigSchema,
  dataModel: z.array(TableSchema).max(10),
  techStack: z.object({
    base: z.literal("nextjs-typescript-supabase-vercel"),
    modules: z.array(z.object({ key: z.enum(OPTIONAL_MODULES), reason: z.string().max(100) })),
  }),
  phases: z.array(PhaseSchema).min(2).max(8),
});
export type BuildDesign = z.infer<typeof BuildDesignSchema>;

export const buildDesignJsonSchema = z.toJSONSchema(BuildDesignSchema);

export function validateDesignIntegrity(d: BuildDesign): string[] {
  const errors: string[] = [];
  const pageIds = new Set(d.siteConfig.pages.map((p) => p.id));
  const tableNames = new Set(d.dataModel.map((t) => t.name));
  const roleIds = new Set(d.roles.map((r) => r.id));
  const phaseIds = new Set(d.phases.map((p) => p.id));
  const moduleKeys = new Set(d.techStack.modules.map((m) => m.key));

  const dup = (arr: string[], label: string) => {
    const seen = new Set<string>();
    for (const v of arr) {
      if (seen.has(v)) errors.push(`${label} 중복: ${v}`);
      seen.add(v);
    }
  };
  dup(d.siteConfig.pages.map((p) => p.id), "pageId");
  dup(d.siteConfig.pages.map((p) => p.path), "path");
  dup(d.dataModel.map((t) => t.name), "table");
  dup(d.phases.map((p) => p.id), "phaseId");
  for (const p of d.siteConfig.pages) dup(p.sections.map((s) => `${p.id}/${s.id}`), "sectionId");

  for (const p of d.siteConfig.pages)
    for (const r of p.access) if (!roleIds.has(r)) errors.push(`page ${p.id}: 정의되지 않은 역할 ${r}`);

  for (const t of d.dataModel) {
    for (const r of [...t.readAccess, ...t.writeAccess])
      if (!roleIds.has(r)) errors.push(`table ${t.name}: 정의되지 않은 역할 ${r}`);
    for (const c of t.columns)
      if (c.references && !tableNames.has(c.references.split(".")[0]))
        errors.push(`table ${t.name}.${c.name}: 없는 테이블 참조 ${c.references}`);
  }

  const pageOwner = new Map<string, string>();
  const tableOwner = new Map<string, string>();
  for (const ph of d.phases) {
    for (const dep of ph.dependsOn) {
      if (!phaseIds.has(dep)) errors.push(`${ph.id}: 없는 선행 페이즈 ${dep}`);
      if (Number(dep.slice(1)) >= Number(ph.id.slice(1))) errors.push(`${ph.id}: 선행 페이즈 ${dep} 순서 오류`);
    }
    for (const pid of ph.scope.pageIds) {
      if (!pageIds.has(pid)) errors.push(`${ph.id}: 없는 페이지 ${pid}`);
      if (pageOwner.has(pid)) errors.push(`페이지 ${pid}가 ${pageOwner.get(pid)}와 ${ph.id}에 중복 배정`);
      pageOwner.set(pid, ph.id);
    }
    for (const tn of ph.scope.tableNames) {
      if (!tableNames.has(tn)) errors.push(`${ph.id}: 없는 테이블 ${tn}`);
      if (tableOwner.has(tn)) errors.push(`테이블 ${tn}가 ${tableOwner.get(tn)}와 ${ph.id}에 중복 배정`);
      tableOwner.set(tn, ph.id);
    }
    for (const m of ph.scope.modules)
      if (!moduleKeys.has(m)) errors.push(`${ph.id}: techStack에 없는 모듈 ${m}`);
    for (const c of ph.doneCriteria)
      if (!c.id.startsWith(`${ph.id}-`)) errors.push(`${ph.id}: 완료 조건 ID ${c.id} 접두어 불일치`);
    if (!ph.doneCriteria.some((c) => c.method === "typecheck" || c.method === "build"))
      errors.push(`${ph.id}: 자동 검증(build/typecheck) 완료 조건 없음`);
  }
  for (const pid of pageIds) if (!pageOwner.has(pid)) errors.push(`페이지 ${pid}가 어느 페이즈에도 배정되지 않음`);
  for (const tn of tableNames) if (!tableOwner.has(tn)) errors.push(`테이블 ${tn}가 어느 페이즈에도 배정되지 않음`);

  return errors;
}

const FIXED_RULES = [
  "모든 텍스트·색상·이미지 경로는 site.config.json에서 읽는다. 컴포넌트 안에 하드코딩하지 않는다.",
  "섹션은 components/sections/<type>.tsx 하나에 하나씩 만들고, site.config.json의 sections 배열 순서대로 렌더링한다.",
  "파일 하나는 300줄을 넘기지 않는다.",
  "이번 페이즈 범위 밖의 파일·페이지·테이블은 만들거나 수정하지 않는다.",
  "임시 문구(TODO, Lorem ipsum, 예시 데이터)를 남기지 않는다. 불가피하면 목록으로 보고한다.",
  "환경변수는 .env.example에 키 이름만 추가하고 실제 값은 쓰지 않는다.",
  "질문은 진행이 불가능한 경우에만 한 번에 최대 3개까지 한다.",
];

export function renderPhaseInstruction(d: BuildDesign, phaseId: string): string {
  const ph = d.phases.find((p) => p.id === phaseId);
  if (!ph) throw new Error(`phase ${phaseId} not found`);
  const pages = d.siteConfig.pages.filter((p) => ph.scope.pageIds.includes(p.id));
  const tables = d.dataModel.filter((t) => ph.scope.tableNames.includes(t.name));

  const lines: string[] = [];
  lines.push(`# ${ph.id}. ${ph.title}`, "", `## 목표`, ph.goal, "");
  if (ph.dependsOn.length) lines.push(`## 선행 조건`, `${ph.dependsOn.join(", ")} 완료 상태에서 시작한다.`, "");
  lines.push(`## 기술 스택`, `Next.js(App Router) + TypeScript + Supabase + Vercel`);
  if (ph.scope.modules.length) lines.push(`이번 페이즈 추가 모듈: ${ph.scope.modules.join(", ")}`);
  lines.push("");
  if (pages.length) {
    lines.push(`## 대상 페이지`);
    for (const p of pages)
      lines.push(`- ${p.path} (${p.title}) · 접근: ${p.access.join(", ")} · 섹션: ${p.sections.map((s) => s.type).join(" → ")}`);
    lines.push("");
  }
  if (tables.length) {
    lines.push(`## 대상 테이블`);
    for (const t of tables) {
      lines.push(`- ${t.name}: ${t.purpose} · 읽기 ${t.readAccess.join("/")} · 쓰기 ${t.writeAccess.join("/")} (RLS로 적용)`);
      for (const c of t.columns)
        lines.push(`  - ${c.name} ${c.type}${c.required ? " not null" : ""}${c.references ? ` → ${c.references}` : ""}`);
    }
    lines.push("");
  }
  lines.push(`## 작업`, ...ph.tasks.map((t, i) => `${i + 1}. ${t}`), "");
  if (ph.outOfScope.length) lines.push(`## 하지 말 것`, ...ph.outOfScope.map((t) => `- ${t}`), "");
  lines.push(`## 공통 규칙`, ...FIXED_RULES.map((r) => `- ${r}`), "");
  lines.push(`## 완료 조건`, ...ph.doneCriteria.map((c) => `- [${c.id}] (${c.method}) ${c.check}`), "");
  lines.push(
    `## 마무리 보고`,
    `작업이 끝나면 npm run build와 npx tsc --noEmit 결과를 붙이고, 완료 조건 ID별로 충족 여부를 표로 보고한다. 계획과 달라진 점, 남은 임시 문구, 추가로 필요한 환경변수·운영 설정(인증 콜백 URL, 중복 제출 방지 등)이 있으면 함께 적는다.`,
  );
  return lines.join("\n");
}
