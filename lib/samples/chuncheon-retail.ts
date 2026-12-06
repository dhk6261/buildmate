import type { SampleBusiness } from "./site-types";

/** 데모용 샘플: 춘천 생활소품 가게 (가상의 업체) */
export const chuncheonRetail: SampleBusiness = {
  industry: "retail",
  business: {
    name: "소양 생활상점",
    region: "춘천시",
    tagline: "강원 작가들이 만든 생활 소품을 파는 동네 가게",
    address: "강원특별자치도 춘천시 소양로",
    phone: "033-254-7731",
    hours: "화-일 11:00 - 20:00",
  },
  headings: {
    menu_price: "요즘 많이 찾는 물건",
    about: "가게 이야기",
    gallery: "가게 둘러보기",
    hours: "여는 시간",
    location_map: "찾아오는 길",
    sns_links: "새 물건 소식",
    contact: "문의",
    faq: "자주 묻는 질문",
    cta_banner: "선물 포장해 드려요",
    notice: "가게 소식",
  },
  content: {
    hero: {
      subheading: "강원 작가들이 만든 생활 소품을 파는 동네 가게",
      ctaLabel: "물건 구경하기",
      ctaHref: "#menu-price",
      imageUrl: "",
    },
    menu_price: {
      items: [
        { name: "소양강 머그컵", price: "18,000원", description: "춘천 도예 공방 수작업" },
        { name: "자작나무 도마", price: "32,000원", description: "인제산 자작나무" },
        { name: "감자 모양 비누 세트", price: "12,000원", description: "선물용 3개입" },
        { name: "춘천 지도 엽서 묶음", price: "6,000원", description: "8장" },
        { name: "린넨 장바구니", price: "15,000원", description: "3가지 색" },
        { name: "닭갈비 냄새 잡는 향초", price: "16,000원", description: "춘천 한정" },
      ],
    },
    about: {
      body: "소양강 근처 골목에서 6년째 문을 열고 있습니다.\n강원도 작가 열두 명의 그릇, 나무 소품, 문구를 직접 골라 들여옵니다.\n동네 단골 손님께는 새 물건이 들어오면 먼저 알려 드립니다.",
    },
    gallery: {
      items: [
        { imageUrl: "", caption: "가게 입구" },
        { imageUrl: "", caption: "그릇 진열대" },
        { imageUrl: "", caption: "나무 소품 코너" },
        { imageUrl: "", caption: "포장 공간" },
        { imageUrl: "", caption: "엽서와 문구" },
        { imageUrl: "", caption: "창가 자리" },
      ],
    },
    hours: { hours: "화-금 11:00 - 20:00\n토-일 11:00 - 21:00", closedDays: "매주 월요일" },
    location_map: {
      address: "강원특별자치도 춘천시 소양로",
      directions: "춘천역에서 걸어서 15분\n소양강 스카이워크 가는 길",
      parking: "가게 앞 공영주차장 이용",
    },
    sns_links: {
      items: [
        { label: "인스타그램", url: "https://www.instagram.com" },
        { label: "카카오톡 채널", url: "https://pf.kakao.com" },
      ],
    },
    contact: { phone: "033-254-7731", email: "", hours: "가게 여는 시간" },
    faq: {
      items: [
        { question: "택배로 받을 수 있나요?", answer: "네, 전화나 카카오톡으로 주문하시면 전국 택배로 보내 드립니다." },
        { question: "단체 선물 주문도 되나요?", answer: "10개 이상은 사흘 전에 알려 주시면 포장까지 준비해 드립니다." },
      ],
    },
    cta_banner: { body: "모든 물건을 무료로 선물 포장해 드립니다.", ctaLabel: "전화로 묻기", ctaHref: "tel:0332547731" },
    notice: { source: "notices", emptyMessage: "새 소식이 없습니다.", items: [] },
  },
};
