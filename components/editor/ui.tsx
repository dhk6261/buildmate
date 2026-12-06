import type { InputHTMLAttributes, ReactNode, TextareaHTMLAttributes } from "react";
import { errorProps, Field } from "@/components/ui/fields";

/**
 * 에디터 전용 입력 부품. 누르는 영역은 모두 44px 이상(h-11), 라벨은 항상 보이게 둔다.
 */

const base =
  "w-full min-w-0 rounded-lg border border-line bg-surface px-3 text-base text-ink placeholder:text-muted focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20 aria-[invalid=true]:border-danger";

export const editorInputClass = `${base} h-11`;
export const editorTextareaClass = `${base} min-h-24 py-2 leading-relaxed`;

export function TextInput({
  id,
  label,
  hint,
  error,
  required,
  ...rest
}: { id: string; label: string; hint?: string; error?: string; required?: boolean } & Omit<InputHTMLAttributes<HTMLInputElement>, "id">) {
  return (
    <Field id={id} label={label} hint={hint} error={error} required={required}>
      <input id={id} className={editorInputClass} aria-required={required || undefined} {...errorProps(id, error)} {...rest} />
    </Field>
  );
}

export function TextArea({
  id,
  label,
  hint,
  error,
  ...rest
}: { id: string; label: string; hint?: string; error?: string } & Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, "id">) {
  return (
    <Field id={id} label={label} hint={hint} error={error}>
      <textarea id={id} className={editorTextareaClass} {...errorProps(id, error)} {...rest} />
    </Field>
  );
}

const btn =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-4 text-base font-semibold transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none";

export const editorButton = {
  primary: `${btn} bg-brand text-white hover:bg-brand-hover`,
  secondary: `${btn} border border-line bg-surface text-ink hover:bg-canvas`,
  ghost: `${btn} text-brand hover:bg-brand-soft`,
  danger: `${btn} border border-line bg-surface text-danger hover:bg-canvas`,
  /** 아이콘만 있는 버튼 (44×44) */
  icon: "inline-flex size-11 shrink-0 items-center justify-center rounded-lg border border-line bg-surface text-ink hover:bg-canvas focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand disabled:cursor-not-allowed disabled:opacity-40",
} as const;

/** 여러 개 중 하나를 고르는 버튼 묶음 (탭·보기 전환) */
export function Segmented<T extends string>({
  label,
  options,
  value,
  onChange,
  className = "",
}: {
  label: string;
  options: { id: T; label: ReactNode }[];
  value: T;
  onChange: (v: T) => void;
  className?: string;
}) {
  return (
    <div role="radiogroup" aria-label={label} className={`inline-flex rounded-lg border border-line bg-canvas p-1 ${className}`}>
      {options.map((o) => (
        <button
          key={o.id}
          type="button"
          role="radio"
          aria-checked={value === o.id}
          onClick={() => onChange(o.id)}
          className={`inline-flex min-h-11 flex-1 items-center justify-center gap-1 rounded-md px-3 py-1 text-center text-sm font-semibold break-keep focus-visible:outline-2 focus-visible:outline-brand ${
            value === o.id ? "bg-surface text-brand shadow-card" : "text-muted hover:text-ink"
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
