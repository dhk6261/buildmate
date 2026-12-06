import type { SampleBusiness } from "./site-types";

/** 데모용 샘플: 평창 숲속 펜션 (가상의 업체) */
export const pyeongchangPension: SampleBusiness = {
  industry: "lodging",
  business: {
    name: "솔바람 펜션",
    region: "평창군",
    tagline: "오대산 자락 숲속에서 보내는 조용한 하룻밤",
    address: "강원특별자치도 평창군 진부면",
    phone: "033-335-1024",
    hours: "입실 15:00 · 퇴실 11:00",
  },
  headings: {
    about: "숲이 가까운 작은 펜션",
    gallery: "펜션 둘러보기",
    menu_price: "객실 요금",
    location_map: "오시는 길",
    faq: "자주 묻는 질문",
    contact: "예약 문의",
    cta_banner: "주말 예약은 빨리 마감돼요",
    sns_links: "소식 받아보기",
    hours: "입실·퇴실 안내",
  },
  content: {
    hero: {
      subheading: "오대산 자락 숲속에서 보내는 조용한 하룻밤",
      ctaLabel: "예약 문의하기",
      ctaHref: "#contact",
      imageUrl: "",
    },
    about: {
      body: "객실 다섯 채가 전부인 작은 펜션입니다.\n창문을 열면 바로 전나무 숲이 보이고, 밤에는 별이 잘 보입니다.\n월정사까지 차로 10분, 대관령 양떼목장까지 30분 거리입니다.",
    },
    gallery: {
      items: [
        { imageUrl: "", caption: "전나무 숲이 보이는 2층 객실" },
        { imageUrl: "", caption: "개별 바비큐 테라스" },
        { imageUrl: "", caption: "겨울 눈 덮인 마당" },
        { imageUrl: "", caption: "아침 산책로" },
        { imageUrl: "", caption: "공용 개울가 쉼터" },
      ],
    },
    menu_price: {
      items: [
        { name: "숲속방 (2인)", price: "주중 90,000원 · 주말 120,000원", description: "퀸 침대, 개별 테라스" },
        { name: "별빛방 (4인)", price: "주중 130,000원 · 주말 170,000원", description: "복층, 다락 창으로 별 보기" },
        { name: "가족방 (6인)", price: "주중 180,000원 · 주말 230,000원", description: "방 2개, 주방 따로" },
        { name: "바비큐 세트", price: "20,000원", description: "숯·그릴 대여 (고기는 따로 준비)" },
      ],
    },
    hours: { hours: "입실 15:00 이후\n퇴실 11:00 이전", closedDays: "연중무휴" },
    location_map: {
      address: "강원특별자치도 평창군 진부면",
      directions: "진부IC에서 오대산 방향으로 15분\n진부시외버스터미널에서 픽업 가능 (미리 연락 주세요)",
      parking: "객실마다 1대 무료",
    },
    contact: { phone: "033-335-1024", email: "", hours: "오전 9시 ~ 오후 9시" },
    faq: {
      items: [
        { question: "반려동물과 함께 묵을 수 있나요?", answer: "소형견 1마리까지 가족방에서만 가능합니다. 미리 알려 주세요." },
        { question: "예약을 취소하면 환불되나요?", answer: "입실 7일 전까지는 전액, 3일 전까지는 절반을 돌려드립니다." },
        { question: "겨울에 차로 올라갈 수 있나요?", answer: "진입로 제설을 매일 합니다. 눈이 많이 온 날은 터미널 픽업을 이용해 주세요." },
      ],
    },
    cta_banner: { body: "전화나 문자로 원하는 날짜를 알려 주시면 바로 확인해 드립니다.", ctaLabel: "예약 문의하기", ctaHref: "#contact" },
    sns_links: {
      items: [
        { label: "인스타그램", url: "https://www.instagram.com" },
        { label: "네이버 블로그", url: "https://blog.naver.com" },
      ],
    },
    notice: { source: "notices", emptyMessage: "새 소식이 없습니다.", items: [] },
  },
};
