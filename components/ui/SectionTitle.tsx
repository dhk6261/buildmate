import type { ReactNode } from "react";

type SectionTitleProps = {
  title: ReactNode;
  id?: string;
  eyebrow?: string;
  description?: ReactNode;
  as?: "h1" | "h2" | "h3";
  align?: "left" | "center";
};

/** 섹션 제목 + 보조 설명 */
export function SectionTitle({ title, id, eyebrow, description, as: Tag = "h2", align = "left" }: SectionTitleProps) {
  return (
    <div className={`mb-6 min-w-0 ${align === "center" ? "text-center" : ""}`}>
      {eyebrow && <p className="mb-2 text-sm font-semibold text-brand">{eyebrow}</p>}
      <Tag id={id} className="break-keep text-2xl font-bold text-ink">{title}</Tag>
      {description && <p className="mt-2 break-keep text-base text-muted">{description}</p>}
    </div>
  );
}
