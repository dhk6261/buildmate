import type { SampleBusiness } from "./site-types";

/** 데모용 샘플: 홍천강 물놀이·캠핑 체험 (가상의 업체) */
export const hongcheonTour: SampleBusiness = {
  industry: "tour_experience",
  business: {
    name: "홍천강 물길체험",
    region: "홍천군",
    tagline: "홍천강에서 카누 타고, 강가에서 캠핑하는 하루",
    address: "강원특별자치도 홍천군 서면",
    phone: "033-433-6620",
    hours: "4월 - 10월 09:00 - 18:00",
  },
  headings: {
    menu_price: "체험 프로그램",
    gallery: "체험 사진",
    about: "안전이 먼저입니다",
    faq: "체험 전에 확인하세요",
    location_map: "모이는 곳",
    contact: "예약 문의",
    cta_banner: "단체·학교 체험 받습니다",
    sns_links: "체험 영상 보기",
    hours: "운영 시간",
    notice: "체험 소식",
  },
  content: {
    hero: {
      subheading: "홍천강에서 카누 타고, 강가에서 캠핑하는 하루",
      ctaLabel: "체험 예약하기",
      ctaHref: "#contact",
      imageUrl: "",
    },
    menu_price: {
      items: [
        { name: "카누 체험 (1시간)", price: "1인 25,000원", description: "초등학생 이상, 보호자 동반" },
        { name: "강변 래프팅 (2시간)", price: "1인 40,000원", description: "6명부터 출발" },
        { name: "강가 캠핑 1박", price: "1팀 60,000원", description: "텐트·장작 포함" },
      ],
    },
    gallery: {
      items: [
        { imageUrl: "", caption: "카누 출발 지점" },
        { imageUrl: "", caption: "래프팅" },
        { imageUrl: "", caption: "강가 캠핑장" },
        { imageUrl: "", caption: "저녁 모닥불" },
        { imageUrl: "", caption: "안전 교육" },
      ],
    },
    about: {
      body: "모든 체험은 수상안전 자격을 가진 강사가 함께합니다.\n출발 전 15분 안전 교육을 하고, 구명조끼와 헬멧은 모두 빌려 드립니다.",
    },
    faq: {
      items: [
        { question: "비가 오면 어떻게 되나요?", answer: "강물이 불어나면 체험을 미루고, 원하시면 전액 돌려드립니다." },
        { question: "무엇을 챙겨 가야 하나요?", answer: "젖어도 되는 옷과 갈아입을 옷, 샌들을 챙겨 주세요." },
        { question: "몇 살부터 탈 수 있나요?", answer: "카누는 초등학생부터, 래프팅은 중학생부터 가능합니다." },
      ],
    },
    location_map: {
      address: "강원특별자치도 홍천군 서면",
      directions: "서울양양고속도로 설악IC에서 20분\n체험장 입구 안내판을 따라오세요",
      parking: "체험장 주차장 무료 (버스 가능)",
    },
    contact: { phone: "033-433-6620", email: "", hours: "오전 9시 ~ 오후 6시" },
    cta_banner: { body: "20명 이상 단체는 날짜를 맞춰 따로 운영합니다.", ctaLabel: "단체 문의하기", ctaHref: "#contact" },
    sns_links: {
      items: [
        { label: "유튜브", url: "https://www.youtube.com" },
        { label: "인스타그램", url: "https://www.instagram.com" },
      ],
    },
    hours: { hours: "매일 09:00 - 18:00", closedDays: "11월 - 3월 쉼" },
    notice: { source: "notices", emptyMessage: "새 소식이 없습니다.", items: [] },
  },
};
