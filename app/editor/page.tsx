import type { Metadata } from "next";
import { EditorApp } from "@/components/editor/EditorApp";

export const metadata: Metadata = {
  title: "내 가게 홈페이지 만들기 | 빌드메이트",
  description: "업종에 맞는 분위기를 고르고, 색·글꼴·글을 직접 바꿔 우리 가게 홈페이지를 꾸며 보세요.",
};

export default function EditorPage() {
  return <EditorApp />;
}
