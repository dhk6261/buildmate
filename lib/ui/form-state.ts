import { z } from "zod";
import {
  BusinessInputSchema,
  type BUSINESS_CATEGORIES,
  type BusinessInput,
  type FEATURE_KEYS,
  type GANGWON_REGIONS,
} from "@/lib/design-schema";

export type FeatureKey = (typeof FEATURE_KEYS)[number];

/** 입력 폼 상태. 화면 입력을 그대로 담고, 제출할 때 BusinessInput으로 바꾼다. */
export type FormState = {
  businessName: string;
  region: (typeof GANGWON_REGIONS)[number] | "";
  category: (typeof BUSINESS_CATEGORIES)[number] | "";
  categoryDetail: string;
  description: string;
  address: string;
  phone: string;
  hours: string;
  priceItems: { name: string; price: string }[];
  snsUrls: string[];
  features: FeatureKey[];
  extraRequests: string;
  mood: string;
  useColor: boolean;
  primaryColor: string;
  referenceUrls: string[];
};

export type FieldErrors = Record<string, string>;

export const DEFAULT_COLOR = "#1e6fa8";

export const EMPTY_FORM: FormState = {
  businessName: "",
  region: "",
  category: "",
  categoryDetail: "",
  description: "",
  address: "",
  phone: "",
  hours: "",
  priceItems: [],
  snsUrls: [],
  features: [],
  extraRequests: "",
  mood: "",
  useColor: false,
  primaryColor: DEFAULT_COLOR,
  referenceUrls: [""],
};

const opt = (s: string) => (s.trim() === "" ? undefined : s.trim());

/** 폼 상태 → BusinessInput (빈 값은 빼고, 비어 있는 행은 버린다). */
export function toBusinessInput(s: FormState): unknown {
  const priceItems = s.priceItems
    .map((p) => ({ name: p.name.trim(), price: p.price.trim() }))
    .filter((p) => p.name || p.price);
  const snsUrls = s.snsUrls.map((u) => u.trim()).filter(Boolean);
  const mood = opt(s.mood);
  return {
    businessName: s.businessName.trim(),
    region: s.region || undefined,
    category: s.category || undefined,
    categoryDetail: opt(s.categoryDetail),
    description: s.description.trim(),
    coreInfo: {
      address: opt(s.address),
      phone: opt(s.phone),
      hours: opt(s.hours),
      priceItems: priceItems.length ? priceItems : undefined,
      snsUrls: snsUrls.length ? snsUrls : undefined,
    },
    features: s.features,
    extraRequests: opt(s.extraRequests),
    referenceUrls: s.referenceUrls.map((u) => u.trim()).filter(Boolean),
    designPreference:
      mood || s.useColor ? { mood, primaryColor: s.useColor ? s.primaryColor : undefined } : undefined,
  };
}

export function fromBusinessInput(input: BusinessInput): FormState {
  return {
    businessName: input.businessName,
    region: input.region,
    category: input.category,
    categoryDetail: input.categoryDetail ?? "",
    description: input.description,
    address: input.coreInfo.address ?? "",
    phone: input.coreInfo.phone ?? "",
    hours: input.coreInfo.hours ?? "",
    priceItems: input.coreInfo.priceItems?.map((p) => ({ ...p })) ?? [],
    snsUrls: input.coreInfo.snsUrls ? [...input.coreInfo.snsUrls] : [],
    features: [...input.features],
    extraRequests: input.extraRequests ?? "",
    mood: input.designPreference?.mood ?? "",
    useColor: Boolean(input.designPreference?.primaryColor),
    primaryColor: input.designPreference?.primaryColor ?? DEFAULT_COLOR,
    referenceUrls: input.referenceUrls.length ? [...input.referenceUrls] : [""],
  };
}

/** 화면에 보여줄 한국어 오류 메시지 */
function friendlyError(issue: z.core.$ZodRawIssue): string {
  if (issue.input === undefined || issue.input === "") {
    return issue.code === "too_small" && issue.origin === "array" ? "1개 이상 선택해 주세요." : "필수 항목입니다.";
  }
  if (issue.code === "invalid_value") return "목록에서 선택해 주세요.";
  if (issue.code === "invalid_format" && issue.format === "url") return "http:// 또는 https://로 시작하는 주소를 입력해 주세요.";
  if (issue.code === "invalid_format") return "형식이 올바르지 않습니다.";
  if (issue.code === "too_small" && issue.origin === "string") return `${issue.minimum}자 이상 입력해 주세요.`;
  if (issue.code === "too_big" && issue.origin === "string") return `${issue.maximum}자 이하로 입력해 주세요.`;
  if (issue.code === "too_small" && issue.origin === "array") return `${issue.minimum}개 이상 선택해 주세요.`;
  if (issue.code === "too_big" && issue.origin === "array") return `${issue.maximum}개까지만 입력할 수 있습니다.`;
  return "입력값을 확인해 주세요.";
}

export type ValidationResult = { ok: true; input: BusinessInput } | { ok: false; errors: FieldErrors };

/** BusinessInputSchema로 검증하고, 필드 경로별 첫 번째 오류만 남긴다. */
export function validateForm(s: FormState): ValidationResult {
  const parsed = BusinessInputSchema.safeParse(toBusinessInput(s), { error: friendlyError });
  if (parsed.success) return { ok: true, input: parsed.data };

  // 빈 칸을 뺀 목록의 위치를 화면의 원래 칸 위치로 되돌린다.
  const nonEmptyIndexes = (list: string[]) => list.flatMap((v, i) => (v.trim() ? [i] : []));
  const listIndexes: Record<string, number[]> = {
    "coreInfo.snsUrls": nonEmptyIndexes(s.snsUrls),
    referenceUrls: nonEmptyIndexes(s.referenceUrls),
  };
  const errors: FieldErrors = {};
  for (const issue of parsed.error.issues) {
    const path = issue.path.map(String);
    for (const [prefix, indexes] of Object.entries(listIndexes)) {
      const depth = prefix.split(".").length;
      if (path.slice(0, depth).join(".") === prefix && path[depth] !== undefined) {
        path[depth] = String(indexes[Number(path[depth])] ?? path[depth]);
      }
    }
    errors[path.join(".")] ??= issue.message;
  }
  return { ok: false, errors };
}

/** 오류 경로가 몇 번째 단계(0~2)의 필드인지 */
export function stepOfField(path: string): number {
  if (path.startsWith("features") || path.startsWith("extraRequests")) return 1;
  if (path.startsWith("designPreference") || path.startsWith("referenceUrls")) return 2;
  return 0;
}

/** 서버 fieldErrors(경로 → 메시지 배열)를 폼 오류로 바꾼다. */
export function fromServerFieldErrors(fieldErrors: Record<string, string[]>): FieldErrors {
  const errors: FieldErrors = {};
  for (const [key, messages] of Object.entries(fieldErrors)) if (messages[0]) errors[key] = messages[0];
  return errors;
}
