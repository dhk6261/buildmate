import type { Metadata } from "next";
import { NewDesignForm } from "@/components/new/NewDesignForm";
import { SiteHeader } from "@/components/ui/fields";

export const metadata: Metadata = { title: "새 설계 · 빌드메이트" };

export default function NewPage() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto w-full max-w-3xl px-4 py-8">
        <h1 className="mb-2 text-2xl font-bold text-slate-900">홈페이지 설계 시작하기</h1>
        <p className="mb-6 text-slate-600">가게 정보를 알려 주시면 AI가 홈페이지 구축 계획을 만들어 드려요.</p>
        <NewDesignForm />
      </main>
    </>
  );
}
