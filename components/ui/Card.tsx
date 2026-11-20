import type { ReactNode } from "react";

/** 흰 카드: 테두리 1px, 모서리 12px, 아주 약한 그림자 */
export function Card({ children, className = "", as: Tag = "div" }: { children: ReactNode; className?: string; as?: "div" | "section" | "article" | "li" }) {
  return <Tag className={`min-w-0 rounded-card border border-line bg-surface shadow-card ${className}`}>{children}</Tag>;
}
