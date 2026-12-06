import { Clock, Mail, Phone } from "lucide-react";
import { contentText } from "@/lib/design/section-content";
import { readVariant, telHref } from "@/lib/site/extensions";
import { ButtonLink, SectionHeading, SectionShell, type SectionProps } from "../shared";

/** 연락처. buttons: 큰 버튼 / list: 목록 */
export function ContactSection({ section, ctx }: SectionProps) {
  const c = section.content;
  const phone = contentText("contact", c, "phone") || ctx.business.phone || "";
  const email = contentText("contact", c, "email");
  const hours = contentText("contact", c, "hours");
  const tel = telHref(phone);
  const mail = /^[^\s@]+@[^\s@]+$/.test(email) ? `mailto:${email}` : null;
  if (!tel && !mail && !hours) return null;

  if (readVariant("contact", c) === "buttons") {
    return (
      <SectionShell section={section} ctx={ctx}>
        <SectionHeading section={section} />
        <div className="flex flex-col gap-3 @2xl:flex-row @2xl:flex-wrap">
          {tel && (
            <ButtonLink href={tel}>
              <Phone aria-hidden="true" className="size-5" />
              전화하기 {phone}
            </ButtonLink>
          )}
          {mail && (
            <ButtonLink href={mail} tone="outline">
              <Mail aria-hidden="true" className="size-5" />
              메일 보내기
            </ButtonLink>
          )}
        </div>
        {hours && <p className="mt-4 break-keep text-site-muted">연락 가능한 시간: {hours}</p>}
      </SectionShell>
    );
  }

  const rows = [
    tel && { icon: Phone, label: "전화", value: phone, href: tel },
    mail && { icon: Mail, label: "메일", value: email, href: mail },
    hours && { icon: Clock, label: "연락 가능한 시간", value: hours, href: null },
  ].filter((r): r is { icon: typeof Phone; label: string; value: string; href: string | null } => Boolean(r));

  return (
    <SectionShell section={section} ctx={ctx}>
      <SectionHeading section={section} />
      <dl className="max-w-xl divide-y divide-site-line border-y border-site-line">
        {rows.map(({ icon: Icon, label, value, href }) => (
          <div key={label} className="flex min-h-14 items-center gap-3 py-2">
            <Icon aria-hidden="true" className="size-5 shrink-0 text-site-primary" />
            <dt className="w-28 shrink-0 text-sm font-semibold text-site-muted">{label}</dt>
            <dd className="min-w-0 break-all">
              {href ? (
                <a href={href} className="inline-flex min-h-11 items-center font-semibold text-site-primary underline underline-offset-4">
                  {value}
                </a>
              ) : (
                value
              )}
            </dd>
          </div>
        ))}
      </dl>
    </SectionShell>
  );
}
