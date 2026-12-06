# 디자인 결정 기록

ui-ux-pro-max 스킬(`scripts/search.py`) 검색 결과를 근거로 정한 디자인 값을 남긴다.
형식: **검색어 → 채택한 값 → 이유**. 프리셋 실제 값은 `lib/presets/index.ts`, 검사는 `npm run check:presets`.

## 공통 규칙 (D0)

| 항목 | 규칙 | 근거 |
|---|---|---|
| 테마 색 4개 | 스킬 결과의 Primary → 대표색, **Accent/CTA → 보조색**, Background → 바탕색, Foreground → 글씨색 | 보조색은 버튼·배지처럼 눈에 띄어야 하는 자리에 쓰므로 스킬의 CTA 색이 맞다. 예외 2건은 아래 업종별 표에 적음 |
| 대비 기준 | 본문 글씨/바탕, 대표색 글씨/바탕, 대표색 버튼 위 글씨, 보조색 버튼 위 글씨 4조합 모두 4.5:1 이상 | `"contrast text readability" --domain ux` → Color Contrast: "Minimum 4.5:1 ratio for normal text" (Severity High) |
| 대비 보정 | 미달 색은 색조를 유지한 채 4.5:1이 될 때까지 어둡게 (`lib/theme/contrast.ts`의 `adjustForContrast`) | 스킬도 같은 방식으로 Accent를 보정해 결과에 "[Accent adjusted from …]"로 표시한다. D2 에디터의 "자동 보정" 버튼도 같은 함수를 쓴다 |
| 버튼 글씨색 | 채운 색마다 흰색·검은색 중 대비가 큰 쪽을 자동 선택 (`onColor`) | 스킬 결과의 On Primary/On Accent가 색마다 흰/검으로 갈리는 것과 같은 판단 |
| 누르는 영역 | 44px 이상 | `"touch target size" --domain ux` → 웹 최소는 24px(WCAG 2.2)이지만 프로젝트 규칙(44px)이 더 엄격하므로 44px 유지 |
| 폼 | 입력칸마다 보이는 라벨, 제출 후 로딩→완료 표시 | `"booking form mobile" --domain ux` → Form Labels, Submit Feedback (High) |
| 금지 패턴 | 보라색 그라디언트, 반투명 유리 효과, 흐르는 그라디언트 배경 | CLAUDE.md 디자인 규칙. 스킬이 Liquid Glass·Aurora UI 스타일을 추천한 프리셋도 단색 블록으로 바꾼다 |

## 검색 품질 확인

스킬 지침(결과의 업종 분류가 맞는지 확인하고, 어긋나면 한 번 좁혀 재검색)에 따라 확인했다.

| 처음 검색어 | 처음 매칭 | 재검색어 | 재검색 매칭 | 처리 |
|---|---|---|---|---|
| countryside pension guesthouse booking, nature, calm | General (업종 매칭 없음, 색은 Plant Care Tracker) | hotel hospitality countryside guesthouse, nature calm | Hotel/Hospitality | 재검색 결과는 `lodging-premium`과 같아서, `lodging-forest`는 색 전용 검색 `"eco nature sustainable green" --domain color`에서 다시 나온 Plant Care Tracker 팔레트를 채택 |
| nail hair salon, modern, chic | General (색은 SaaS) | beauty salon hair nail, modern chic | Beauty/Spa (beauty-soft와 같음) | `"spa wellness neutral calm" --domain color` → Yoga & Stretching Guide 팔레트 채택. 스타일은 처음 검색의 Minimalism & Swiss Style (업종 무관 스타일이라 그대로 씀) |
| outdoor experience tour booking, energetic | Coworking Space (업종 오매칭) | travel tourism outdoor activity booking, energetic | Travel/Tourism (tour-sky와 같음) | `"local events community" --domain color` → Local Events & Discovery 팔레트 채택. 스타일 Vibrant & Block-based는 "energetic" 키워드와 맞아 유지 |

## 업종별 결정

### 펜션·숙박 (lodging)

| 프리셋 | 검색어 | 채택한 값 | 이유 |
|---|---|---|---|
| lodging-forest 숲속 쉼터 | countryside pension guesthouse booking, nature, calm / eco nature sustainable green (색) | 대표 #15803D, 보조 #D97706, 바탕 #F0FDF4, 글씨 #0F172A, 모서리 small, 스타일 Minimalism & Swiss | "Nature green + sun yellow". 펜션 사진이 주인공이라 장식이 적은 미니멀 스타일. 스타일 효과가 "sharp shadows if any"라 모서리는 작게 |
| lodging-premium 단정한 고급 스테이 | cozy hotel boutique lodging, warm, emotional | 대표 #1E3A8A, 보조 #A16207, 바탕 #F8FAFC, 글씨 #1E40AF, 모서리 medium | Hotel/Hospitality 매칭 "Luxury navy + gold service". 스타일 Liquid Glass는 반투명 효과 대신 단색 바탕으로 적용. 주의사항 "Poor photos + Complex booking" |

글꼴: Lora/Raleway(calm, natural, organic) → **Gowun Dodum** (부드럽고 차분한 한글 고딕, 자연스러운 분위기). Playfair Display SC/Karla(elegant hospitality) → **Nanum Myeongjo** (세리프 성격의 한글 명조).

### 소매 (retail)

