# 빌드메이트 (BuildMate) 데모

강원도 소상공인이 업체 정보·필요 기능·참고 URL을 입력하면, 생성형 AI가 웹사이트 구축 설계(정보구조, 데이터 모델, 기술 스택, 페이즈별 구축 지시문)를 만들어 주는 웹 서비스의 데모.

## 기술 스택 (변경 금지)
- Next.js 15 App Router + TypeScript (strict) + Tailwind CSS
- Supabase (DB, Auth), Vercel 배포
- zod v4, @anthropic-ai/sdk, cheerio
- Node 20 (.nvmrc 고정), 패키지 매니저 npm

## 핵심 파일
- lib/design-schema.ts: 입력·출력 스키마, 무결성 검사, 지시문 렌더러. **이 파일의 스키마 구조는 수정하지 않는다.** 필요한 변경이 있으면 작업 전에 보고한다.

## 규칙
- 파일 하나는 300줄을 넘기지 않는다.
- 지시받은 페이즈 범위 밖의 파일은 만들거나 수정하지 않는다.
- 임시 문구(TODO, Lorem ipsum, 가짜 데이터)를 화면에 남기지 않는다. 데모용 샘플 데이터는 lib/samples/ 아래에만 둔다.
- API 키 등 비밀값은 코드에 쓰지 않는다. .env.example에 키 이름만 추가한다.
- 서버 전용 코드(API 키 사용)는 클라이언트 컴포넌트에서 import하지 않는다.
- 질문은 진행이 불가능할 때만, 한 번에 최대 3개.
- 각 페이즈 끝에 `npx tsc --noEmit`, `npm run lint`, `npm run build` 결과를 붙이고, 완료 조건별 충족 여부를 표로 보고한다. 계획과 달라진 점과 남은 이슈도 함께 적는다.

## 환경변수
ANTHROPIC_API_KEY, ANTHROPIC_MODEL_MAIN, ANTHROPIC_MODEL_LIGHT, DEMO_MODE, NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY