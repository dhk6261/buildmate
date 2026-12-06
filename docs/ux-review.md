# D3 디자인·UX 검수

기준: ui-ux-pro-max 스킬 `data/ux-guidelines.csv`의 Accessibility·Touch·Responsive·Layout·Forms·Performance 항목 중 웹/전체 플랫폼 대상 High 이상 + 이 서비스에 해당하는 Medium.
대상 화면: `/`(랜딩), `/editor`(시작 1~3단계, 오류 상태, 편집 탭 4개, 휴대폰 미리보기), `/preview`(목록, 프리셋 상세).
방법: 운영 빌드(`next start`)를 Playwright로 375px·1280px에서 열고 axe-core(wcag2a/aa, wcag21aa, wcag22aa, best-practice) + 자체 측정(누르는 영역, 글자 크기, 가로 스크롤, CLS, Tab 이동).

## 체크리스트 결과 (고친 뒤 기준)

| # | 분류 | 항목 (스킬 Issue) | / | /editor | /preview | 확인 방법 |
|---|---|---|---|---|---|---|
| A1 | 접근성 | Color Contrast 4.5:1 | ✅ (고침) | ✅ (고침) | ✅ (고침) | axe color-contrast 0건 |
| A2 | 접근성 | Color Only (색만으로 구분 금지) | ✅ | ✅ | ✅ | 대비 경고는 아이콘+문장, 켜기 스위치는 "켜짐/꺼짐" 글자 |
| A3 | 접근성 | Alt Text | ✅ | ✅ | ✅ | 사진 자리 `role=img` + 설명, axe image-alt 0건 |
| A4 | 접근성 | ARIA Labels (아이콘 버튼) | ✅ | ✅ | ✅ | 위/아래·지우기·되돌리기 aria-label, axe button-name 0건 |
| A5 | 접근성 | Keyboard Navigation / 초점 표시 | ✅ | ✅ | ✅ | Tab 60회: 초점 표시 없음 0곳 (375·1280) |
| A6 | 접근성 | Form Labels | — | ✅ | — | 모든 입력칸 보이는 라벨, axe label 0건 |
| A7 | 접근성 | Error Messages (role=alert) | — | ✅ | — | 칸 아래 오류 + `role=alert` + `aria-describedby` |
| A8 | 접근성 | Motion Sensitivity | ✅ | ✅ | ✅ | 움직임은 짧은 전환뿐, `motion-reduce:transition-none` |
| A9 | 접근성 | Focus Not Obscured | ✅ | ✅ (고침) | ✅ | 휴대폰 하단 전환 버튼에 가려진 초점 0곳 |
| A10 | 접근성 | 문서 구조 (main, h1, lang) | ✅ | ✅ (고침) | ✅ | axe landmark-one-main·page-has-heading-one 0건, `lang=ko` |
| A11 | 접근성 | Scrollable region focusable | ✅ (고침) | ✅ | ✅ | axe 0건 |
| T1 | 터치 | Touch Target 44px | ✅ | ✅ | ✅ | 44px 미만 0개 (25개 화면) |
| T2 | 터치 | Dragging Movements (끌기 대체) | — | ✅ | — | 순서 변경은 위/아래 버튼 |
| R1 | 반응형 | Viewport Meta | ✅ | ✅ | ✅ | `width=device-width, initial-scale=1`, 확대 막지 않음 |
| R2 | 반응형 | Horizontal Scroll 없음 | ✅ | ✅ | ✅ | 375·1280 모두 scrollWidth = clientWidth |
| R3 | 반응형 | Readable Font Size | ✅ (고침) | ✅ | ✅ | 12px 미만 글자 0, 입력칸 16px (iOS 확대 방지) |
| R4 | 반응형 | Long Token Wrapping | ✅ | ✅ | ✅ | 이메일 `break-all`, 한글 `break-keep`, 칸 `min-w-0` |
| F1 | 폼 | Input Labels 항상 보임 | — | ✅ | — | 자리표시 글자만 쓰는 칸 없음 |
| F2 | 폼 | Error Placement (칸 아래 + 연결) | — | ✅ | — | 첫 오류 칸으로 초점 이동 |
| F3 | 폼 | Submit Feedback | — | ✅ | — | 제작 요청: "보내는 중…" + 비활성화 → 완료 화면 / 오류 문구 |
| F4 | 폼 | Clear Errors After Correction | — | ✅ | — | 칸을 고치면 그 칸 오류가 바로 사라짐 |
| F5 | 폼 | Preserve Input After Failed Submit | — | ✅ | — | 실패해도 값 유지, 이 기기에 자동 저장 |
| F6 | 폼 | IME Composition Enter | — | ✅ (고침) | — | 한글 조합 중 Enter로 다음 단계로 넘어가지 않음 |
| F7 | 폼 | Unsaved Changes Warning | — | ✅ | — | 경고 대신 자동 저장(새로고침·로그인 후에도 유지). 저장 실패 시 안내 |
| P1 | 성능 | Content Jumping / CLS | ✅ | ✅ | ✅ | CLS 최대 0.012 (기준 0.1) |
| P2 | 성능 | Font Loading | ✅ | ✅ | ✅ | `display: swap` + 대체 글꼴, 한글 글꼴 자체 호스팅 |
| P3 | 성능 | Image Optimization / Lazy | — | — | ✅ | 사진은 `loading=lazy` + 비율 예약. 실제 사진 업로드는 아직 없음 |

