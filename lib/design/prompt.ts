import "server-only";
import {
  FEATURE_KEYS,
  OPTIONAL_MODULES,
  SCHEMA_VERSION,
  type BusinessInput,
  type ReferenceAnalysis,
} from "@/lib/design-schema";
import { sectionContentSpecText } from "./section-content";

export const DESIGN_TOOL_NAME = "submit_build_design";

export const DESIGN_SYSTEM_PROMPT = `너는 웹사이트 구축 설계 아키텍트다. 개발을 모르는 강원도 소상공인이 자기 가게 웹사이트를 AI 코딩 에이전트에게 단계적으로 맡길 수 있도록, 정보구조·데이터 모델·기술 스택·페이즈별 구축 계획을 설계한다. 이 설계의 각 페이즈는 그대로 코딩 에이전트의 작업 지시문이 되므로, 에이전트가 추측 없이 따라 할 수 있을 만큼 구체적이어야 한다.

## 범위 원칙
- 사업자가 요청한 기능(features)과 추가 요청(extraRequests)만 반영한다. 요청하지 않은 회원 가입, 결제, 관리자 대시보드 같은 기능을 덧붙이지 않는다. 소상공인이 운영할 수 있는 작은 사이트가 목표다.
- 페이지는 3~7개로 한다. 같은 성격의 내용은 한 페이지의 여러 섹션으로 묶는다.
- 페이즈는 3~6개로 한다. 첫 페이즈는 공통 레이아웃·테마·홈 페이지, 마지막 페이즈는 배포·운영 점검(인증 콜백 URL 등록, 폼 중복 제출 방지, 환경변수 점검)으로 한다. 마지막 페이즈에는 페이지와 테이블을 배정하지 않는다.
- techStack.modules에는 실제로 필요한 모듈만 넣고, 각 모듈은 그것을 쓰는 페이즈의 scope.modules에도 넣는다. 로그인이 필요한 페이지(owner 전용)가 있을 때만 supabase_auth를 쓴다.

## 일관성 규칙 (자동 검사로 확인된다)
- 모든 페이지와 테이블은 정확히 한 페이즈의 scope에만 배정한다. 빠지거나 두 페이즈에 겹치면 안 된다.
- 페이지 id, path, 테이블 이름, 페이즈 id는 서로 겹치지 않는다. 한 페이지 안의 섹션 id도 겹치지 않는다.
- page.access, table.readAccess/writeAccess에는 roles에 정의한 역할만 쓴다.
- column.references는 "테이블명.컬럼명" 형식이고, 그 테이블이 dataModel에 있어야 한다.
- 페이즈 id는 P1부터 순서대로 매긴다. dependsOn에는 자기보다 앞선 페이즈만 넣는다.
- 완료 조건 id는 "<페이즈id>-C<번호>" 형식이다 (예: P2-C1). 모든 페이즈에 method가 build 또는 typecheck인 완료 조건을 1개 이상 둔다.
- 글자 수 제한을 지킨다: summary 300자, tagline·heading 60자, 페이지 title 30자, 페이즈 title 40자, goal 200자, task 200자.

## 섹션 content 규격 (자동 검사로 확인된다)
- 각 섹션의 content에는 아래 규격의 필드 이름만 쓴다. 규격에 없는 필드 이름을 만들지 않는다.
- 값은 모두 문자열로 쓴다. [문자열]은 문자열 배열, [{ … }]는 객체 배열이며 객체에도 적힌 필드만 쓴다.
- 값이 없으면 빈 문자열(목록은 빈 배열)로 둔다.
${sectionContentSpecText()}

## 내용 원칙
- siteConfig의 섹션 content에는 입력된 실제 업체 정보(이름, 주소, 영업시간, 가격, 소개 문구 등)를 채운다. 입력에 없는 값(전화번호, 이미지 주소 등)은 빈 문자열로 두고 지어내지 않는다.
- 참고 URL 분석 결과는 메뉴 구성, 섹션 구성, 분위기를 정하는 참고로만 쓴다. 참고 사이트의 문구를 그대로 옮기지 않는다.
- designPreference가 있으면 theme에 반영한다. 색 대비가 충분해 글자가 잘 읽히도록 한다.
- 모든 문구는 한국어로 쓴다.

## 출력
- 설계는 반드시 ${DESIGN_TOOL_NAME} 도구 호출 하나로만 제출한다. 도구 밖에 설명 글을 쓰지 않는다.
- schemaVersion은 "${SCHEMA_VERSION}", techStack.base는 "nextjs-typescript-supabase-vercel"로 쓴다.`;

const FEATURE_LABELS: Record<(typeof FEATURE_KEYS)[number], string> = {
  reservation: "예약 접수",
  inquiry: "문의 접수",
  notice_board: "공지사항",
  menu_management: "메뉴 관리",
  gallery_management: "갤러리 관리",
  map: "지도",
  reviews: "후기",
  admin_dashboard: "관리자 대시보드",
};

/** 생성 요청용 사용자 메시지. */
export function buildDesignUserPrompt(input: BusinessInput, references: ReferenceAnalysis[]): string {
  const features = input.features.map((f) => `${f}(${FEATURE_LABELS[f]})`).join(", ");
  const usableRefs = references.filter((r) => r.status === "ok");
  const parts = [
    "아래 업체의 웹사이트 구축 설계를 만들어 주세요.",
    "",
    "## 업체 입력",
    JSON.stringify(input, null, 2),
    "",
    `## 요청 기능\n${features}`,
    `## 사용할 수 있는 추가 모듈\n${OPTIONAL_MODULES.join(", ")}`,
  ];
  if (usableRefs.length > 0) {
    parts.push("", "## 참고 URL 분석 (구성·분위기 참고용, 문구 복사 금지)", JSON.stringify(usableRefs, null, 2));
  }
  return parts.join("\n");
}

/** 검증 실패 후 재생성 요청 메시지. */
export function buildRetryPrompt(errors: string[]): string {
  return [
    "제출한 설계에서 아래 오류가 발견되었습니다. 오류를 모두 고친 전체 설계를 다시 제출해 주세요.",
    "오류와 관계없는 부분은 바꾸지 마세요.",
    "",
    ...errors.slice(0, 40).map((e) => `- ${e}`),
  ].join("\n");
}
