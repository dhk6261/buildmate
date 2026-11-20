import type {
  BUSINESS_CATEGORIES,
  FEATURE_KEYS,
  OPTIONAL_MODULES,
  ROLE_IDS,
  SECTION_TYPES,
  ReferenceAnalysis,
  BuildDesign,
} from "@/lib/design-schema";

export const CATEGORY_LABELS: Record<(typeof BUSINESS_CATEGORIES)[number], string> = {
  restaurant: "음식점",
  cafe: "카페",
  lodging: "숙박",
  tour_experience: "관광·체험",
  pet: "반려동물",
  retail: "소매점",
  beauty: "미용",
  local_specialty: "지역 특산물",
  other: "기타",
};

export const FEATURE_INFO: Record<(typeof FEATURE_KEYS)[number], { label: string; description: string }> = {
  reservation: { label: "예약 접수", description: "손님이 날짜와 시간을 골라 예약을 남깁니다." },
  inquiry: { label: "문의 접수", description: "손님이 문의를 남기면 사장님이 확인합니다." },
  notice_board: { label: "공지사항", description: "휴무일이나 이벤트 소식을 올립니다." },
  menu_management: { label: "메뉴 관리", description: "메뉴와 가격을 사장님이 직접 고칠 수 있습니다." },
  gallery_management: { label: "사진 관리", description: "가게 사진을 직접 올리고 바꿀 수 있습니다." },
  map: { label: "지도", description: "가게 위치를 지도로 보여줍니다." },
  reviews: { label: "후기", description: "손님 후기를 사이트에 보여줍니다." },
  admin_dashboard: { label: "관리자 화면", description: "예약·문의 등을 한곳에서 관리합니다." },
};

export const SECTION_LABELS: Record<(typeof SECTION_TYPES)[number], string> = {
  hero: "대표 배너",
  about: "소개",
  menu_price: "메뉴·가격",
  gallery: "사진",
  hours: "영업시간",
  location_map: "지도·위치",
  contact: "연락처",
  reviews: "후기",
  notice: "공지·목록",
  reservation_form: "예약 폼",
  inquiry_form: "문의 폼",
  faq: "자주 묻는 질문",
  sns_links: "SNS 링크",
  cta_banner: "행동 유도 배너",
};

export const ROLE_LABELS: Record<(typeof ROLE_IDS)[number], string> = {
  visitor: "방문객",
  member: "회원",
  owner: "사장님",
};

export const MODULE_LABELS: Record<(typeof OPTIONAL_MODULES)[number], string> = {
  supabase_auth: "Supabase 로그인",
  supabase_storage: "Supabase 파일 저장소",
  kakao_map: "카카오맵",
  naver_map: "네이버 지도",
  resend_email: "Resend 이메일 발송",
};

export const METHOD_LABELS: Record<string, string> = {
  build: "빌드",
  typecheck: "타입 검사",
  lint: "린트",
  manual_visual: "화면 확인",
  manual_flow: "동작 확인",
};

export const RADIUS_LABELS: Record<string, string> = {
  none: "각진 모서리",
  small: "살짝 둥근 모서리",
  medium: "둥근 모서리",
  large: "많이 둥근 모서리",
};

export const REFERENCE_STATUS_INFO: Record<ReferenceAnalysis["status"], { label: string; tone: "ok" | "warn" }> = {
  ok: { label: "읽기 성공", tone: "ok" },
  blocked: { label: "사이트가 접근을 막음", tone: "warn" },
  js_rendered: { label: "자동으로 읽을 수 없는 페이지 (앱·SNS 등)", tone: "warn" },
  failed: { label: "읽기 실패", tone: "warn" },
};

export const RISK_LABELS: Record<BuildDesign["phases"][number]["riskFocus"][number], string> = {
  env_mismatch: "환경 불일치",
  type_error: "타입 오류",
  placeholder_left: "임시 문구 남음",
  plan_drift: "계획 이탈",
  ops_requirement_missing: "운영 설정 누락",
};