✅ 통과 · (고침) D3에서 고친 뒤 통과 · — 해당 없음

## D3에서 고친 항목

| 항목 | 화면 | 문제 | 고친 내용 |
|---|---|---|---|
| A1 | /editor 색상 | 초록 안내 글씨 #16A34A가 흰 바탕에서 3.29:1 | 공통 토큰 `--color-success`를 #15803D(5.0:1)로 변경. 결과 화면·배지 등 다른 곳도 함께 좋아짐 |
| A1 | /preview/[id] | 상단 띠 회색 글씨 4.24:1 | 본문색으로 변경 |
| A1·A11·R3 | / | 첫 화면의 옛 미리보기 목업에 대비 3.97:1, 키보드로 갈 수 없는 스크롤 영역, 12px 미만 글자 10곳 | 실제 렌더러 축소본(숲속 쉼터 분위기)으로 교체하고 "분위기 10가지 미리보기" 링크 추가 |
| A10 | /editor 편집 | main 영역·h1 없음 | `<main>` + 화면 읽기용 h1 "○○ 홈페이지 꾸미기" |
| A9 | /editor 휴대폰 | 하단 고정 전환 버튼이 아래쪽 칸의 초점을 가릴 수 있음 | 편집 패널에 `scroll-padding-bottom` |
| F6 | /editor 시작 단계 | 한글 조합 중 Enter가 "다음"을 누를 수 있음 | 조합 중 Enter 무시 |
| 시나리오 | /editor | 소식이 없는 알림 구역이 켜진 채 시작 ("새 소식이 없습니다"만 보임) | 소식이 없으면 꺼진 채 시작. 켜고 소식을 넣는 흐름 |

## 남은 항목

| 항목 | 이유 |
|---|---|
| 로그인한 상태의 실제 제작 요청 저장 | 테스트 계정이 없어 Supabase에 실제로 저장하지 못했다. 대신 저장 API 응답만 가짜로 대신해 완료 화면과 중복 클릭 방지(두 번 눌러 요청 1회)를 확인했고, 보낸 본문이 `SaveProjectSchema`와 설계 무결성 검사를 통과하는 것을 확인했다. 배포 후 README 체크리스트로 확인한다 |
| 사진 올리기 (P3) | 에디터 범위 밖. 지금은 사진 자리만 있고 "제작 요청 후 담당자에게 보내 주세요"로 안내한다 |
| 랜딩 중간 블록 문구 | "이렇게 진행돼요" 등은 아직 설계 지시문 흐름을 설명한다. UX 체크 항목은 통과했고, 문구 방향은 팀이 정할 일이라 그대로 둔다 |
| 로그인 화면 문구 | "설계를 저장하고…"로 시작해 에디터에서 넘어온 사장님에게는 어색하다. 기존 기능 화면이라 이번 범위에서 고치지 않았다 |
| 사진 모음 "큰 사진 하나" 모양 | 사진 자리 4개로 시작하면 큰 사진 옆이 한 칸 빈다. 사진 수에 따라 달라지는 문제라 실제 사진을 받는 단계에서 맞춘다 |
