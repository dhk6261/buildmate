import Link from "next/link";
import type { ReactNode } from "react";

export const inputClass =
  "w-full min-w-0 rounded-lg border border-slate-300 bg-white px-3 py-2 text-base text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20 aria-[invalid=true]:border-red-500";

export function ErrorText({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} role="alert" className="mt-1 text-sm text-red-600">
      {message}
    </p>
  );
}

type FieldProps = {
  id: string;
  label: string;
  required?: boolean;
  hint?: string;
  error?: string;
  children: ReactNode;
};

/** 라벨·도움말·오류를 함께 보여주는 입력 칸 틀 */
export function Field({ id, label, required, hint, error, children }: FieldProps) {
  return (
    <div className="min-w-0">
      <label htmlFor={id} className="mb-1 block text-sm font-semibold text-slate-800">
        {label}
        {required && <span className="ml-1 text-red-600">*</span>}
      </label>
      {hint && <p className="mb-1 text-sm text-slate-500">{hint}</p>}
      {children}
      <ErrorText id={`${id}-error`} message={error} />
    </div>
  );
}

/** 오류가 있을 때 입력 요소에 붙일 접근성 속성 */
export function errorProps(id: string, error?: string) {
  return error ? { "aria-invalid": true as const, "aria-describedby": `${id}-error` } : {};
}

export function SiteHeader() {
  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-4xl items-center justify-between gap-3 px-4 py-3">
        <Link href="/" className="text-lg font-bold text-slate-900">
          빌드메이트
        </Link>
        <nav className="flex gap-4 text-sm font-semibold text-slate-600">
          <Link href="/new" className="hover:text-slate-900">
            새 설계
          </Link>
          <Link href="/projects" className="hover:text-slate-900">
            내 설계
          </Link>
        </nav>
      </div>
    </header>
  );
}
