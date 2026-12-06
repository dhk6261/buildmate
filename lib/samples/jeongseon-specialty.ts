import type { SampleBusiness } from "./site-types";

/** 데모용 샘플: 정선 산나물·잡곡 도매 (가상의 업체) */
export const jeongseonSpecialty: SampleBusiness = {
  industry: "local_specialty",
  business: {
    name: "정선 산들농산",
    region: "정선군",
    tagline: "정선 산골에서 거둔 곤드레와 잡곡을 산지에서 바로",
    address: "강원특별자치도 정선군 정선읍",
    phone: "033-563-2087",
    hours: "평일 08:00 - 18:00",
  },
  headings: {
    about: "정선 농가 스무 곳과 함께합니다",
    menu_price: "도매 상품과 가격",
    notice: "출하 안내",
    faq: "거래 전에 많이 묻는 질문",
    contact: "거래 문의",
    location_map: "작업장 위치",
    cta_banner: "식당·반찬가게 정기 납품 상담",
    gallery: "작업장과 산지",
    hours: "영업시간",
    sns_links: "소식 받아보기",
  },
  content: {
    hero: {
      subheading: "정선 산골에서 거둔 곤드레와 잡곡을 산지에서 바로",
      ctaLabel: "도매 가격 문의",
      ctaHref: "#contact",
      imageUrl: "",
    },
    about: {
      body: "정선읍 주변 농가 스무 곳에서 곤드레, 취나물, 찰옥수수, 수수를 받아 직접 손질하고 포장합니다.\n식당·반찬가게·로컬푸드 매장에 정기 납품하고 있으며, 모든 상품에 생산 농가와 수확일을 적어 보내 드립니다.",
    },
    menu_price: {
      items: [
        { name: "건조 곤드레 1kg", price: "38,000원", description: "10kg 이상 주문 시 kg당 34,000원" },
        { name: "삶은 곤드레 냉동 1kg", price: "16,000원", description: "식당용, 바로 밥 짓기 가능" },
        { name: "정선 찰옥수수 30개", price: "27,000원", description: "7~8월 수확철 한정" },
        { name: "수수·기장 혼합 잡곡 4kg", price: "29,000원", description: "올해 수확, 진공 포장" },
      ],
    },
    notice: {
      source: "notices",
      emptyMessage: "새 출하 안내가 없습니다.",
      items: [
        { title: "햇 곤드레 출하 시작", date: "5월 둘째 주", body: "올해 첫 수확 곤드레를 5월 둘째 주부터 보냅니다. 정기 거래처는 우선 배정합니다." },
        { title: "택배 마감 시간 변경", date: "상시", body: "평일 오후 2시까지 주문하신 건은 당일 출고합니다." },
      ],
    },
    faq: {
      items: [
        { question: "최소 주문 수량이 있나요?", answer: "건조 곤드레는 5kg, 나머지 상품은 상자 단위부터 주문하실 수 있습니다." },
        { question: "세금계산서를 발행해 주나요?", answer: "네, 사업자 거래처에는 매달 말 세금계산서를 발행합니다." },
        { question: "샘플을 받아볼 수 있나요?", answer: "첫 거래 전 식당·매장에는 소량 샘플을 무료로 보내 드립니다." },
      ],
    },
    contact: { phone: "033-563-2087", email: "", hours: "평일 오전 8시 ~ 오후 6시" },
    location_map: {
      address: "강원특별자치도 정선군 정선읍",
      directions: "정선역에서 차로 10분\n화물차 진입 가능",
      parking: "작업장 앞 마당 주차",
    },
    cta_banner: { body: "주문량과 받는 날짜를 알려 주시면 맞춤 견적을 보내 드립니다.", ctaLabel: "견적 요청하기", ctaHref: "#contact" },
    gallery: {
      items: [
        { imageUrl: "", caption: "곤드레 말리는 작업장" },
        { imageUrl: "", caption: "포장과 출고" },
        { imageUrl: "", caption: "정선 산비탈 밭" },
        { imageUrl: "", caption: "잡곡 선별" },
      ],
    },
    hours: { hours: "평일 08:00 - 18:00\n토요일 08:00 - 12:00", closedDays: "일요일, 공휴일" },
    sns_links: { items: [{ label: "네이버 블로그", url: "https://blog.naver.com" }] },
  },
};
