# 🍳 깃깔나는 레시피 - 생성형 AI 기반 맞춤형 레시피 & 스마트 쿠킹 플랫폼

> 실제 프로젝트 서비스 페이지 : **[깃깔나는 레시피 | F5](https://est-fe-13-3st-finalproject.vercel.app/)**

---

## 1. 프로젝트 소개

### 📌 프로젝트 개요
**깃깔나는 레시피**는 생성형 AI(OpenAI GPT-4o / GPT-4o-mini Vision / DALL-E / Supabase Edge Functions)를 활용하여 사용자의 냉장고 속 잔여 재료, 취향, 영양 조건에 맞는 **맞춤형 레시피 및 조리 과정 이미지**를 자동 생성하고, 요리 중 화면 꺼짐 방지 및 음성 안내를 지원하는 **스마트 쿠킹 어시스턴트 플랫폼**입니다. Multi-step Form 기반의 세밀한 레시피 생성·등록 UX와 실시간 AI 로딩 가시화, 그리고 원클릭 장보기 연동과 요리 활동 뱃지 시스템을 통해 즐겁고 편리한 요리 라이프를 제공합니다.

### 🎯 프로젝트 목표
- **멀티모달 생성형 AI 결합**: OpenAI Vision 기반의 냉장고 사진 식재료 인식, 동적 프롬프트 빌더, AI 이미지 생성을 연동하여 유저 맞춤형 콘텐츠 제공
- **스마트 쿡 핸즈프리 UX**: 조리 중 터치 없이도 편리하게 요리할 수 있도록 Screen Wake Lock(화면 꺼짐 방지), Web Speech API(TTS 음성 가이드), 단계별 인터랙티브 타이머 탑재
- **보안성 극대화**: API Key 유출 방지를 위해 Supabase Edge Serverless Functions 및 RLS(Row Level Security) 정책 적용
- **Multi-step Form & 데이터 보존**: 5단계 레시피 등록 위저드와 LocalStorage/DB 기반의 이탈 방지 임시 저장/복구 시스템 구현
- **스마트 데이터 및 스토리지 최적화**: Base64/파일 바이너리를 브라우저 단에서 경량 압축 후 Supabase Storage에 업로드하고 Public URL만 DB에 매핑하여 조회 성능 극대화
- **게이미피케이션 & 이커머스 연계**: 활동 뱃지 수집 시스템과 쿠팡/마켓컬리 원클릭 장보기 연계로 사용자 리텐션 증대

---

## 2. 개발 기간

| 구분 | 기간 |
| --- | --- |
| 전체 진행 기간 | 2026.07.17 ~ 2026.08.21 |
| 구현 집중 기간 | 2026.07.28 ~ 2026.08.21 |
| 기능 고도화 & 최적화 | 2026.08.23 ~ |
| 프로젝트 유형 | 팀 프로젝트 |

---

## 3. 팀원 소개 및 담당 역할

| 이름 | 담당 페이지 / 파트 | 주요 담당 기능 |
| --- | --- | --- |
| **팀원 A** | **레시피 생성 & 등록** | • 사용자 조건 기반 동적 프롬프트 빌더 및 AI 옵션 제어<br>• 비동기 멀티 스테이지 로딩 가시화 및 이중 생성 방지<br>• Multi-step Form (5단계 위저드 UI) & Pre-filling 기능<br>• LocalStorage/DB 기반 임시 저장(`is_temp_saved`) 및 복구 시스템<br>• Supabase Storage 이미지 바이너리 전처리 및 Public URL DB 최적화 매핑<br>• 라우트 가드 기반 비인가/비정상 접근 차단 및 Auth 통제 |
| **팀원 B** | **메인 홈 & AI 비전** | • 7대 섹션 독립 모듈화 아키텍처 및 전역 알림(Notification) 단일화<br>• OpenAI Vision 연동 실제 냉장고 사진 식재료 자동 파싱 (`recognize-ingredients`)<br>• 스마트 하이브리드 Fallback 데이터 파이프라인 구축<br>• 주간 식단 미리보기 (AI 식단 재구성 & 개별 요일 셔플)<br>• CSS Keyframes 기반 커뮤니티 무한 롤링 슬라이더 |
| **팀원 C** | **마이페이지 & 게이미피케이션** | • 요리 활동 뱃지 시스템 (6종 뱃지 동적 달성률 & 프로그레스 바)<br>• 프로필 수정 및 Supabase Storage 이미지 연동<br>• `profiles` - `recipes` - `comments` 다중 테이블 연쇄 닉네임 동기화<br>• 2단계 릴레이션 조회 (좋아요/북마크한 레시피 목록)<br>• Optimistic Update (공개/비공개 전환) & 디바운스 검색 |
| **팀원 D** | **레시피 상세 & 둘러보기** | • **스마트 조리 모드**: Screen Wake Lock(화면 꺼짐 방지), TTS 음성 안내, 내장 타이머(Web Audio 사운드)<br>• **원클릭 장보기**: 재료 체크리스트, 쿠팡/마켓컬리 즉시 검색 링크, AI 영양 성분 대시보드<br>• Supabase Query Builder (음식 종류, 난이도, `tags` Array Contains 필터링)<br>• Range 기반 서버 사이드 페이지네이션 & MUI 스켈레톤 UI, JSON-LD Schema.org 구조화 데이터 |

---

## 4. 기술 스택

| 분류 | 기술 스택 |
| --- | --- |
| **Frontend** | React 19, React Router v7, TypeScript, JavaScript (ES6+) |
| **Web Native APIs** | Screen Wake Lock API (화면 꺼짐 방지), Web Speech API (TTS), Web Audio API (타이머 차임벨) |
| **Styling** | CSS Modules, SCSS, Lucide React, MUI (Material UI, Icons, Skeleton) |
| **Backend & DB** | Supabase (Database, Auth, Storage, Edge Functions Deno) |
| **AI Integration** | OpenAI API (GPT-4o, GPT-4o-mini Vision, DALL-E), Alan AI |
| **Build & Tool** | Vite, browser-image-compression, Git, GitHub, Figma |

---

## 5. 주요 기능

### 🧙‍♂️ 레시피 생성 & 등록 (Multi-step Form)
- **동적 프롬프트 빌더**: 보유/제외 재료 태그, 난이도, 인분 수, 쇼핑 리스트 옵션을 조합해 AI 맞춤 지시문 생성
- **비동기 멀티 스테이지 로딩**: 텍스트 생성 ➔ 이미지 생성 단계별 안내 및 `(1/3)` 형태의 프로그레스 카운팅 노출
- **AI 데이터 자동 채우기**: 생성된 JSON 결과를 라우터 State로 수신하여 등록 폼 입력창에 자동 렌더링
- **원클릭 부족 재료 장보기**: 생성 결과의 `shopping_list`에서 쿠팡/컬리 검색 링크로 즉시 이동
- **임시 저장 및 복구**: 작성 중 이탈 시 LocalStorage 및 DB `is_temp_saved` 컬럼을 통한 복구 안내 팝업 제공
- **이미지 Storage 최적화**: AI Base64/로컬 파일 데이터를 `browser-image-compression`으로 압축 후 Supabase Storage에 유니크 경로로 저장, Public URL만 DB에 매핑

### 🏠 메인 홈 & Vision AI 냉장고 털기
- **OpenAI Vision 사진 인식**: 냉장고/식재료 사진 업로드 시 `gpt-4o-mini`가 실제 식재료명을 시각 분석하여 태그 자동 등록
- **스마트 하이브리드 Fallback**: DB 에러/카테고리 결과 0건 시 로컬 모의 데이터를 자동 렌더링하여 공백 방지
- **주간 맞춤 식단**: AI 기반 일주일 식단 구성 및 요일별 단독 식단 교체 마이크로 인터랙션 제공
- **7대 섹션 모듈화**: Hero, TodayRecipe, EditorPick, FridgeAi, WeeklyMealPlan, ReviewSlider, CtaBanner로 분리하여 렌더링 성능 최적화

### 🍳 스마트 조리 모드 & 원클릭 장보기 (레시피 상세)
- **Screen Wake Lock API**: 요리 중 화면이 꺼지지 않도록 절전 모드 자동 차단
- **TTS 음성 안내**: 단계별 요리 방법과 꿀팁을 한국어 음성으로 실시간 리딩
- **인터랙티브 단계별 타이머**: 조리 시간 자동 파싱, 퀵 추가(+1분/+3분/+5분), 완료 시 3화음 차임벨 사운드 알림
- **재료 체크리스트 & 쇼핑몰 연계**: 보유 재료 체크, 쿠팡 로켓프레시/마켓컬리 원클릭 검색 파라미터 연결
- **AI 영양 성분 대시보드**: 1인분 기준 열량(kcal), 탄수화물, 단백질, 지방 자동 분석 뱃지 제공
- **SEO & 구조화 데이터**: Schema.org `Recipe` JSON-LD 메타데이터 자동 주입으로 검색엔진 최적화

### 👤 마이페이지 & 게이미피케이션
- **요리 활동 뱃지 시스템**: AI 셰프, 냉파 달인, 인기 요리사, 마스터 셰프 등 6종 뱃지 및 실시간 달성률 프로그레스 바 제공
- **연쇄 프로필 동기화**: 닉네임/아바타 변경 시 `profiles`, `recipes`, `comments` 테이블 일괄 Cascade Update
- **낙관적 업데이트 (Optimistic Update)**: 공개/비공개 상태 전환 시 선 UI 반영 후 에러 시 롤백
- **수정 모드 재사용**: 작성 레시피 데이터 전체를 라우터 State로 전달해 등록 폼 컴포넌트 재활용

### 🔍 레시피 둘러보기 (목록)
- **복합 쿼리 필터링**: 카테고리, 난이도, 식단 태그(`tags` 배열 대조) 및 동적 정렬(최신/평점/조회/좋아요)
- **서버 사이드 페이지네이션**: `range()` 옵션을 적용해 한 페이지당 9개씩 효율적 데이터 로딩
- **0.5s 디바운스 검색**: 키보드 입력 시 연쇄 API 호출을 방지하고 Header 검색어와 실시간 동기화

---

## 6. 트러블 슈팅 & 아키텍처 개선

| 구분 | 문제 상황 | 원인 | 해결 방법 |
| --- | --- | --- | --- |
| **보안 & API Key** | 클라이언트 단에서 OpenAI API 직접 호출 시 API Key 유출 위험 발생 | Frontend 소스코드 상에 Key가 노출될 수 있는 구조였음 | Supabase Edge Functions(서버리스)로 API 호출 로직을 백엔드로 격리 처리 |
| **이미지 데이터 용량** | AI 생성 이미지(Base64)를 DB에 직접 저장 시 데이터 용량 폭증 및 조회 속도 저하 | Base64 텍스트 용량이 매우 커서 DB IOPS에 과부하 유발 | Base64를 `browser-image-compression`으로 압축 후 Supabase Storage에 업로드, 최종 **Public URL만 DB에 매핑**하여 저장 용량 최적화 |
| **조리 중 이탈 UX** | 스마트폰으로 레시피를 보며 요리할 때 화면이 꺼지거나 손이 더러워 조작 불가 | 모바일 기본 절전 타이머 및 터치 인터랙션 한계 | **Screen Wake Lock API**로 화면 꺼짐을 방지하고, **Web Speech API(TTS)** 및 내장 타이머를 결합한 **스마트 조리 모드** 구축 |
| **비공개 설정 버그** | 레시피 등록 시 비공개(`false`)로 설정해도 무조건 공개(`true`)로 저장됨 | `ispublic: recipe.ispublic \|\| true`의 Falsy 논리 연산자 결함 | **Nullish 병합 연산자(`??`)**를 적용해 `false` 값이 정상 유지되도록 수정 |
| **로그인 리다이렉트 404** | AI 레시피 생성 화면에서 비회원이 등록 클릭 시 빈 화면/404 발생 | 정의되지 않은 `/auth/login` 경로로 navigate 호출 | 실제 등록된 라우트인 `/login`으로 일원화 및 `state.from` 보존 처리 |
| **거대 모놀리스 컴포넌트** | `Home.tsx`가 1,155줄에 달해 유지보수성 저하 및 불필요한 전체 리렌더링 유발 | 여러 섹션 로직과 토스트 상태가 한 컴포넌트에 집중됨 | 7대 독립 컴포넌트(`Hero`, `TodayRecipe`, `FridgeAi` 등)로 분리하고 전역 `NotificationContext`로 알림 단일화 |
| **프로필 데이터 불일치** | 마이페이지에서 닉네임 변경 시 기존 작성 레시피/댓글의 작성자명이 구버전으로 남음 | 테이블 간 관계 설정 없이 단일 테이블 수정만 수행되었음 | `profiles` update 후 `recipes` 및 `recipe_comments` 테이블까지 연쇄 업데이트(Cascade Update)되도록 파이프라인 구축 |
| **검색 API 오버헤드** | 검색창 입력 시 매 글자마다 DB 쿼리가 발생해 성능 저하 및 렌더링 튀김 현상 | `onChange` 이벤트에 즉시 DB 페이징 함수가 매핑되어 있었음 | **`500ms` 디바운싱(Debouncing)** 기법을 적용해 사용자의 입력이 끝난 후 단일 요청만 실행되도록 제어 |

---

## 7. 폴더 구조

```text
recipe-project/
├── public/
│   ├── favicon.svg
│   ├── og-default.png
│   ├── robots.txt
│   └── sitemap.xml
├── src/
│   ├── components/                 # 공통 UI 컴포넌트
│   │   ├── AuthGuardModal.jsx      # 로그인 유도 모달
│   │   ├── BottomNav.tsx           # 모바일 하단 네비게이션
│   │   ├── ConfirmModal.jsx        # 공통 확인/삭제 모달
│   │   ├── Footer.tsx              # 전역 푸터
│   │   ├── Header.tsx              # 전역 헤더 & 검색 오버레이
│   │   ├── Layout.tsx              # 메인 레이아웃 래퍼
│   │   ├── SEO.jsx                 # SEO 메타태그 관리
│   │   ├── ScrollToTop.tsx         # 페이지 전환 시 스크롤 리셋
│   │   └── UserAvatar.jsx          # 사용자 프로필 아바타
│   ├── context/                    # 전역 Context API
│   │   ├── AuthContext.jsx         # Supabase 인증 및 세션 관리
│   │   └── NotificationContext.jsx # MUI 전역 토스트 스낵바
│   ├── lib/
│   │   └── supabaseClient.js       # 세션 청킹 쿠키 스토리지 & Supabase 클라이언트
│   ├── pages/                      # 주요 페이지 컴포넌트
│   │   ├── Home/                   # 메인 홈
│   │   │   ├── Home.tsx            # 메인 홈 오케스트레이션 (모듈화 완료)
│   │   │   ├── Home.css
│   │   │   └── components/         # 홈 섹션별 분리 컴포넌트
│   │   │       ├── HeroSection.tsx
│   │   │       ├── TodayRecipeSection.tsx
│   │   │       ├── EditorPickSection.tsx
│   │   │       ├── FridgeAiSection.tsx (Vision AI 연동)
│   │   │       ├── WeeklyMealPlanSection.tsx
│   │   │       ├── ReviewSliderSection.tsx
│   │   │       └── CtaBannerSection.tsx
│   │   ├── RecipeDetail/           # 레시피 상세 & 스마트 쿡
│   │   │   ├── RecipeDetail.jsx
│   │   │   ├── components/
│   │   │   │   ├── SmartCookingModal.jsx (Wake Lock, TTS, 타이머)
│   │   │   │   ├── RecipeIngredients.jsx (원클릭 장보기 & 영양 대시보드)
│   │   │   │   ├── RecipeAiSummary.jsx
│   │   │   │   ├── RecipeOverview.jsx
│   │   │   │   ├── RecipeReviews.jsx
│   │   │   │   └── RecipeSteps.jsx
│   │   │   └── hooks/
│   │   ├── CreateAIRecipe/         # AI 레시피 생성
│   │   │   ├── CreateAIRecipe.jsx
│   │   │   ├── RecipeResultCard.jsx (원클릭 장보기 연계)
│   │   │   └── hooks/
│   │   ├── RegistRecipe/           # 5단계 레시피 등록 위저드
│   │   │   ├── RegistRecipe.jsx
│   │   │   └── hooks/
│   │   │       └── UploadRecipeToSupabase.jsx (이미지 압축 & Storage 업로드)
│   │   ├── MyPage/                 # 마이페이지 & 게이미피케이션
│   │   │   ├── MyPage.jsx
│   │   │   └── components/
│   │   │       └── CookingBadgesSection.jsx (요리 활동 뱃지)
│   │   ├── RecipeList/             # 레시피 둘러보기 (검색/필터/페이징)
│   │   ├── Community/              # 요리 후기 커뮤니티 피드
│   │   └── Auth/                   # 로그인, 회원가입, 비밀번호 찾기
│   ├── types/                      # TypeScript 인터페이스
│   ├── App.jsx                     # 코드 스플리팅 & 라우팅
│   └── main.tsx                    # React 진입점
├── supabase/
│   └── functions/
│       └── generate-recipe/        # OpenAI GPT-4o / Vision / DALL-E Edge Functions
├── package.json
└── README.md
```
