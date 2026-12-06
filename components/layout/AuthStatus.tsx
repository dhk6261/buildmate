"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { getBrowserSupabase } from "@/lib/supabase/browser";

type AuthState = { status: "loading" } | { status: "signed-out" } | { status: "signed-in"; email: string };

/** 헤더 오른쪽 로그인 상태. 저장 기능이 설정되지 않았으면 아무것도 보여주지 않는다. */
export function AuthStatus() {
  const supabase = getBrowserSupabase();
  const [state, setState] = useState<AuthState>({ status: "loading" });

  useEffect(() => {
    if (!supabase) return;
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      setState(session?.user ? { status: "signed-in", email: session.user.email ?? "" } : { status: "signed-out" });
    });
    return () => data.subscription.unsubscribe();
  }, [supabase]);

  if (!supabase) return null;
  if (state.status === "loading") return <span className="inline-block h-8 w-16" aria-hidden="true" />;

  if (state.status === "signed-out") {
    return (
      <Link
        href="/login"
        className="inline-flex min-h-11 items-center rounded-lg border border-line bg-surface px-3 text-sm font-semibold text-ink hover:bg-canvas"
      >
        로그인
      </Link>
    );
  }

  return (
    <div className="flex min-w-0 items-center gap-2">
      <span className="hidden max-w-[12rem] truncate text-sm text-muted md:inline" title={state.email}>
        {state.email}
      </span>
      <form action="/auth/signout" method="post">
        <button
          type="submit"
          className="inline-flex min-h-11 items-center rounded-lg px-2 text-sm font-semibold text-muted hover:bg-canvas hover:text-ink"
        >
          로그아웃
        </button>
      </form>
    </div>
  );
}
