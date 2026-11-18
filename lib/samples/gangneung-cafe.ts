import { SCHEMA_VERSION, type BuildDesign, type BusinessInput } from "../design-schema";

/** 데모용 샘플: 강릉 바닷가 카페 (가상의 업체) */
export const gangneungCafeInput: BusinessInput = {
  businessName: "바다결 카페",
  region: "강릉시",
  category: "cafe",
  categoryDetail: "오션뷰 카페",
  description:
    "강릉 안목해변 앞에 있는 오션뷰 카페입니다. 직접 로스팅한 원두로 내린 커피와 강원도 감자로 만든 감자빵을 판매합니다. 2층 창가 자리에서 바다를 보며 쉬어 갈 수 있습니다.",
  coreInfo: {
    address: "강원특별자치도 강릉시 창해로",
    hours: "매일 10:00 - 21:00",
    priceItems: [
      { name: "아메리카노", price: "5,000원" },
      { name: "카페라떼", price: "5,500원" },
      { name: "바다결 크림라떼", price: "6,500원" },
      { name: "감자빵", price: "4,500원" },
    ],
  },
  features: ["inquiry", "map"],
  extraRequests: "단체 예약이나 대관 문의를 받을 수 있으면 좋겠습니다.",
  referenceUrls: [],
  designPreference: { mood: "밝고 시원한 바다 느낌", primaryColor: "#1e6fa8" },
};

const ALL_VISITORS: BuildDesign["siteConfig"]["pages"][number]["access"] = ["visitor", "owner"];

