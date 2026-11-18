import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { z } from "zod";
import { ResultTabs } from "@/components/result/ResultView";
import { SiteHeader } from "@/components/ui/fields";
import { rowToResultData } from "@/lib/projects/schema";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { getCurrentUser } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "저장한 설계 · 빌드메이트" };
export const dynamic = "force-dynamic";

type Props = { params: Promise<{ id: string }> };

export default async function ProjectDetailPage({ params }: Props) {
  const { id } = await params;
  if (!isSupabaseConfigured || !z.uuid().safeParse(id).success) notFound();

  const auth = await getCurrentUser();
  if (!auth) redirect(`/login?next=${encodeURIComponent(`/projects/${id}`)}`);

  // RLS: 남의 프로젝트는 조회 결과가 비어 404가 된다.
  const { data } = await auth.supabase
    .from("projects")
    .select("id, created_at, input, references, design, attempts")
    .eq("id", id)
    .maybeSingle();
  if (!data) notFound();

  const result = rowToResultData(data);
  return (
    <>
      <SiteHeader />
      <main className="mx-auto w-full max-w-4xl px-4 py-8">
        <Link href="/projects" className="mb-4 inline-block text-sm font-semibold text-blue-700 hover:underline">
          ← 내 설계 목록
        </Link>
        {result ? (
          <ResultTabs result={result} />
        ) : (
          <p role="alert" className="rounded-lg bg-red-50 p-4 text-red-700">
            저장된 설계의 형식이 현재 버전과 맞지 않아 표시할 수 없습니다.
          </p>
        )}
      </main>
    </>
  );
}
