---
title: ADR-0017 e2e 단일 스윕 통합, 변경분 검증 분리, TS 메모리 안정화
created: 2026-12-22
updated: 2026-12-29
status: accepted
---

# ADR-0017: e2e 단일 스윕 통합, 변경분 검증 분리, TS 메모리 안정화

## 배경

큰 레슨 나누기(`plans/0005`)가 진행되며 공개 레슨이 54편에서 190편(정적 페이지 543쪽, TS/TSX 파일 937개)으로 늘자 두 가지 문제가 함께 나타났다(사용자 보고 2026-12-22).

1. **e2e 실행 시간 급증(약 60분)**: `e2e/smoke.spec.ts` 안에서 서로 다른 8개 시험이 각각 `ALL_PAGES`(500여 쪽) 또는 `publishedLessons()`(380쪽)를 따로 `page.goto()` 했다. 특히 `CASE-025` 단어 갈라짐 검사는 바깥 루프가 뷰포트 폭이어서 같은 500쪽을 데스크톱 3번, 모바일 2번 새로 열었고, `ADR-0010` 단계 링크 검사(8.2분), `CASE-360` 표 넘침 검사(7.9분), `CASE-028` 조사 공백 검사가 각각 수백 번씩 `page.goto()` 를 되풀이해 한 번 실행에 약 8,000 ~ 10,000번의 페이지 이동이 일어났다.
2. **에디터 JS/TS 언어 서버 메모리 부족(OOM)**: 11 GiB 메모리의 WSL 환경에서 Playwright Chromium 3개와 `.next/dev` 953 MB 캐시, 937개 TS/TSX 파일 인덱싱이 겹치며 `tsserver` 메모리 이슈가 발생했다.

## 결정

검증 항목을 하나도 버리지 않으면서 중복 방문과 불필요한 재검증을 없애는 세 축을 함께 적용한다.

1. **정적 검사 이관과 병렬 HTML 파싱**:
   - 장면 도구(ADR-0015) 레슨 155+편의 단계 링크 범위 검사(`ADR-0010`)를 `src/content/links.test.ts`(Vitest)로 옮겨 `npm test` 때 0.1초 안에 전수 검사한다. `e2e/smoke.spec.ts` 의 브라우저 단계 링크 검사는 아직 장면 도구로 옮기지 않은 옛 장면 레슨만 맡는다. (v1.79.1: 옛 장면이 없어져 이 브라우저 검사를 뺐다)
   - 렌더링 계산이 필요 없는 `CASE-331`(쪽 목차-절 제목 일치)과 `CASE-028`(조사 뒤 공백과 제목 띠)을 데스크톱 프로젝트 한 번의 병렬 `fetch` + `DOMParser` 검사(동시 16건)로 합쳐 전체 500여 쪽을 수 초 안에 검사한다.
2. **레이아웃 단일 스윕 통합 + 변경분 e2e(`e2e:changed`) 분리**:
   - `ALL_PAGES` 를 따로 돌던 4개 레이아웃 시험(글꼴과 굵게 금지, 문서 스크롤 없음, `CASE-025` 단어 갈라짐, `CASE-360` 표 넘침)을 주제별 버킷으로 나눈 **페이지 1회 방문 단일 스윕**으로 합친다. 한 페이지를 한 번만 연 뒤 뷰포트 폭만 바꿔 모든 검사를 수행한다.
   - `e2e/scope.ts` 와 `npm run e2e:changed`(`E2E_SCOPE=changed`), `npm run verify:changed` 를 추가한다. git 변경분(또는 `E2E_SLUGS`)이 레슨·장면·문서에 국한되면 공용 스모크(홈, 404, 목차, 검색, 분할 막대, 키보드, 옛 주소 등) + 전체 HTML 정적 검사(`CASE-331`, `CASE-028`) + **변경된 레슨과 묶음·주제 쪽·새 장면만** 레이아웃 및 장면 검사를 돌린다.
   - 공용 앱·부품·라이브러리·CSS 가 바뀌면 `e2e/scope.ts` 가 **자동으로 `full` 모드로 전환**해 전체 사이트 회귀를 놓치지 않는다. (옛 `.stage-*` 규칙을 지우기만 한 때를 봐주던 예외는 옛 장면이 없어져 v2.0.0 에서 뺐다)
3. **JS/TS 언어 서버 및 빌드 캐시 안정화**:
   - `.vscode/settings.json` 에 `typescript.tsserver.maxTsServerMemory: 3072`, `enableProjectDiagnostics: false`, `.next` / `out` / `test-results` / `playwright-report` 감시·검색 제외를 추가한다.
   - `tsconfig.json` 의 `exclude` 에 `test-results`, `playwright-report` 를 추가하고 오래된 `.next/dev` 캐시를 비운다.

## 결과

- **검사 누락 0건**: 기존 `e2e/smoke.spec.ts` 와 `e2e/stage.spec.ts` 의 모든 어서션이 그대로 유지된다.
- **속도와 메모리**: 레슨 묶음 하나를 나누는 일상 검증(`e2e:changed`)은 1 ~ 2분 안팎, 공용 UI 변경이나 정기 점검의 전체 검증(`e2e`)도 중복 페이지 이동을 대폭 줄여 60분에서 수 분 ~ 십수 분대로 줄어든다.
- **운용 규칙**: 레슨 묶음 나누기 커밋은 `npm run verify` + `npm run e2e:changed`(Docker 켜져 있으면 `docker:up` 포함)를 기본으로 하고, 공용 UI·CSS·부품 변경 또는 주기적 점검 시 전체 `npm run e2e` 를 돌린다.
