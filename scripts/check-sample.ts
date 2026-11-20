import {
  BuildDesignSchema,
  BusinessInputSchema,
  validateDesignIntegrity,
} from "../lib/design-schema";
import { validateSectionContent } from "../lib/design/section-content";
import { gangneungCafeDesign, gangneungCafeInput } from "../lib/samples/gangneung-cafe";

let failed = false;

const input = BusinessInputSchema.safeParse(gangneungCafeInput);
console.log(`BusinessInputSchema.parse: ${input.success ? "통과" : "실패"}`);
if (!input.success) {
  failed = true;
  for (const issue of input.error.issues) console.log(`  - ${issue.path.join(".")}: ${issue.message}`);
}

const design = BuildDesignSchema.safeParse(gangneungCafeDesign);
console.log(`BuildDesignSchema.parse: ${design.success ? "통과" : "실패"}`);
if (!design.success) {
  failed = true;
  for (const issue of design.error.issues) console.log(`  - ${issue.path.join(".")}: ${issue.message}`);
} else {
  const errors = validateDesignIntegrity(design.data);
  console.log(`validateDesignIntegrity: 오류 ${errors.length}개`);
  for (const e of errors) console.log(`  - ${e}`);
  if (errors.length > 0) failed = true;

  const contentErrors = validateSectionContent(design.data);
  console.log(`validateSectionContent: 오류 ${contentErrors.length}개`);
  for (const e of contentErrors) console.log(`  - ${e}`);
  if (contentErrors.length > 0) failed = true;

  const d = design.data;
  console.log(
    `요약: 페이지 ${d.siteConfig.pages.length}개, 테이블 ${d.dataModel.length}개, 페이즈 ${d.phases.length}개 (${d.phases.map((p) => p.id).join(", ")})`,
  );
}

process.exit(failed ? 1 : 0);
