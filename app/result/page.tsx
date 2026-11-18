import type { Metadata } from "next";
import { ResultView } from "@/components/result/ResultView";
import { SiteHeader } from "@/components/ui/fields";

export const metadata: Metadata = { title: "설계 결과 · 빌드메이트" };

export default function ResultPage() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto w-full max-w-4xl px-4 py-8">
        <ResultView />
      </main>
    </>
  );
}
