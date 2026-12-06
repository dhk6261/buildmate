import type { Metadata } from "next";
import { EditorView } from "@/components/editor/EditorView";

export const metadata: Metadata = { title: "직접 꾸미기 · 빌드메이트" };

export default function EditPage() {
  return (
    <main className="mx-auto box-content max-w-[1280px] px-4 py-8 sm:px-6">
      <EditorView />
    </main>
  );
}
