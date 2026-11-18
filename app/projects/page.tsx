import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ProjectList } from "@/components/projects/ProjectList";
import { SiteHeader } from "@/components/ui/fields";
import type { ProjectListItem } from "@/lib/projects/schema";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { getCurrentUser } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "내 설계 · 빌드메이트" };
export const dynamic = "force-dynamic";

export default async function ProjectsPage() {
  if (!isSupabaseConfigured) {
    return (
      <>
        <SiteHeader />
        <main className="mx-auto w-full max-w-3xl px-4 py-8">
          <p className="rounded-lg bg-amber-50 p-4 text-amber-900">저장 기능이 아직 설정되지 않았습니다.</p>
        </main>
      </>
    );
  }
  const auth = await getCurrentUser();
  if (!auth) redirect(`/login?next=${encodeURIComponent("/projects")}`);

  const { data, error } = await auth.supabase
    .from("projects")
    .select("id, business_name, created_at")
    .order("created_at", { ascending: false });

  return (
    <>
      <SiteHeader />
      <main className="mx-auto w-full max-w-3xl px-4 py-8">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div className="min-w-0">
            <h1 className="text-2xl font-bold text-slate-900">내 설계</h1>
            <p className="break-all text-sm text-slate-600">{auth.user.email}</p>
          </div>
          <form action="/auth/signout" method="post">
            <button type="submit" className="text-sm font-semibold text-slate-600 hover:underline">
              로그아웃
            </button>
          </form>
        </div>
        {error ? (
          <p role="alert" className="rounded-lg bg-red-50 p-4 text-red-700">
            목록을 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.
          </p>
        ) : (
          <ProjectList initialItems={(data ?? []) as ProjectListItem[]} />
        )}
      </main>
    </>
  );
}
