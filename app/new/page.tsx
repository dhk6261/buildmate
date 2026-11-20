import type { Metadata } from "next";
import { NewDesignForm } from "@/components/new/NewDesignForm";
import { Container } from "@/components/layout/Container";

export const metadata: Metadata = { title: "새 설계 · 빌드메이트" };

export default function NewPage() {
  return (
    <main>
      <Container className="py-8">
        <h1 className="text-2xl font-bold text-ink">홈페이지 설계 시작하기</h1>
        <p className="mb-6 mt-1 text-muted">가게 정보를 알려 주시면 오른쪽 미리보기가 바로 바뀌고, AI가 구축 계획을 만들어 드려요.</p>
        <NewDesignForm />
      </Container>
    </main>
  );
}
