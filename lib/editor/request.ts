import {
  SCHEMA_VERSION,
  type BuildDesign,
  type BusinessInput,
  type FEATURE_KEYS,
  type SiteConfig,
} from "@/lib/design-schema";
import { contentList, contentText } from "@/lib/design/section-content";
import type { SaveProjectBody } from "@/lib/projects/schema";
import { isHidden, readIndustry } from "@/lib/site/extensions";

/**
 * "빌드메이트에 제작 요청": 에디터 결과를 기존 POST /api/projects 형식으로 바꾼다.
 * 이렇게 하면 저장·중복 방지·내 설계 목록·상세 화면을 그대로 재사용한다.
 * 페이즈는 꾸며 낸 계획이 아니라 시안을 받은 팀이 실제로 할 두 단계(화면 구현, 사진·배포)다.
 */

type FeatureKey = (typeof FEATURE_KEYS)[number];

const isUrl = (v: string) => {
  try {
    return /^https?:$/.test(new URL(v).protocol);
  } catch {
    return false;
  }
};

export function configToProjectBody(config: SiteConfig, requestId: string): SaveProjectBody {
  const sections = config.pages.flatMap((p) => p.sections).filter((s) => !isHidden(s));
  const find = (type: string) => sections.find((s) => s.type === type);
  const { business } = config;

  const menu = find("menu_price");
  const priceItems = menu ? contentList("menu_price", menu.content, "items").filter((i) => i.name).slice(0, 50) : [];
  const sns = find("sns_links");
  const snsUrls = sns ? contentList("sns_links", sns.content, "items").map((i) => i.url).filter(isUrl).slice(0, 5) : [];
  const about = find("about");
  const aboutBody = about ? contentText("about", about.content, "body") : "";

  const features = new Set<FeatureKey>(["inquiry"]);
  if (find("location_map")) features.add("map");
  if (find("gallery")) features.add("gallery_management");
  if (find("notice")) features.add("notice_board");
  if (menu) features.add("menu_management");

  let description = [business.tagline, aboutBody].filter(Boolean).join("\n").slice(0, 1000);
  if (description.length < 10) description = `${business.name} 홈페이지 (에디터에서 직접 만든 시안)`;

  const input: BusinessInput = {
    businessName: business.name.slice(0, 50),
    region: business.region,
    category: readIndustry(config) ?? "other",
    description,
    coreInfo: {
      ...(business.address ? { address: business.address } : {}),
      ...(business.phone ? { phone: business.phone } : {}),
      ...(business.hours ? { hours: business.hours } : {}),
      ...(priceItems.length ? { priceItems: priceItems.map(({ name, price }) => ({ name, price })) } : {}),
      ...(snsUrls.length ? { snsUrls } : {}),
    },
    features: [...features],
    extraRequests: "빌드메이트 에디터에서 사장님이 직접 고른 디자인과 문구입니다. site.config.json 그대로 구현해 주세요.",
    referenceUrls: [],
    designPreference: { primaryColor: config.theme.primaryColor.toUpperCase() },
  };

  const pageIds = config.pages.map((p) => p.id);
  const design: BuildDesign = {
    schemaVersion: SCHEMA_VERSION,
    summary: `${business.name} 홈페이지 기초 디자인. 사장님이 에디터에서 분위기·색·글꼴·구역 순서·문구를 정했습니다.`.slice(0, 300),
    roles: [
      { id: "visitor", label: "방문자", description: "홈페이지를 보는 손님" },
      { id: "owner", label: "사장님", description: "가게 정보와 글을 고치는 주인" },
    ],
    siteConfig: { ...config, pages: config.pages.map((p) => ({ ...p, access: ["visitor", "owner"] })) },
    dataModel: [],
    techStack: { base: "nextjs-typescript-supabase-vercel", modules: [] },
    phases: [
      {
        id: "P1",
        title: "시안대로 화면 만들기",
        goal: "site.config.json의 구역 순서·디자인 변형·색·글꼴·문구를 그대로 화면으로 만든다. 꺼 둔 구역(hidden)은 만들지 않는다.",
        dependsOn: [],
        scope: { pageIds, tableNames: [], modules: [] },
        tasks: [
          "site.config.json을 읽어 구역 순서대로 렌더링한다",
          "theme 값을 CSS 변수로 적용하고 컴포넌트에 색을 직접 쓰지 않는다",
          "375px·1280px에서 가로 스크롤 없이 보이게 한다",
        ],
        outOfScope: ["사장님과 협의하지 않은 구역·문구 추가"],
        doneCriteria: [
          { id: "P1-C1", check: "npm run build와 npx tsc --noEmit 통과", method: "build" },
          { id: "P1-C2", check: "시안과 같은 구역 순서·색·글꼴로 보인다", method: "manual_visual" },
        ],
        riskFocus: ["plan_drift", "placeholder_left"],
      },
      {
        id: "P2",
        title: "사진 넣고 공개하기",
        goal: "사장님께 받은 사진을 사진 자리에 넣고 배포한 뒤 전화·지도 버튼을 확인한다.",
        dependsOn: ["P1"],
        scope: { pageIds: [], tableNames: [], modules: [] },
        tasks: ["사진을 받아 사진 자리(imageUrl)에 넣는다", "Vercel에 배포하고 주소를 사장님께 전달한다"],
        outOfScope: ["결제·회원 기능"],
        doneCriteria: [
          { id: "P2-C1", check: "배포 빌드 통과", method: "build" },
          { id: "P2-C2", check: "배포 주소에서 전화·지도 버튼이 동작한다", method: "manual_flow" },
        ],
        riskFocus: ["env_mismatch", "ops_requirement_missing"],
      },
    ],
  };

  return { id: requestId, input, references: [], design, attempts: 0 };
}