| 프리셋 | 검색어 | 채택한 값 | 이유 |
|---|---|---|---|
| retail-friendly 밝은 동네 가게 | local retail shop product showcase, friendly | 대표 **#04835B** (스킬 #059669 보정), 보조 #EA580C, 바탕 #ECFDF5, 글씨 #064E3B, 모서리 medium | E-commerce 매칭 "Success green + urgency orange". #059669는 바탕 위 글씨 대비 3.58:1이라 4.53:1로 보정. 패턴 Feature-Rich Showcase → 상품 가격표를 둘째 구역에 |
| retail-boutique 단정한 편집숍 | lifestyle boutique store, minimal, elegant | 대표 #1C1917, 보조 #A16207, 바탕 #FAFAF9, 글씨 #0C0A09, 모서리 none | E-commerce Luxury 매칭 "Premium dark + gold accent". 주의사항 "Vibrant & Block-based + Playful colors" 회피 → 각진 모서리 |

글꼴: Rubik/Nunito Sans(clean shopping) → **Pretendard** (깔끔한 한글 고딕, 가격 숫자 가독성). Cormorant/Montserrat(luxury, refined) → **Nanum Myeongjo**.

### 도매·지역특산물 (local_specialty)

| 프리셋 | 검색어 | 채택한 값 | 이유 |
|---|---|---|---|
| specialty-trust 믿음직한 산지 직송 | regional specialty food wholesale B2B, trustworthy | 대표 #0F172A, 보조 #0369A1, 바탕 #F8FAFC, 글씨 #020617, 모서리 small | B2B Service 매칭 "Professional navy + blue CTA", 스타일 Accessible & Ethical, 패턴 Trust & Authority + Conversion → 공지(인증·출하 안내) 구역 포함. 주의사항 "Hidden credentials + AI purple/pink gradients" |
| specialty-harvest 정겨운 산지 장터 | organic farm produce market, natural, traditional / bakery handmade warm (색) | 대표 #92400E, 보조 **#B45309**, 바탕 #FEF3C7, 글씨 #78350F, 모서리 large | 처음 검색의 Agriculture/Farm Tech 팔레트(#15803D)는 lodging-forest와 대표색이 같아 고르는 의미가 없어서, 흙빛 계열 Bakery/Cafe 팔레트 채택. 이 팔레트는 Accent가 대표색과 같아 **보조색은 Secondary 사용**. 스타일 Organic Biophilic의 "Rounded corners (16-24px)" → 모서리 large |

글꼴: EB Garamond/Lato(trustworthy, formal) → **Noto Sans KR**. 명조가 성격상 가깝지만 규격·가격 정보가 많은 B2B 화면이라 본문 가독성을 우선했다. Lora/Raleway(natural, organic) → **Gowun Dodum**.

### 뷰티 (beauty)

| 프리셋 | 검색어 | 채택한 값 | 이유 |
|---|---|---|---|
| beauty-soft 부드러운 분홍 | beauty salon small business, clean, soft | 대표 **#C23B7D** (스킬 #EC4899 보정), 보조 **#F9A8D4**, 바탕 #FDF2F8, 글씨 #831843, 모서리 large | Beauty/Spa/Wellness 매칭 "Soft pink + lavender". #EC4899는 바탕 위 대비 3.23:1 → 4.56:1로 보정. Accent가 보라(#8B5CF6)라 CLAUDE.md 금지 패턴에 가까워 **보조색은 Secondary 사용**. 스타일 Soft UI Evolution → 모서리 large |
| beauty-clean 깔끔한 모던 살롱 | nail hair salon, modern, chic / spa wellness neutral calm (색) | 대표 **#69707D** (스킬 #6B7280 보정), 보조 #0891B2, 바탕 #F5F5F0, 글씨 #0F172A, 모서리 small | Yoga & Stretching Guide "Sage neutral + calm teal". #6B7280 대비 4.42:1 → 4.56:1. 스타일 Minimalism & Swiss |

글꼴: Playfair Display/Inter(elegant, luxury) → **Nanum Myeongjo**. Outfit/Work Sans(geometric, modern) → **Pretendard**.

### 체험·관광 (tour_experience)

| 프리셋 | 검색어 | 채택한 값 | 이유 |
|---|---|---|---|
| tour-active 활기찬 체험 | outdoor experience tour booking, energetic / local events community (색) | 대표 **#C54A0A** (스킬 #EA580C 보정), 보조 #2563EB, 바탕 #FFF7ED, 글씨 #0F172A, 모서리 small | "Event orange + map blue". #EA580C 대비 3.35:1 → 4.54:1. 스타일 Vibrant & Block-based 효과 "Large sections (48px+ gaps), large type" |
| tour-sky 맑은 하늘 여행 | travel tourism agency, adventure, nature | 대표 **#0A78AA** (스킬 #0EA5E9 보정), 보조 #EA580C, 바탕 #F0F9FF, 글씨 #0C4A6E, 모서리 medium | Travel/Tourism Agency 매칭 "Sky blue + adventure orange". #0EA5E9 대비 2.60:1 → 4.60:1. 스타일 Aurora UI의 흐르는 그라디언트는 금지 패턴이라 단색 블록으로 대신. 주의사항 "Generic photos + Complex booking" |

글꼴: Inter/Playfair Display(bold, poster) → **Pretendard**. Noto Sans Thai(modern, readable, multilingual) → **Noto Sans KR** (같은 Noto 계열의 한글판).

## 구역 변형 (D1에서 구현)

구역 종류마다 변형 2개를 `lib/presets/types.ts`의 `SECTION_VARIANTS`에 정했다. 변형 이름은 에디터에 그대로 보이므로 쉬운 말로 썼다. 추천 구역 순서는 스킬 결과의 랜딩 패턴(Hero + Features + CTA, Feature-Rich Showcase, Trust & Authority + Conversion 등)을 따라 첫 구역을 항상 hero로 두고, 주 버튼이 있는 구역(cta_banner 또는 contact)을 끝쪽에 두었다.
