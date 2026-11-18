"use client";

import { useState } from "react";
import { z } from "zod";
import { getBrowserSupabase } from "@/lib/supabase/browser";
import { Field, errorProps, inputClass } from "@/components/ui/fields";

const ERROR_MESSAGES: Record<string, string> = {
  link: "로그인 링크가 만료되었거나 올바르지 않습니다. 링크를 요청한 브라우저에서 열었는지 확인하고 다시 요청해 주세요.",
  config: "로그인 기능이 설정되지 않았습니다.",
};

type Status = { kind: "idle" } | { kind: "sending" } | { kind: "sent"; email: string } | { kind: "error"; message: string };

export function LoginForm({ next, initialError }: { next: string; initialError?: string }) {
  const supabase = getBrowserSupabase();
  const [email, setEmail] = useState("");
  const [fieldError, setFieldError] = useState<string>();
  const [status, setStatus] = useState<Status>(
    initialError ? { kind: "error", message: ERROR_MESSAGES[initialError] ?? ERROR_MESSAGES.link } : { kind: "idle" },
  );

  if (!supabase) {
    return (
      <p className="rounded-lg bg-amber-50 p-4 text-amber-900">
        로그인 기능이 아직 설정되지 않았습니다. 관리자가 Supabase 환경변수를 등록하면 사용할 수 있습니다.
      </p>
    );
  }

  if (status.kind === "sent") {
    return (
      <div className="space-y-3">
        <p className="rounded-lg bg-green-50 p-4 text-green-900">
          <strong className="break-all">{status.email}</strong>로 로그인 링크를 보냈습니다. 메일함에서 링크를 눌러 주세요.
        </p>
        <p className="text-sm text-slate-600">
          링크는 지금 사용 중인 브라우저에서 열어야 로그인됩니다. 메일이 오지 않으면 스팸함을 확인해 주세요.
        </p>
        <button
          type="button"
          className="text-sm font-semibold text-blue-700 hover:underline"
          onClick={() => setStatus({ kind: "idle" })}
        >
          다른 이메일로 다시 보내기
        </button>
      </div>
    );
  }

  const submit = async () => {
    if (status.kind === "sending") return;
    const parsed = z.email().safeParse(email.trim());
    if (!parsed.success) {
      setFieldError("올바른 이메일 주소를 입력해 주세요.");
      return;
    }
    setFieldError(undefined);
    setStatus({ kind: "sending" });
    const emailRedirectTo = `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}`;
    const { error } = await supabase.auth.signInWithOtp({ email: parsed.data, options: { emailRedirectTo } });
    if (error) {
      const message =
        error.status === 429
          ? "메일 발송 한도를 넘었습니다. 잠시 후 다시 시도해 주세요."
          : "로그인 링크를 보내지 못했습니다. 잠시 후 다시 시도해 주세요.";
      setStatus({ kind: "error", message });
      return;
    }
    setStatus({ kind: "sent", email: parsed.data });
  };

  return (
    <form
      noValidate
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        void submit();
      }}
    >
      {status.kind === "error" && (
        <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
          {status.message}
        </p>
      )}
      <Field id="email" label="이메일" hint="비밀번호 없이 메일로 받은 링크를 눌러 로그인합니다." error={fieldError}>
        <input
          id="email"
          type="email"
          autoComplete="email"
          className={inputClass}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          {...errorProps("email", fieldError)}
        />
      </Field>
      <button
        type="submit"
        disabled={status.kind === "sending"}
        className="w-full rounded-lg bg-blue-600 px-4 py-2 font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {status.kind === "sending" ? "보내는 중…" : "로그인 링크 받기"}
      </button>
    </form>
  );
}
