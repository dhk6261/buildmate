import type { Metadata } from "next";
import { LoginForm } from "@/components/auth/LoginForm";
import { SiteHeader } from "@/components/ui/fields";
import { safeNextPath } from "@/lib/supabase/config";

export const metadata: Metadata = { title: "로그인 · 빌드메이트" };

type Props = { searchParams: Promise<{ next?: string; error?: string }> };

export default async function LoginPage({ searchParams }: Props) {
  const { next, error } = await searchParams;
  return (
    <>
      <SiteHeader />
      <main className="mx-auto w-full max-w-md px-4 py-10">
        <h1 className="mb-2 text-2xl font-bold text-slate-900">로그인</h1>
        <p className="mb-6 text-slate-600">설계를 저장하고 나중에 다시 보려면 로그인해 주세요.</p>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
          <LoginForm next={safeNextPath(next)} initialError={error} />
        </div>
      </main>
    </>
  );
}