export const gangneungCafeDesign: BuildDesign = {
  schemaVersion: SCHEMA_VERSION,
  summary:
    "강릉 안목해변 오션뷰 카페의 소개형 웹사이트. 홈·메뉴·오시는 길로 가게를 알리고, 단체·대관 문의를 받아 사장님이 관리 페이지에서 확인한다.",
  roles: [
    { id: "visitor", label: "방문객", description: "사이트를 둘러보고 문의를 남기는 손님" },
    { id: "owner", label: "사장님", description: "로그인해서 접수된 문의를 확인하는 운영자" },
  ],
  siteConfig: {
    business: {
      name: "바다결 카페",
      region: "강릉시",
      tagline: "안목해변 앞, 파도 소리와 함께하는 커피",
      address: "강원특별자치도 강릉시 창해로",
      phone: "",
      hours: "매일 10:00 - 21:00",
    },
    theme: {
      primaryColor: "#1e6fa8",
      secondaryColor: "#f2c879",
      backgroundColor: "#f7fbfd",
      textColor: "#1c2730",
      font: "Pretendard",
      radius: "large",
    },
    pages: [
      {
        id: "home",
        title: "홈",
        path: "/",
        access: ALL_VISITORS,
        showInNav: true,
        sections: [
          {
            id: "hero",
            type: "hero",
            heading: "바다를 마주한 커피 한 잔",
            content: {
              subheading: "안목해변 앞 오션뷰 카페, 바다결",
              ctaLabel: "메뉴 보기",
              ctaHref: "/menu",
              imageUrl: "",
            },
          },
          {
            id: "about",
            type: "about",
            heading: "바다결 카페를 소개합니다",
            content: {
              body: "직접 로스팅한 원두로 내린 커피와 강원도 감자로 만든 감자빵을 판매합니다. 2층 창가 자리에서 바다를 보며 쉬어 갈 수 있습니다.",
            },
          },
          { id: "hours", type: "hours", heading: "영업시간", content: { hours: "매일 10:00 - 21:00", closedDays: "" } },
          {
            id: "cta",
            type: "cta_banner",
            heading: "단체 예약·대관 문의",
            content: { body: "모임이나 행사를 계획하고 계신가요?", ctaLabel: "문의하기", ctaHref: "/contact" },
          },
        ],
      },
      {
        id: "menu",
        title: "메뉴",
        path: "/menu",
        access: ALL_VISITORS,
        showInNav: true,
        sections: [
          {
            id: "menu-list",
            type: "menu_price",
            heading: "메뉴",
            content: {
              items: [
                { name: "아메리카노", price: "5,000원", description: "" },
                { name: "카페라떼", price: "5,500원", description: "" },
                { name: "바다결 크림라떼", price: "6,500원", description: "" },
                { name: "감자빵", price: "4,500원", description: "강원도 감자로 만든 빵" },
              ],
            },
          },
        ],
      },
      {
        id: "location",
        title: "오시는 길",
        path: "/location",
        access: ALL_VISITORS,
        showInNav: true,
        sections: [
          {
            id: "map",
            type: "location_map",
            heading: "오시는 길",
            content: { address: "강원특별자치도 강릉시 창해로", directions: "", parking: "" },
          },
          { id: "contact-info", type: "contact", heading: "연락처", content: { phone: "", hours: "매일 10:00 - 21:00" } },
        ],
      },
      {
        id: "contact",
        title: "문의하기",
        path: "/contact",
        access: ALL_VISITORS,
        showInNav: true,
        sections: [
          {
            id: "inquiry-form",
            type: "inquiry_form",
            heading: "단체 예약·대관 문의",
            content: {
              fields: ["name", "phone", "message"],
              submitLabel: "문의 보내기",
              successMessage: "문의가 접수되었습니다. 확인 후 연락드리겠습니다.",
            },
          },
        ],
      },
      {
        id: "admin-inquiries",
        title: "문의 관리",
        path: "/admin/inquiries",
        access: ["owner"],
        showInNav: false,
        sections: [
          {
            id: "notice",
            type: "notice",
            heading: "접수된 문의",
            content: { source: "inquiries", emptyMessage: "아직 접수된 문의가 없습니다." },
          },
        ],
      },
    ],
  },
  dataModel: [
    {
      name: "inquiries",
      purpose: "방문객이 남긴 단체 예약·대관 문의",
      columns: [
        { name: "id", type: "uuid", required: true },
        { name: "name", type: "text", required: true },
        { name: "phone", type: "text", required: true },
        { name: "message", type: "text", required: true },
        { name: "is_read", type: "boolean", required: true },
        { name: "created_at", type: "timestamptz", required: true },
      ],
      readAccess: ["owner"],
      writeAccess: ["visitor", "owner"],
    },
  ],
  techStack: {
    base: "nextjs-typescript-supabase-vercel",
    modules: [
      { key: "supabase_auth", reason: "사장님만 문의 관리 페이지에 들어갈 수 있도록 로그인이 필요하다" },
      { key: "kakao_map", reason: "오시는 길 페이지에 카페 위치를 지도로 보여준다" },
    ],
  },
  phases: [
    {
      id: "P1",
      title: "공통 레이아웃·테마·홈",
      goal: "site.config.json 기반 테마와 헤더·푸터 레이아웃을 만들고 홈 페이지를 완성한다.",
      dependsOn: [],
      scope: { pageIds: ["home"], tableNames: [], modules: [] },
      tasks: [
        "site.config.json을 만들고 theme 값을 Tailwind 테마 변수로 연결한다.",
        "헤더(내비게이션)와 푸터(주소·영업시간) 공통 레이아웃을 만든다.",
        "hero, about, hours, cta_banner 섹션 컴포넌트를 만들고 홈 페이지에 순서대로 렌더링한다.",
      ],
      outOfScope: ["메뉴·오시는 길·문의 페이지", "Supabase 연결"],
      doneCriteria: [
        { id: "P1-C1", check: "npm run build가 오류 없이 끝난다", method: "build" },
        { id: "P1-C2", check: "홈 화면에 4개 섹션이 순서대로 보이고 모바일 폭에서도 깨지지 않는다", method: "manual_visual" },
      ],
      riskFocus: ["placeholder_left", "type_error"],
    },
    {
      id: "P2",
      title: "메뉴·오시는 길",
      goal: "메뉴 가격표와 카카오맵 지도가 들어간 오시는 길 페이지를 만든다.",
      dependsOn: ["P1"],
      scope: { pageIds: ["menu", "location"], tableNames: [], modules: ["kakao_map"] },
      tasks: [
        "menu_price 섹션으로 메뉴 페이지를 만든다.",
        "location_map 섹션에서 카카오맵 JavaScript SDK로 주소 위치를 표시한다.",
        "카카오맵 키는 NEXT_PUBLIC_KAKAO_MAP_KEY로 받고 .env.example에 키 이름만 추가한다.",
        "contact 섹션으로 연락처·영업시간을 표시한다.",
      ],
      outOfScope: ["문의 폼", "메뉴 관리 기능"],
      doneCriteria: [
        { id: "P2-C1", check: "npx tsc --noEmit가 통과한다", method: "typecheck" },
        { id: "P2-C2", check: "오시는 길 페이지에서 지도가 카페 주소 위치로 표시된다", method: "manual_visual" },
      ],
      riskFocus: ["env_mismatch", "placeholder_left"],
    },
    {
      id: "P3",
      title: "문의 접수·관리",
      goal: "방문객 문의를 inquiries 테이블에 저장하고 사장님이 로그인해 확인하는 기능을 만든다.",
      dependsOn: ["P1"],
      scope: { pageIds: ["contact", "admin-inquiries"], tableNames: ["inquiries"], modules: ["supabase_auth"] },
      tasks: [
        "inquiries 테이블 마이그레이션과 RLS 정책을 작성한다 (방문객은 insert만, 사장님은 select·update).",
        "문의 폼을 만들고 서버 액션에서 입력값을 검증한 뒤 저장한다.",
        "Supabase Auth 이메일 로그인으로 사장님만 /admin/inquiries에 들어오게 한다.",
        "문의 목록을 최신순으로 보여주고 읽음 표시를 할 수 있게 한다.",
      ],
      outOfScope: ["이메일 알림", "회원 가입 기능"],
      doneCriteria: [
        { id: "P3-C1", check: "npm run build가 오류 없이 끝난다", method: "build" },
        { id: "P3-C2", check: "문의를 제출하면 관리 페이지 목록에 나타나고, 로그아웃 상태에서는 관리 페이지에 들어갈 수 없다", method: "manual_flow" },
      ],
      riskFocus: ["ops_requirement_missing", "env_mismatch"],
    },
    {
      id: "P4",
      title: "배포·운영 점검",
      goal: "Vercel에 배포하고 인증 콜백, 폼 중복 제출 방지, 환경변수를 점검한다.",
      dependsOn: ["P2", "P3"],
      scope: { pageIds: [], tableNames: [], modules: [] },
      tasks: [
        "Vercel 프로젝트에 환경변수를 등록하고 .env.example과 빠짐없이 일치하는지 확인한다.",
        "Supabase Auth의 Site URL과 Redirect URL에 배포 도메인을 등록한다.",
        "문의 폼 제출 중 버튼을 비활성화하고 같은 내용의 연속 제출을 서버에서 막는다.",
        "카카오 개발자 콘솔에 배포 도메인을 플랫폼 도메인으로 등록한다.",
      ],
      outOfScope: ["새 페이지·기능 추가"],
      doneCriteria: [
        { id: "P4-C1", check: "Vercel 배포 빌드가 성공한다", method: "build" },
        { id: "P4-C2", check: "배포 주소에서 로그인, 문의 제출, 지도 표시가 모두 동작한다", method: "manual_flow" },
      ],
      riskFocus: ["env_mismatch", "ops_requirement_missing"],
    },
  ],
};
