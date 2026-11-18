import type { EmailOtpType } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";
import { safeNextPath } from "@/lib/supabase/config";
import { getServerSupabase } from "@/lib/supabase/server";

/**
 * 요청이 들어온 실제 주소(로컬, Vercel 프로덕션·프리뷰 도메인)를 구한다.
 * Vercel 프록시 뒤에서는 x-forwarded-host가 원래 도메인을 담는다.
 */
function requestOrigin(request: NextRequest): string {
  const forwardedHost = request.headers.get("x-forwarded-host");
  if (forwardedHost && process.env.NODE_ENV === "production") {
    const proto = request.headers.get("x-forwarded-proto") ?? "https";
    return `${proto}://${forwardedHost}`;
  }
  return request.nextUrl.origin;
}

/** 매직링크로 돌아온 요청을 받아 로그인 세션을 만든 뒤 원래 가려던 곳으로 보낸다. */
export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const origin = requestOrigin(request);
  const next = safeNextPath(params.get("next"));
  const fail = (reason: string) =>
    NextResponse.redirect(`${origin}/login?error=${reason}&next=${encodeURIComponent(next)}`);

  const supabase = await getServerSupabase();
  if (!supabase) return fail("config");

  const code = params.get("code");
  const tokenHash = params.get("token_hash");
  const type = params.get("type") as EmailOtpType | null;

  if (code) {
    // 기본 매직링크(PKCE): 링크를 요청한 브라우저에 저장된 값과 짝을 맞춘다.
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (error) return fail("link");
  } else if (tokenHash && type) {
    // 이메일 템플릿을 token_hash 방식으로 바꾼 경우
    const { error } = await supabase.auth.verifyOtp({ type, token_hash: tokenHash });
    if (error) return fail("link");
  } else {
    return fail("link");
  }

  return NextResponse.redirect(`${origin}${next}`);
}
