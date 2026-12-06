# 빌드메이트 (BuildMate) 데모

강원도 소상공인이 업체 정보·필요 기능·참고 URL을 입력하면, AI가 웹사이트 구축 설계(정보구조, 데이터 모델, 기술 스택, 페이즈별 구축 지시문)를 만들어 주는 서비스의 데모입니다.

- 기술 스택: Next.js 15 (App Router) · TypeScript · Tailwind CSS · Supabase (DB, Auth) · Vercel
- 로그인하지 않아도 `/new`(입력)와 `/result`(결과)는 쓸 수 있고, 결과를 **저장할 때만** 이메일 매직링크 로그인을 요구합니다.

## 1. 로컬 실행

필요한 것: Node 20 이상(`.nvmrc`), npm

```bash
npm ci
cp .env.example .env.local   # 값 채우기 (아래 2장)
npm run dev                  # http://localhost:3000
```

| 명령 | 내용 |
|---|---|
| `npm run dev` | 개발 서버 |
| `npm run build` / `npm start` | 프로덕션 빌드 / 실행 |
| `npm run lint`, `npx tsc --noEmit` | 린트 / 타입 검사 |
| `npm run check:sample` | 데모 샘플 설계가 스키마·무결성 검사를 통과하는지 확인 |

## 2. 환경변수

`.env.local`(로컬)과 Vercel 프로젝트 설정(배포)에 등록합니다. `.env.example`에는 키 이름만 있고, 실제 값은 저장소에 올리지 않습니다.

| 이름 | 필수 | 설명 |
|---|---|---|
| `ANTHROPIC_API_KEY` | `DEMO_MODE=false`일 때 | Claude API 키. 서버에서만 씁니다. |
| `ANTHROPIC_MODEL_MAIN` | 아니요 | 설계 생성 모델. 기본 `claude-sonnet-5-5` |
| `ANTHROPIC_MODEL_LIGHT` | 아니요 | 참고 URL 분석 모델. 기본 `claude-haiku-5-5` |
| `DEMO_MODE` | 아니요 | `true`이고 API 키가 없으면 AI를 부르지 않고 강릉 카페 샘플 설계를 돌려줍니다. 키가 있으면 `true`여도 AI를 호출합니다. |
| `NEXT_PUBLIC_SUPABASE_URL` | 저장 기능에 필요 | Supabase 프로젝트 URL (Project Settings > API) |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | 저장 기능에 필요 | Supabase anon(public) 키. 브라우저에 노출되는 공개 키이며, 데이터 보호는 RLS가 맡습니다. |

Supabase 값이 없으면 입력·결과 화면은 그대로 동작하고, 저장·로그인 화면에는 "설정되지 않았습니다" 안내가 나옵니다.

## 3. Supabase 설정

### 3-1. 마이그레이션 적용

`supabase/migrations/001_init.sql`이 `projects` 테이블과 RLS 정책(본인 행만 조회·추가·삭제)을 만듭니다.

- **대시보드에서:** Supabase 대시보드 > SQL Editor > 파일 내용을 붙여 넣고 Run
- **CLI로:** `npx supabase login` → `npx supabase link --project-ref <프로젝트 ref>` → `npx supabase db push`

### 3-2. Auth 설정 (매직링크)

1. Authentication > Sign In / Providers > **Email**이 켜져 있는지 확인합니다.
2. Authentication > URL Configuration
   - **Site URL:** 프로덕션 주소 (예: `https://buildmate.vercel.app`). 로컬에서만 쓸 때는 `http://localhost:3000`
   - **Redirect URLs**에 다음을 모두 추가합니다.
     - `http://localhost:3000/auth/callback`
     - `https://<프로덕션 도메인>/auth/callback`
     - (프리뷰 배포도 쓸 때) `https://*-<Vercel 팀 슬러그>.vercel.app/**`
3. 앱은 로그인 요청 시 **현재 접속한 주소**를 기준으로 `/auth/callback` 주소를 만들어 보냅니다. 그 주소가 Redirect URLs에 없으면 Supabase가 Site URL로 보내 버리니, 로그인 후 엉뚱한 곳으로 가면 이 목록부터 확인하세요.

참고:
- 매직링크는 **링크를 요청한 브라우저에서** 열어야 로그인됩니다(PKCE 방식). 휴대폰 메일 앱에서 열면 실패할 수 있습니다.
- Supabase 기본 메일 발송은 시간당 발송 수가 매우 적습니다. 실제 운영 전에는 Authentication > Emails > SMTP Settings에서 별도 SMTP를 연결하세요.

### 3-3. RLS 확인 방법

1. **SQL로 확인:** `scripts/rls-check.sql`을 SQL Editor에서 실행합니다. 임시 사용자 A·B를 만들어 다음을 검사한 뒤 지웁니다. 결과 표의 `pass`가 모두 `true`여야 합니다.
   - A는 본인 프로젝트를 조회할 수 있다.
   - B는 A의 프로젝트를 조회하거나 삭제할 수 없고, A 이름으로 저장할 수도 없다.
   - 로그인하지 않은 사용자(anon)는 테이블에 접근할 수 없다.
2. **화면으로 확인:** 계정 A로 설계를 저장하고 `/projects/<id>` 주소를 복사합니다. 다른 브라우저(또는 시크릿 창)에서 계정 B로 로그인해 그 주소를 열면 404가 나와야 하고, B의 `/projects` 목록에도 나오지 않아야 합니다.

## 4. Vercel 배포

