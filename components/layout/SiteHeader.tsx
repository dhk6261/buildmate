import Link from "next/link";
import { AuthStatus } from "./AuthStatus";
import { Container } from "./Container";

const NAV = [
  { href: "/editor", label: "홈페이지 만들기", mobile: true },
  // 좁은 화면에서는 공간이 모자라 숨긴다 (첫 화면 본문에 같은 링크가 있다)
  { href: "/new", label: "새 설계", mobile: false },
  { href: "/projects", label: "내 설계", mobile: true },
];

export function SiteHeader() {
  return (
    <header className="border-b border-line bg-surface">
      <Container className="flex h-16 items-center justify-between gap-4">
        <Link href="/" className="flex min-h-11 min-w-0 items-center gap-2">
          <span className="shrink-0 text-lg font-bold text-brand">빌드메이트</span>
          <span className="hidden truncate text-xs text-muted sm:inline">강원 소상공인 홈페이지 설계 도우미</span>
        </Link>
        <nav aria-label="주요 메뉴" className="flex shrink-0 items-center gap-1 sm:gap-2">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`${item.mobile ? "inline-flex" : "hidden sm:inline-flex"} min-h-11 items-center rounded-lg px-2 text-sm font-semibold text-muted hover:bg-canvas hover:text-ink`}
            >
              {item.label}
            </Link>
          ))}
          <AuthStatus />
        </nav>
      </Container>
    </header>
  );
}
