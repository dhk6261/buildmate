import type { ReactNode } from "react";

export const inputClass =
  "h-10 w-full min-w-0 rounded-lg border border-line bg-surface px-3 py-2 text-base text-ink placeholder:text-muted/70 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20 aria-[invalid=true]:border-danger";

export function ErrorText({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} role="alert" className="mt-1 text-sm text-danger">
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
      <label htmlFor={id} className="mb-1 block text-sm font-semibold text-ink">
        {label}
        {required && <span className="ml-1 text-danger">*</span>}
      </label>
      {hint && <p className="mb-1 text-sm text-muted">{hint}</p>}
      {children}
      <ErrorText id={`${id}-error`} message={error} />
    </div>
  );
}

/** 오류가 있을 때 입력 요소에 붙일 접근성 속성 */
export function errorProps(id: string, error?: string) {
  return error ? { "aria-invalid": true as const, "aria-describedby": `${id}-error` } : {};
}
