import type { ReactNode } from "react";

/** 본문 공통 폭: 내용 최대 1280px(패딩 제외), 좌우 패딩 16px(모바일)·24px */
export function Container({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`mx-auto box-content max-w-[1280px] px-4 sm:px-6 ${className}`}>{children}</div>;
}
