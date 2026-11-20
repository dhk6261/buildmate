import type { Metadata } from "next";
import { ResultView } from "@/components/result/ResultView";

export const metadata: Metadata = { title: "설계 결과 · 빌드메이트" };

export default function ResultPage() {
  return (
    <>
      <main className="mx-auto box-content max-w-[1280px] px-4 py-8 sm:px-6">
        <ResultView />
      </main>
    </>
  );
}
