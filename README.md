# 🍳 깃깔나는 레시피 - 생성형 AI 기반 맞춤형 레시피 & 스마트 쿠킹 플랫폼

> 사용자의 조건에 맞는 레시피를 AI로 생성하고, 스마트 조리 모드·장보기·레시피 탐색·저장·후기·커뮤니티까지 제공하는 올인원 스마트 레시피 플랫폼

🔗 **배포 사이트 : [깃깔나는 레시피](https://est-fe-13-3st-finalproject.vercel.app/)**  
🔗 **발표 자료 : [Figma Slides](https://www.figma.com/deck/oWOYL2FSTLR8VeDpPIxCfm/%EB%B0%9C%ED%91%9C%EC%9E%90%EB%A3%8C?node-id=9-9691&t=cAuiaPQiz8vmvn4l-1)**

## 🙋 내가 맡은 부분 — 이성희

> 4인 팀 프로젝트에서 **메인 홈 · 공통 컴포넌트 · 스마트 장보기**를 맡았습니다. 아래는 제가 직접 설계하고 구현한 부분입니다.

| 기능 | 어떻게 만들었나 | 코드 |
| --- | --- | --- |
| **사진으로 냉장고 재료 넣기** | 사진을 Base64로 바꿔 Supabase Edge Function(`recognize-ingredients`)에 보내고, 함수 안에서 `gpt-4o-mini` Vision을 호출합니다. OpenAI 키는 서버에만 있습니다. 인식 결과는 기존 재료 태그와 중복 없이 합칩니다. | [FridgeAiSection.tsx](src/pages/Home/components/FridgeAiSection.tsx) · [visionResult.ts](src/pages/Home/utils/visionResult.ts) |
| **스마트 장보기 `/cart`** | 레시피 상세 · AI 결과 · 주간 식단에서 담은 재료를 한곳에 모읍니다. "양파 1개"를 이름과 수량으로 나누고, 같은 재료는 합치고, 마트 5개 코너로 자동 분류합니다. 새로고침해도 남도록 localStorage에 저장합니다. | [CartContext.tsx](src/context/CartContext.tsx) · [cartLogic.ts](src/features/cart/cartLogic.ts) · [Cart.tsx](src/pages/Cart/Cart.tsx) |
| **장보기 → 냉장고 연결** | 구매 체크한 재료를 'AI 냉장고 털기' 재료 태그로 옮겨(`moveToFridge`), 산 재료로 바로 다음 요리를 추천받는 흐름을 만들었습니다. | [CartContext.tsx](src/context/CartContext.tsx) · [cartLogic.ts](src/features/cart/cartLogic.ts) |
| **주간 식단 → 장보기** | 7일 식단을 미리 보고, 요일별로 교체하고, 일주일 치 재료를 장바구니에 한 번에 담습니다. | [WeeklyMealPlanSection.tsx](src/pages/Home/components/WeeklyMealPlanSection.tsx) |
| **메인 홈 구조 개선** | 약 1,150줄이던 홈 컴포넌트를 7개 섹션 컴포넌트로 나누고, 홈은 데이터 조회와 조합만 맡도록 정리했습니다(현재 542줄). DB 조회가 실패해도 빈 화면 대신 예시 데이터로 렌더링합니다. | [pages/Home/](src/pages/Home) |

**배포 후 다시 점검하며 고친 점**

- **사진 인식이 실패해도 "인식 완료"로 보이던 문제** — 함수 호출이 실패하면 고정된 재료(파프리카 · 양배추 · 버섯)를 넣고 성공 알림을 띄우고 있었습니다. 사용자는 엉뚱한 재료가 들어간 이유를 알 수 없습니다. → 응답 처리를 `mergeRecognized`로 분리해 실패하면 재료를 바꾸지 않고 "직접 추가해 주세요"라고 알리도록 고치고, 테스트를 추가했습니다.
- **"고추장"이 채소 코너로 분류되던 문제** — 키워드를 코너 순서대로 검사해서 "고추장"은 "고추"(채소), "굴소스"는 "굴"(수산)에 먼저 걸렸습니다. → **가장 길게 일치하는 키워드**의 코너를 고르도록 바꾸고, 헷갈리기 쉬운 재료로 테스트를 만들었습니다(`npm test`).

---

## 1. 프로젝트 소개

### 📌 프로젝트 개요
**깃깔나는 레시피**는 생성형 AI(OpenAI GPT-4o / GPT-4o-mini Vision / DALL-E / Supabase Edge Functions)를 활용하여 사용자의 잔여 재료와 음식 종류, 인원수 등의 조건에 맞는 레시피와 이미지를 자동 생성하고, 조리 중 화면 꺼짐 방지 및 음성 안내를 지원하는 **스마트 쿠킹 어시스턴트 웹 서비스**입니다.

AI가 생성한 레시피를 실제 서비스 데이터로 저장할 수 있으며, 일반 레시피 등록과 검색·필터링뿐 아니라 **스마트 조리 모드(Wake Lock/TTS/타이머), 스마트 장보기(코너별 자동 분류/이커머스 연계/냉장고 자동 입고), 활동 뱃지 게이미피케이션, 좋아요, 북마크, 후기, 커뮤니티 기능**까지 유기적으로 결합했습니다.

Supabase를 활용하여 사용자 인증, 데이터베이스, 이미지 저장소를 구성하고, AI API는 Edge Functions를 통해 호출하여 클라이언트에 API Key가 노출되지 않도록 보안을 강화했습니다.

### 🎯 주요 목표
- **멀티모달 생성형 AI 결합**: OpenAI Vision 기반의 냉장고 사진 식재료 인식, 사용자 조건 맞춤 AI 레시피 및 조리 완성 이미지 생성
- **스마트 조리 핸즈프리 UX**: 조리 중 화면 꺼짐 방지(Screen Wake Lock API), 음성 안내(Web Speech API TTS), 단계별 카운트다운 타이머(Web Audio API) 구현
- **스마트 장보기 & 냉장고 선순환**: 레시피/식단 재료 일괄 담기, 마트 5대 코너별 자동 분류, 쿠팡/컬리 검색 링크, 장보기 완료 시 'AI 냉장고' 자동 입고
- **게이미피케이션 & 리텐션**: 활동 기반 6종 요리 뱃지 시스템과 프로그레스 바로 참여도 증대
- **데이터 보존 및 안정성**: 5단계 Multi-step Form, LocalStorage/DB 기반 임시 저장(`is_temp_saved`) 및 복구 파이프라인 구축
- **성능 및 보안 최적화**: Supabase Edge Functions로 API Key 격리, `browser-image-compression`으로 이미지 압축 후 Storage 업로드 및 Public URL만 DB 매핑
- **Desktop / Tablet / Mobile 반응형 웹**: 모든 기기 환경에 최적화된 반응형 UI 및 모바일 하단 네비게이션(BottomNav) 구축

---

## 2. 개발 기간

| 구분 | 기간 |
| --- | --- |
| 전체 프로젝트 기간 | **2026.07.15 ~ 2026.08.21** |
| 주요 구현 기간 | **2026.07.28 ~ 2026.08.21** |
| 기능 고도화 & 최적화 | **2026.08.23 ~** |
| 프로젝트 유형 | **4인 팀 프로젝트** |

```mermaid
gantt
    title 프로젝트 개발 일정
    dateFormat  YYYY-MM-DD
    axisFormat  %m/%d

    section 기획 및 조사
    사이트 분석               :plan1, 2026-07-17, 2d
    레퍼런스 조사             :plan2, 2026-07-18, 4d

    section FIGMA (디자인/기획)
    스토리보드 제작           :des1, 2026-07-22, 3d
    스타일가이드 정립         :des2, 2026-07-25, 2d
    디자인 시안 제작         :des3, 2026-07-27, 2d

    section 백엔드 & AI
    API / 데이터 구조 분석   :back1, 2026-07-29, 3d
    비동기 통신 / Edge Functions :back2, 2026-08-01, 7d
    컴포넌트 설계 / 예외 처리  :back3, 2026-08-07, 7d

    section 프론트엔드 & 최적화
    반응형 설계               :front1, 2026-08-07, 2d
    디자인 작업               :front2, 2026-08-09, 5d
    스마트쿡 & 장보기 고도화  :front3, 2026-08-23, 2d

    section 마무리 및 배포
    통합 테스트               :test, 2026-08-14, 5d
    Vercel 배포 & 최적화     :demo, 2026-08-19, 5d
```

---

## 3. 팀원 소개 및 담당 역할

| 이름 | 담당 영역 | 주요 담당 기능 |
| --- | --- | --- |
| **이성희** | **메인 페이지 · 공통 컴포넌트 · 스마트 장보기** | • 메인 홈 7대 섹션 분리 모듈화 아키텍처 구축<br>• OpenAI Vision 연동 냉장고 사진 식재료 자동 인식<br>• 주간 7일 식단 미리보기 & 식단 재료 장보기 일괄 연동<br>• 스마트 장보기(`/cart`) 전용 페이지 & 카테고리 자동 분류<br>• 장보기 완료 ➔ AI 냉장고 자동 입고(`moveToFridge`) 파이프라인 |
| **남윤동** | **레시피 목록 · 마이페이지 · 게이미피케이션** | • 복합 쿼리 필터링(음식 종류/난이도/식단 태그) & 0.5s 디바운스 검색<br>• Supabase `range()` 기반 서버 사이드 페이지네이션<br>• 마이페이지 요리 활동 뱃지 시스템 (6종 동적 달성률 & 프로그레스 바)<br>• 마이페이지 내 `장보기 목록` 탭 연동 및 프로필 연쇄 동기화 |
| **주후산** | **AI 레시피 생성 · 레시피 등록** | • 사용자 조건 기반 동적 프롬프트 빌더 및 AI 옵션 제어<br>• 5단계 Multi-step Form 위저드 & AI 생성 데이터 자동 채우기<br>• LocalStorage/DB 기반 임시 저장(`is_temp_saved`) 및 복구 시스템<br>• AI 추천 부족 재료(`shopping_list`) 장바구니 원클릭 담기 연계<br>• Storage 이미지 압축 전처리 및 Public URL DB 매핑 최적화 |
| **최정원** | **레시피 상세 · 스마트 조리 모드 · 커뮤니티** | • **스마트 조리 모드**: Screen Wake Lock(화면 꺼짐 방지), Web Speech API(TTS), 내장 카운트다운 타이머(Web Audio)<br>• **재료 & 쇼핑**: 재료 체크리스트, 쿠팡/컬리 원클릭 검색, AI 영양 성분 대시보드<br>• 커뮤니티 Masonry 레이아웃, 무한 스크롤, 게시글/댓글 CRUD<br>• Supabase Auth 기반 로그인/회원가입, 좋아요/북마크 RPC 원자적 처리 |

---

## 4. 기술 스택

| 분류 | 기술 |
| --- | --- |
| **Frontend** | React 19, JavaScript (ES6+), TypeScript |
| **Web Native APIs** | Screen Wake Lock API, Web Speech API (TTS), Web Audio API |
| **Build Tool** | Vite, browser-image-compression |
| **Routing** | React Router v7 |
| **Styling** | CSS Modules, CSS, SCSS |
| **UI Components** | Material UI (MUI), Lucide React |
| **Backend / Database** | Supabase Database (PostgreSQL) |
| **Authentication** | Supabase Auth (Email, Google, Kakao OAuth) |
| **Storage** | Supabase Storage |
| **Serverless Functions** | Supabase Edge Functions (Deno) |
| **AI Integration** | OpenAI API (GPT-4o, GPT-4o-mini Vision, DALL-E 3), Alan API |
| **Deploy** | Vercel |
| **Version Control & Docs** | Git, GitHub, Figma, Notion |

---

## 5. 주요 기능

### 🤖 AI 레시피 & Vision 식재료 사진 인식
- **OpenAI Vision 사진 인식**: 냉장고나 식재료 사진을 업로드하면 `gpt-4o-mini` Vision 모델이 실제 식재료명을 시각 분석하여 태그로 자동 추가
- **동적 프롬프트 빌더**: 보유 재료, 제외 재료, 요리 카테고리, 인분 수, 난이도 조건을 조합해 AI 레시피 및 쇼핑리스트 생성
- **비동기 멀티 스테이지 로딩**: 텍스트 생성 ➔ 이미지 생성 단계별 시각화 안내
- **원클릭 부족 재료 담기**: 생성 결과의 `shopping_list`에서 장바구니로 부족한 재료를 한 번에 추가

### 📝 5단계 레시피 등록 (Multi-step Form)
- **5단계 입력 위저드**: 기본 정보 ➔ 재료 ➔ 조리 과정 ➔ 완성 이미지 ➔ 공개/태그 설정
- **AI 결과 자동 채우기**: 생성된 AI 레시피 JSON 데이터를 등록 폼에 자동 입력
- **임시 저장 및 복구**: 작성 중 이탈 시 LocalStorage 및 DB `is_temp_saved` 컬럼을 통한 복구 팝업 제공
- **이미지 최적화**: 클라이언트 단 압축 후 Supabase Storage 업로드 및 Public URL만 DB에 저장

### 🍳 스마트 조리 모드 & 재료 대시보드 (레시피 상세)
- **Screen Wake Lock API**: 요리 중 화면이 절전 모드로 꺼지지 않도록 자동 방지 (화면 켜짐 유지 뱃지)
- **Web Speech API (TTS)**: 조리 단계별 설명과 꿀팁을 자연스러운 한국어 음성으로 리딩
- **내장 인터랙티브 타이머**: 설명문 속 시간 텍스트 자동 파싱, 퀵 추가(+1분/+3분/+5분), 완료 시 3화음 차임벨 사운드 알림
- **재료 체크리스트 & 원클릭 장보기**: 보유 재료 체크, 쿠팡 로켓프레시 / 마켓컬리 즉시 검색 링크
- **AI 영양 성분 대시보드**: 1인분 기준 열량(kcal), 탄수화물, 단백질, 지방 예상치 제공
- **구조화 데이터**: Schema.org `Recipe` JSON-LD 메타데이터 자동 주입으로 검색엔진 노출 최적화

### 🛒 스마트 장보기 (`/cart`) & AI 냉장고 연동
- **통합 장바구니**: 레시피 상세, AI 생성 결과, 주간 식단에서 부족한 재료를 한 번에 수집
- **5대 코너 자동 분류**: 채소/과일(🥬), 정육/계란(🥩), 수산/해산물(🐟), 양념/오일(🧂), 가공/유제품(🥛) 자동 그루핑 및 동일 재료 수량 자동 병합
- **마트 현장 체크리스트**: 실시간 구매 완료 체크 및 진행률 프로그레스 바 제공
- **이커머스 연계**: 쿠팡 / 마켓컬리 원클릭 검색
- **목록 공유하기**: 카카오톡 및 메시지 전송용 체크리스트 클립보드 복사
- **🌟 장보기 완료 ➔ AI 냉장고 자동 입고 (`moveToFridge`)**: 구매 완료된 재료가 메인 홈의 'AI 냉장고 털기' 보유 태그로 즉시 자동 이동하여 새로운 요리 추천으로 연결

### 🏠 메인 페이지 (7대 섹션 모듈화)
- **7대 독립 섹션 구조**: Hero, TodayRecipe, EditorPick, FridgeAi, WeeklyMealPlan, ReviewSlider, CtaBanner로 분리하여 렌더링 성능 최적화
- **스마트 하이브리드 Fallback**: DB 조회 실패 시 로컬 모의 데이터를 자동 렌더링하여 빈 화면 방지
- **주간 7일 맞춤 식단**: AI 기반 일주일 식단 구성, 요일별 단독 식단 교체, 7일 식단 재료 장보기 일괄 담기
- **무한 롤링 슬라이더**: CSS Keyframes 애니메이션 기반 커뮤니티 후기 무한 롤링

### 👤 마이페이지 & 게이미피케이션
- **요리 활동 뱃지 시스템**: AI 셰프, 냉파 달인, 인기 요리사, 마스터 셰프, 건강식 러버, 소통의 미식가 등 6종 활동 뱃지 및 실시간 달성률 프로그레스 바
- **장보기 목록 탭 연동**: 마이페이지 내에서도 장보기 체크리스트를 즉시 확인 및 냉장고 입고 제어
- **연쇄 프로필 동기화**: 닉네임/아바타 변경 시 `profiles`, `recipes`, `comments` 테이블 일괄 Cascade Update
- **낙관적 업데이트 (Optimistic Update)**: 레시피 공개/비공개 상태 전환 시 선 UI 반영

### 🔍 레시피 둘러보기 (목록)
- **복합 쿼리 필터링**: 카테고리, 난이도, 식단 태그(`tags` 배열 대조) 및 동적 정렬(최신/평점/조회/좋아요)
- **서버 사이드 페이지네이션**: `range()` 기반 9개씩 효율적 데이터 페이징
- **0.5s 디바운스 검색**: 불필요한 연쇄 API 호출 방지 및 Header 검색어와 실시간 동기화

### 💬 커뮤니티 & 소셜
- **후기 및 게시글 CRUD**: 요리 후기, 질문, 자유 게시글 작성 및 이미지 첨부
- **레시피 연결**: 등록된 레시피를 게시글에 링크하여 레시피 상세로 즉시 이동
- **Masonry 레이아웃 & 무한 스크롤**: Intersection Observer 기반의 매끄러운 피드 탐색

---

## 6. 트러블 슈팅 & 아키텍처 개선

| 문제 | 원인 | 해결 |
| --- | --- | --- |
| **조리 중 화면 꺼짐 및 손 조작 불가** | 스마트폰으로 레시피를 보며 요리할 때 화면이 꺼지거나 양념 묻은 손으로 조작이 어려움 | **Screen Wake Lock API**로 화면 절전 모드를 자동 차단하고, **Web Speech API(TTS)** 및 내장 타이머(Web Audio 차임벨)를 결합한 **스마트 조리 모드** 구축 |
| **레시피 비공개 설정 무시 버그** | 레시피 등록 시 비공개(`false`)로 설정해도 무조건 공개(`true`)로 저장됨 | `ispublic: recipe.ispublic \|\| true`의 Falsy 논리 연산자 결함을 **Nullish 병합 연산자(`??`)**로 수정하여 `false` 값이 정상 유지되도록 해결 |
| **로그인 리다이렉트 404** | AI 레시피 생성 화면에서 비회원이 등록 클릭 시 빈 화면/404 발생 | 미정의된 라우트 `/auth/login`을 실제 라우트인 `/login`으로 일원화하고 `state.from` 복귀 경로 보존 |
| **Vercel 빌드 Missing Export** | `@mui/icons-material`에서 `PlayCircleOutline` 아이콘을 찾을 수 없어 프로덕션 빌드 실패 | 패키지 표준 안정 아이콘인 **`PlayArrow`**로 교체하여 빌드 성공 |
| **JSX 파일 내 TS 타입 빌드 에러** | `.jsx` 파일에 TypeScript 반환 타입 표기(`: React.ReactElement`)가 포함되어 Vite 변환 에러 발생 | 순수 JavaScript 문법으로 정제하여 빌드 파이프라인 안정화 |
| **거대 모놀리스 컴포넌트** | `Home.tsx`가 1,155줄에 달해 유지보수성 저하 및 불필요한 전체 리렌더링 유발 | 7대 독립 서브 컴포넌트로 분리하고 전역 알림(`NotificationContext`)으로 토스트 시스템 단일화 |
| **AI API Key 노출 위험** | Frontend에서 AI API를 직접 호출할 경우 브라우저에서 Key가 노출될 수 있음 | API 요청을 **Supabase Edge Functions**로 분리하여 Key를 서버 환경에서만 안전하게 격리 사용 |
| **AI 이미지 데이터 용량 증가** | 생성 이미지를 Base64 상태로 DB에 저장하면 데이터 크기가 크게 증가하여 DB IOPS 과부하 유발 | `browser-image-compression`으로 압축 후 **Supabase Storage**에 업로드하고 DB에는 Public URL만 매핑 |
| **사용자 프로필 정보 불일치** | 마이페이지에서 닉네임 변경 시 기존 작성 레시피/댓글의 작성자명이 구버전으로 남음 | `profiles` update 후 `recipes` 및 `recipe_comments` 테이블까지 연쇄 업데이트(Cascade Update)되도록 파이프라인 구축 |
| **검색 요청 과다 발생** | 검색 입력마다 즉시 DB Query가 실행되어 성능 저하 유발 | **500ms Debouncing**을 적용하여 입력 완료 시점에만 단일 요청이 실행되도록 제어 |

---

## 7. 웹 품질 및 최적화

### ✅ 웹 표준 & 접근성
- 시맨틱 마크업(`header`, `main`, `section`, `article`, `footer`, `nav`) 준수
- WAVE 및 Lighthouse Accessibility 기반 명도 대비, 이미지 `alt`, ARIA 속성(`aria-label`, `aria-modal`) 적용
- 키보드 탭 이동 및 모달 포커스 트랩 대응

### ⚡ 성능 및 최적화
- **Route 기반 코드 스플리팅**: `React.lazy` 및 `Suspense`를 활용하여 초기 번들 크기 최소화
- **LocalStorage & Context 동기화**: 장바구니 및 냉장고 태그 데이터를 로컬에 영구 캐싱하여 즉각적인 UI 반응성 확보
- **이미지 Lazy Loading & Eager 분기**: LCP 핵심 이미지는 `fetchPriority="high"`, 하단 카드는 `loading="lazy"` 적용
- **500ms Debouncing**: 검색 및 필터 입력 시 불필요한 연쇄 API 호출 억제

### 🔎 SEO & 메타데이터
- 페이지별 고유 `title`, `description`, Canonical URL, Open Graph 메타태그 관리 (`SEO.jsx`)
- 레시피 상세 페이지 Schema.org `Recipe` 구조화 데이터(JSON-LD) 자동 주입
- `robots.txt` 및 `sitemap.xml` 배포

---

## 8. 폴더 구조

```text
src/
├── components/                         # 공통 컴포넌트
│   ├── AuthGuardModal.jsx              # 로그인 유도 모달
│   ├── BottomNav.tsx                   # 모바일 하단 네비게이션 (장보기 뱃지 연동)
│   ├── ConfirmModal.jsx                # 공통 확인/삭제 모달
│   ├── Footer.tsx                      # 전역 푸터
│   ├── Header.tsx                      # 전역 헤더 & 장보기 뱃지 버튼 & 검색
│   ├── Layout.tsx                      # 메인 레이아웃 래퍼
│   ├── SEO.jsx                         # SEO 메타태그 관리
│   ├── ScrollToTop.tsx                 # 페이지 전환 시 스크롤 리셋
│   └── UserAvatar.jsx                  # 사용자 프로필 아바타
│
├── context/
│   ├── AuthContext.jsx                 # Supabase 인증 및 세션 관리
│   ├── CartContext.jsx                 # 스마트 장보기 전역 상태 & AI 냉장고 입고 Context
│   └── NotificationContext.jsx         # MUI 전역 토스트 스낵바
│
├── lib/
│   └── supabaseClient.js               # Supabase Client 및 인증 쿠키 스토리지 설정
│
├── pages/
│   ├── Home/                           # 메인 홈 (7대 모듈 분리 완료)
│   │   ├── Home.tsx                    # 메인 홈 오케스트레이션
│   │   ├── Home.css
│   │   └── components/
│   │       ├── HeroSection.tsx
│   │       ├── TodayRecipeSection.tsx
│   │       ├── EditorPickSection.tsx
│   │       ├── FridgeAiSection.tsx     # Vision AI 사진 인식 연동
│   │       ├── WeeklyMealPlanSection.tsx # 식단 장보기 일괄 담기 연동
│   │       ├── ReviewSliderSection.tsx
│   │       └── CtaBannerSection.tsx
│   │
│   ├── Cart/                           # 스마트 장보기 (신규)
│   │   ├── Cart.jsx                    # 장보기 메인 페이지 (체크리스트/쇼핑몰/공유)
│   │   └── Cart.module.css
│   │
│   ├── RecipeDetail/                   # 레시피 상세 & 스마트 쿡
│   │   ├── RecipeDetail.jsx
│   │   ├── components/
│   │   │   ├── SmartCookingModal.jsx   # 🍳 스마트 조리 모드 (Wake Lock, TTS, 타이머)
│   │   │   ├── RecipeIngredients.jsx   # 🛒 재료 체크리스트 & 원클릭 장보기 & 영양 뱃지
│   │   │   ├── RecipeAiSummary.jsx
│   │   │   ├── RecipeOverview.jsx
│   │   │   ├── RecipeReviews.jsx
│   │   │   └── RecipeSteps.jsx
│   │   └── hooks/
│   │
│   ├── CreateAIRecipe/                 # AI 레시피 생성
│   │   ├── CreateAIRecipe.jsx
│   │   ├── RecipeResultCard.jsx        # 🛒 부족 재료 장바구니 담기 연동
│   │   └── hooks/
│   │
│   ├── RegistRecipe/                   # 5단계 레시피 등록 위저드
│   │   ├── RegistRecipe.jsx
│   │   └── hooks/
│   │       └── UploadRecipeToSupabase.jsx # 이미지 압축 & Storage 업로드
│   │
│   ├── MyPage/                         # 마이페이지 & 게이미피케이션
│   │   ├── MyPage.jsx                  # 장보기 목록 탭 연동
│   │   └── components/
│   │       └── CookingBadgesSection.jsx # 🏅 요리 활동 뱃지 시스템
│   │
│   ├── RecipeList/                     # 레시피 둘러보기 (검색/필터/페이징)
│   ├── Community/                      # 요리 후기 커뮤니티 피드
│   └── Auth/                           # 로그인, 회원가입, 비밀번호 재설정
│
├── types/                              # TypeScript 인터페이스 (Home, Navigation 등)
├── App.jsx                             # 라우팅 및 Suspense 코드 스플리팅
├── App.css
├── index.css
└── main.tsx                            # React Entry Point (CartProvider 래핑)
```
