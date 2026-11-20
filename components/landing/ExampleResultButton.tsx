"use client";

import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { createExampleResult } from "@/lib/samples/example-result";
import { saveResult } from "@/lib/ui/session";
import { Button, type ButtonSize, type ButtonVariant } from "@/components/ui/Button";

/** 강릉 카페 샘플 설계를 sessionStorage에 넣고 /result로 이동한다. */
export function ExampleResultButton({
  variant = "secondary",
  size = "lg",
  children = "예시 결과 보기",
}: {
  variant?: ButtonVariant;
  size?: ButtonSize;
  children?: ReactNode;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  return (
    <Button
      variant={variant}
      size={size}
      disabled={busy}
      onClick={() => {
        setBusy(true);
        saveResult(createExampleResult());
        router.push("/result");
      }}
    >
      {children}
    </Button>
  );
}
