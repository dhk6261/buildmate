import { NextResponse } from "next/server";
import { SaveProjectSchema } from "@/lib/projects/schema";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { getCurrentUser } from "@/lib/supabase/server";

export const runtime = "nodejs";

const UNIQUE_VIOLATION = "23505";

/** 설계 결과를 저장한다. 같은 id로 다시 요청하면 새 행을 만들지 않고 기존 저장을 알려준다. */
export async function POST(request: Request) {
  if (!isSupabaseConfigured) {
    return NextResponse.json({ error: "저장 기능이 설정되지 않았습니다." }, { status: 503 });
  }
  const auth = await getCurrentUser();
  if (!auth) return NextResponse.json({ error: "로그인이 필요합니다." }, { status: 401 });

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "JSON 본문이 필요합니다." }, { status: 400 });
  }
  const parsed = SaveProjectSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "저장할 설계 형식이 올바르지 않습니다." }, { status: 400 });
  }

  const { id, input, references, design, attempts } = parsed.data;
  const { supabase, user } = auth;
  const { error } = await supabase.from("projects").insert({
    id,
    user_id: user.id,
    business_name: input.businessName,
    input,
    references,
    design,
    schema_version: design.schemaVersion,
    attempts,
  });

  if (!error) return NextResponse.json({ id, duplicate: false }, { status: 201 });

  if (error.code === UNIQUE_VIOLATION) {
    // 같은 결과를 이미 저장한 경우 (중복 클릭, 다른 탭). RLS 때문에 본인 행만 보인다.
    const { data: existing } = await supabase.from("projects").select("id").eq("id", id).maybeSingle();
    if (existing) return NextResponse.json({ id, duplicate: true }, { status: 200 });
    return NextResponse.json({ error: "저장하지 못했습니다. 다시 시도해 주세요." }, { status: 409 });
  }
  return NextResponse.json({ error: "저장하지 못했습니다. 잠시 후 다시 시도해 주세요." }, { status: 500 });
}
