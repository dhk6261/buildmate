import { NextResponse } from "next/server";
import { z } from "zod";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { getCurrentUser } from "@/lib/supabase/server";

export const runtime = "nodejs";

type Context = { params: Promise<{ id: string }> };

/** 본인 프로젝트를 삭제한다. RLS 때문에 남의 프로젝트는 지워지지 않고 404가 된다. */
export async function DELETE(_request: Request, { params }: Context) {
  if (!isSupabaseConfigured) {
    return NextResponse.json({ error: "저장 기능이 설정되지 않았습니다." }, { status: 503 });
  }
  const auth = await getCurrentUser();
  if (!auth) return NextResponse.json({ error: "로그인이 필요합니다." }, { status: 401 });

  const { id } = await params;
  if (!z.uuid().safeParse(id).success) {
    return NextResponse.json({ error: "찾을 수 없는 설계입니다." }, { status: 404 });
  }

  const { data, error } = await auth.supabase.from("projects").delete().eq("id", id).select("id");
  if (error) return NextResponse.json({ error: "삭제하지 못했습니다. 잠시 후 다시 시도해 주세요." }, { status: 500 });
  if (!data || data.length === 0) return NextResponse.json({ error: "찾을 수 없는 설계입니다." }, { status: 404 });
  return NextResponse.json({ id });
}
