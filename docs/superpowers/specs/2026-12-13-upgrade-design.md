# 깃깔나는 레시피 업그레이드 설계 (2026-12-13)

## 의도
팀 프로젝트로 완성된 서비스를 포트폴리오 수준의 완성도로 끌어올린다. (포트폴리오 목적은 Claude의 해석이며, 사용자가 제안된 설계를 그대로 승인함.)

## 목표
1. **기반 정리**
   - 남은 `.jsx`/`.js` 파일을 TypeScript(`.tsx`/`.ts`)로 전환하고 `tsc --noEmit`이 통과하도록 한다.
   - Supabase CLI로 DB 타입(`src/types/database.ts`)을 생성해 `supabaseClient`에 연결한다.
   - react-router 7 → 8 업그레이드.
2. **안정성**
   - Vitest 도입. 깨지기 쉬운 순수 로직부터 테스트: 장보기 코너 분류·수량 병합(CartContext), 타이머 시간 파싱(SmartCookingModal), 레시피 등록 임시 저장/복구(useRegistRecipe).
   - GitHub Actions: push/PR마다 lint → typecheck → test → build.
3. **장보기·AI 냉장고 계정 동기화**
   - 현재 장바구니(`CartContext`)와 냉장고 태그(`CartContext`, `Home.tsx`의 `recipe_fridge_tags`)는 localStorage에만 저장된다.
   - 로그인 사용자는 Supabase 테이블에 저장하여 기기 간 유지. 비로그인 사용자는 기존처럼 localStorage.
   - 로그인 시 localStorage 데이터를 계정 데이터에 병합(중복 재료는 수량 합산).
   - 냉장고 태그 저장 로직이 Home.tsx와 CartContext에 중복되어 있으므로 한 곳으로 통합.

## 비목표
- 화면 디자인 변경, 새 페이지 추가.
- 다른 팀원 담당 기능의 동작 변경 (TS 전환은 동작 보존 리팩터링만).

## 실패로 간주하는 것
- 배포 사이트의 기존 기능이 깨지는 것.
- 비로그인 사용자의 장보기 기능이 사라지는 것.

## 제약
- 기존 Supabase 프로젝트(`supabase/`)를 사용. 새 테이블은 마이그레이션 파일로 추가하고 RLS로 본인 데이터만 접근.
- 작업 브랜치: 현재 `sunghee` 브랜치 기준.

## 접근 방식
- **선택: 단계별 순차 진행 (기반 → 테스트/CI → 동기화).** 타입과 테스트가 먼저 깔려야 동기화 작업의 회귀를 잡을 수 있다.
- 대안 1: 동기화 기능부터 — 눈에 보이는 결과는 빠르지만, 타입·테스트 없이 상태 로직을 크게 바꾸게 됨.
- 대안 2: 상태관리 라이브러리(Zustand/TanStack Query)로 전면 교체 — 범위가 커지고 팀원 코드 전반을 건드림.

## 빌더 재량
- 테스트 도구 세부 설정, 파일별 TS 전환 순서, 테이블 컬럼 상세 설계.
