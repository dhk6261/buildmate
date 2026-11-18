/** 브라우저·서버 공용 Supabase 공개 설정. 값이 없으면 저장·로그인 기능을 끈다. */
export const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

/** 로그인 후 돌아갈 경로. 외부 주소로 보내지 않도록 사이트 안 경로만 허용한다. */
export function safeNextPath(next: string | null | undefined, fallback = "/projects"): string {
  if (!next || !next.startsWith("/") || next.startsWith("//") || next.startsWith("/\\")) return fallback;
  return next;
}
