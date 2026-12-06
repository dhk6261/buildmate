import type { EditorModel } from "@/lib/editor/model-ops";

/**
 * 직접 꾸미기 편집기의 업종별 시작 틀 (데모용 샘플).
 * 업체명·연락처는 예시이며, 사용자가 바로 자기 정보로 바꾸는 것을 전제로 한다.
 */
export type EditorTemplate = { id: string; label: string; description: string; model: EditorModel };

const base = {
  heroTitle: "",
  nav: [],
  introPlaceholder: false,
  backgroundColor: "#ffffff",
  textColor: "#111827",
};

export const EDITOR_TEMPLATES: EditorTemplate[] = [
  {
    id: "pension",
    label: "펜션·숙박",
    description: "객실 요금, 오시는 길, 예약 문의 중심",
    model: {
      ...base,
      name: "숲속쉼터 펜션 (예시)",
      intro: "평창 계곡 옆 독채 펜션입니다. 객실마다 개별 바비큐장이 있습니다.",
      ctaLabel: "예약 문의",
      primaryColor: "#2f6b3a",
      backgroundColor: "#fbfaf5",
      textColor: "#1f2a1f",
      address: "강원특별자치도 평창군 (예시 주소)",
      phone: "033-000-0000",
      hours: "입실 15:00 · 퇴실 11:00",
      priceItems: [
        { name: "2인실 (주중)", price: "90,000원" },
        { name: "2인실 (주말)", price: "120,000원" },
        { name: "4인 독채 (주말)", price: "180,000원" },
      ],
      blocks: [
        { key: "about", kind: "about", content: { heading: "펜션 소개", body: "계곡까지 걸어서 3분. 조용히 쉬어 가는 곳입니다.", items: [], ctaLabel: "" } },
        { key: "menu", kind: "menu", content: { heading: "객실·요금", body: "", items: [], ctaLabel: "" } },
        { key: "gallery", kind: "gallery", content: { heading: "객실 사진", body: "", items: [], ctaLabel: "" } },
        { key: "notice", kind: "notice", content: { heading: "이용 안내", body: "", items: [{ label: "반려동물 동반 불가", detail: "" }, { label: "바비큐 숯·그릴 1회 20,000원", detail: "" }], ctaLabel: "" } },
        { key: "map", kind: "map", content: { heading: "오시는 길", body: "", items: [], ctaLabel: "" } },
        { key: "inquiry", kind: "inquiry", content: { heading: "예약 문의", body: "", items: [], ctaLabel: "" } },
      ],
    },
  },
  {
    id: "retail",
    label: "소매·상점",
    description: "취급 상품, 영업시간, 공지 중심",
    model: {
      ...base,
      name: "춘천 생활잡화점 (예시)",
      intro: "춘천 명동 골목의 생활잡화점입니다. 지역 공방 제품을 함께 소개합니다.",
      ctaLabel: "매장 위치 보기",
      primaryColor: "#c2410c",
      backgroundColor: "#fffbf7",
      textColor: "#1f1a17",
      address: "강원특별자치도 춘천시 (예시 주소)",
      phone: "033-000-0000",
      hours: "매일 10:00 ~ 20:00 (화요일 휴무)",
      priceItems: [
        { name: "수제 도자기 컵", price: "18,000원" },
        { name: "천연 비누 세트", price: "12,000원" },
      ],
      blocks: [
        { key: "about", kind: "about", content: { heading: "가게 소개", body: "강원도 공방 12곳의 제품을 직접 골라 들여옵니다.", items: [], ctaLabel: "" } },
        { key: "notice", kind: "notice", content: { heading: "새 소식", body: "", items: [{ label: "12월 연말 선물 포장 무료", detail: "" }], ctaLabel: "" } },
        { key: "menu", kind: "menu", content: { heading: "대표 상품", body: "", items: [], ctaLabel: "" } },
        { key: "gallery", kind: "gallery", content: { heading: "매장 사진", body: "", items: [], ctaLabel: "" } },
        { key: "map", kind: "map", content: { heading: "찾아오시는 길", body: "", items: [], ctaLabel: "" } },
      ],
    },
  },
  {
    id: "wholesale",
    label: "도매·납품",
    description: "취급 품목, 거래 조건, 거래 문의 중심",
    model: {
      ...base,
      name: "원주 농산물 도매 (예시)",
      intro: "원주·횡성 농가와 직거래하는 농산물 도매업체입니다. 식당·급식 납품을 받습니다.",
      ctaLabel: "거래 문의",
      primaryColor: "#1e5fa8",
      address: "강원특별자치도 원주시 (예시 주소)",
      phone: "033-000-0000",
      hours: "평일 05:00 ~ 14:00",
      priceItems: [
        { name: "감자 (20kg)", price: "시세 문의" },
        { name: "배추 (10kg)", price: "시세 문의" },
      ],
      blocks: [
        { key: "about", kind: "about", content: { heading: "회사 소개", body: "산지 수확 후 24시간 안에 납품하는 것을 원칙으로 합니다.", items: [], ctaLabel: "" } },
        { key: "menu", kind: "menu", content: { heading: "취급 품목", body: "", items: [], ctaLabel: "" } },
        { key: "faq", kind: "faq", content: { heading: "거래 안내", body: "", items: [{ label: "최소 주문량이 있나요?", detail: "품목별 1박스부터 가능합니다." }, { label: "배송 지역은?", detail: "원주·횡성·홍천 당일 배송" }], ctaLabel: "" } },
        { key: "inquiry", kind: "inquiry", content: { heading: "거래 문의", body: "", items: [], ctaLabel: "" } },
        { key: "map", kind: "map", content: { heading: "물류 센터 위치", body: "", items: [], ctaLabel: "" } },
      ],
    },
  },
];
