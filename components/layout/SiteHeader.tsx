import Link from "next/link";
import { AuthStatus } from "./AuthStatus";
import { Container } from "./Container";

const NAV = [
  { href: "/edit", label: "직접 꾸미기" },
  { href: "/new", label: "AI 설계" },
  { href: "/projects", label: "내 설계" },
];

export function SiteHeader() {
  return (
    <header className="border-b border-line bg-surface">
      <Container className="flex h-16 items-center justify-between gap-4">
        <Link href="/" className="flex min-w-0 items-baseline gap-2">
          <span className="shrink-0 text-lg font-bold text-brand">빌드메이트</span>
          <span className="hidden truncate text-xs text-muted sm:inline">강원 소상공인 홈페이지 제작 도우미</span>
        </Link>
        <nav aria-label="주요 메뉴" className="flex shrink-0 items-center gap-1 sm:gap-2">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="inline-flex h-8 items-center rounded-lg px-2 text-sm font-semibold text-muted hover:bg-canvas hover:text-ink"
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