1. 저장소를 GitHub에 올리고 [vercel.com](https://vercel.com)에서 **Add New > Project**로 가져옵니다. (또는 터미널에서 `npx vercel` → `npx vercel --prod`)
2. Framework는 Next.js로 자동 인식됩니다. Node 버전은 `package.json`의 `engines`(>=20)를 따릅니다.
3. **Settings > Environment Variables**에 2장의 환경변수를 Production(필요하면 Preview도)에 등록합니다.
4. 배포한 뒤 프로덕션 도메인을 Supabase의 Site URL·Redirect URLs에 등록합니다(3-2).
5. `/api/analyze-url`, `/api/generate-design`은 `maxDuration = 60`(초)으로 설정되어 있습니다. 사용하는 Vercel 플랜에서 함수 실행 시간 60초가 허용되는지 확인하세요.

## 5. 배포 후 확인 체크리스트

배포할 때마다 아래 항목을 확인합니다.

**환경변수 등록**
- [ ] Vercel Production에 `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`가 있다.
- [ ] AI를 쓰는 배포라면 `ANTHROPIC_API_KEY`가 있다 (Production에만 넣고 Preview에는 넣지 않는 것을 권장).
- [ ] `ANTHROPIC_MODEL_MAIN`, `ANTHROPIC_MODEL_LIGHT`가 비어 있거나 올바른 모델 이름이다.
- [ ] `NEXT_PUBLIC_*` 값을 바꿨다면 다시 배포했다 (빌드할 때 코드에 들어가는 값이다).
- [ ] 저장소에 `.env.local`이 올라가지 않았다 (`git ls-files | grep .env` 결과가 `.env.example`뿐).

**Auth Redirect URL**
- [ ] Supabase Site URL이 프로덕션 도메인이다.
- [ ] Redirect URLs에 `https://<프로덕션 도메인>/auth/callback`이 있다 (프리뷰를 쓰면 프리뷰 와일드카드도).
- [ ] 프로덕션 주소에서 로그인 링크를 받아 누르면 원래 보던 화면으로 돌아온다.

**DEMO_MODE 값**
- [ ] 의도한 값인지 확인했다: 시연용으로 AI 비용 없이 샘플만 보여주려면 `DEMO_MODE=true` + API 키 없음, 실제 생성은 `DEMO_MODE=false` + API 키 있음.
- [ ] `DEMO_MODE=false`인데 API 키가 없으면 AI를 부르는 API가 500 오류를 내므로, 둘의 조합을 다시 확인했다.
- [ ] 결과 화면 상단의 "데모 모드입니다" 안내가 의도대로 보이거나 보이지 않는다.

**동작 확인**
- [ ] `/new` → 샘플로 채우기 → 설계 만들기 → `/result`까지 진행된다.
- [ ] 저장 → `/projects` 목록 → 상세 → 삭제가 된다.
- [ ] 다른 계정으로는 남의 `/projects/<id>`가 404다 (3-3).

**홈페이지 에디터 (`/editor`, `/preview`)**
- [ ] 첫 화면(`/`)의 주 버튼 "내 가게 홈페이지 만들기"가 `/editor`로 간다.
- [ ] `/editor`에서 시작 3단계(가게 종류 → 분위기 → 기본 정보)를 마치면 편집 화면이 나온다. 에디터는 AI를 부르지 않으므로 `DEMO_MODE`·`ANTHROPIC_API_KEY` 값과 상관없이 동작해야 한다.
- [ ] 편집 화면에서 색·글꼴·구역 순서·글을 바꾸면 오른쪽(휴대폰은 "미리보기" 버튼) 미리보기에 바로 반영되고, 새로고침해도 남아 있다.
- [ ] "파일로 저장"으로 받은 파일이 `npm run check:site-config -- <파일>`을 통과한다.
- [ ] 로그인하지 않고 "빌드메이트에 제작 요청"을 누르면 로그인 화면으로 가고, 로그인 링크를 누르면 `/editor`로 돌아와 편집 내용이 그대로 있다. (Redirect URLs에 `/auth/callback`이 없으면 여기서 실패한다)
- [ ] 로그인한 상태에서 제작 요청 → "담당자가 확인 후 연락드립니다" 화면 → `/projects`에 그 가게가 저장되어 있다. 두 번 빠르게 눌러도 하나만 저장된다.
- [ ] 휴대폰(375px)에서 `/editor`의 "고치기 / 미리보기" 전환이 되고 가로 스크롤이 없다.
- [ ] `/preview`에서 분위기 10가지가 모두 열린다. 한글 글꼴(나눔명조·고운돋움·Noto Sans KR)이 실제로 바뀌어 보인다.

## 6. 폴더 구조

```
app/                 화면과 API 라우트 (/editor, /preview, /new, /result, /login, /projects, /auth/callback, /api/*)
components/editor/   홈페이지 에디터 (start: 시작 3단계, workspace: 편집 패널·미리보기)
components/site/     site.config.json(SiteConfig)으로 페이지를 그리는 렌더러
components/sections/ 구역 11종 × 디자인 2가지
lib/presets/         업종별 디자인 프리셋 10개와 SiteConfig 생성 (근거: docs/design-decisions.md)
lib/editor/          에디터 상태·자동 저장·제작 요청 변환
lib/theme/           테마 → CSS 변수, 색 대비 계산, 한글 글꼴
components/          화면 컴포넌트 (new: 입력 폼, result: 결과 탭, projects: 목록)
lib/design-schema.ts 입력·출력 스키마, 무결성 검사, 지시문 렌더러
lib/url/             참고 URL 읽기·분석
lib/design/          설계 생성 프롬프트와 호출
lib/supabase/        Supabase 클라이언트 (브라우저·서버)
lib/samples/         데모 샘플 데이터
supabase/migrations/ DB 마이그레이션
scripts/             샘플 검사, RLS 검사 SQL
```
