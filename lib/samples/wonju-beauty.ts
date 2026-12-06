import type { SampleBusiness } from "./site-types";

/** 데모용 샘플: 원주 헤어·네일 살롱 (가상의 업체) */
export const wonjuBeauty: SampleBusiness = {
  industry: "beauty",
  business: {
    name: "단정 살롱",
    region: "원주시",
    tagline: "예약제로 한 분씩, 꼼꼼하게 다듬는 동네 살롱",
    address: "강원특별자치도 원주시 단계동",
    phone: "033-742-3150",
    hours: "화-토 10:00 - 19:00",
  },
  headings: {
    about: "한 분께만 집중합니다",
    menu_price: "시술 가격",
    gallery: "작업 사진",
    hours: "영업시간",
    location_map: "오시는 길",
    contact: "예약하기",
    sns_links: "작업 사진 더 보기",
    faq: "자주 묻는 질문",
    cta_banner: "처음 오시는 분께",
    notice: "살롱 소식",
  },
  content: {
    hero: {
      subheading: "예약제로 한 분씩, 꼼꼼하게 다듬는 동네 살롱",
      ctaLabel: "예약 전화하기",
      ctaHref: "tel:0337423150",
      imageUrl: "",
    },
    about: {
      body: "원장 한 명이 운영하는 1인 살롱입니다.\n예약한 시간에는 다른 손님을 받지 않아 기다리지 않고 편하게 상담하실 수 있습니다.",
    },
    menu_price: {
      items: [
        { name: "커트", price: "20,000원", description: "샴푸·드라이 포함" },
        { name: "펌", price: "70,000원부터", description: "기장에 따라 달라요" },
        { name: "뿌리 염색", price: "45,000원", description: "" },
        { name: "젤 네일 기본", price: "40,000원", description: "손톱 정리 포함" },
      ],
    },
    gallery: {
      items: [
        { imageUrl: "", caption: "단발 커트" },
        { imageUrl: "", caption: "자연스러운 펌" },
        { imageUrl: "", caption: "봄 네일" },
        { imageUrl: "", caption: "살롱 내부" },
      ],
    },
    hours: { hours: "화-금 10:00 - 19:00\n토 10:00 - 17:00", closedDays: "일요일, 월요일" },
    location_map: {
      address: "강원특별자치도 원주시 단계동",
      directions: "원주시외버스터미널에서 걸어서 7분\n건물 2층",
      parking: "건물 뒤 주차장 1시간 무료",
    },
    contact: { phone: "033-742-3150", email: "", hours: "영업시간 중 전화, 그 외 문자" },
    sns_links: { items: [{ label: "인스타그램", url: "https://www.instagram.com" }] },
    faq: {
      items: [{ question: "당일 예약도 되나요?", answer: "빈 시간이 있으면 가능합니다. 전화로 먼저 확인해 주세요." }],
    },
    cta_banner: { body: "첫 방문은 두피 상담을 무료로 해 드립니다.", ctaLabel: "예약 전화하기", ctaHref: "tel:0337423150" },
    notice: { source: "notices", emptyMessage: "새 소식이 없습니다.", items: [] },
  },
};
