---
title: TODO
created: 2026-12-15
updated: 2026-12-15
domain: development
---

# TODO (미해결·향후 작업만, 완료분은 session-log 로)

우선순위: **P1** 다음 릴리스에서 다뤄야 함 · **P2** 가까운 로드맵 · **P3** 품질 · **P4** 아이디어.
항목에는 대상 파일 경로와 (있다면) 과거 사고 근거를 함께 적는다.

## P1 - 다음 릴리스에서 다뤄야 함

M1 순서와 상세는 `plans/0001-mvp.md`.

- [ ] 레슨 화면 오른쪽 쪽 목차 (넓은 화면만, `lessonOutline` 재사용) - `src/components/pages/lesson-page.tsx`
- [ ] 휴대폰 터치 크기: `(pointer: coarse)` 에서 재생기 버튼(현재 24px)과 목차 줄(19px)을 터치 크기로 - `src/app/globals.css`, DESIGN.md 9절 touch 테마
- [ ] 재생기 직접 입력, 전체 화면, 시나리오 프리셋 - `src/components/player/step-player.tsx`
- [ ] 대표 레슨 남은 3개(TCP 핸드셰이크, BFS, SQL 조인). 쓰기 전 `docs/domain-contract.md` assumed 규칙 출처 대조. 챕터마다 커밋, 푸시

## P2 - 가까운 로드맵

- [ ] 좁은 화면 상태도: 지금은 1배 + 가로 스크롤(OSI 는 688 단위라 휴대폰에서 받는 쪽과 PDU 오른쪽이 처음에 가려진다). 휴대폰용 세로 배치 장면이나 현재 상자로 자동 스크롤 검토 - `src/animations/*/…-demo.tsx`

- [ ] 콘텐츠 확장은 `plans/0003-content-roadmap.md` 순서로 (소챕터마다 커밋, 푸시)
- [ ] 검색 색인에 주제, 묶음 페이지 더하기(지금은 레슨만) - `src/components/shell/app-shell.tsx` `searchIndex`, `src/lib/search.ts`
- [ ] 묶음 요약 문구(묶음 페이지 제목 아래 한 줄). 지금은 주제만 요약이 있다 - `src/content/catalog.ts` GroupEntry
- [ ] 목차 기본 펼침: 레슨이 많아지면 현재 레슨이 든 묶음만 펼치는 방식 검토 - `src/components/shell/site-nav.tsx`

- [ ] 갤러리 화면 (주제별 애니메이션 목록)
- [ ] 주제별 레슨 3개 이상으로 확장 (v1.0 기준 12개)
- [ ] L2 스위치, 라우터, L4 장비 레슨

## P3 - 품질

- [ ] 휴대폰에서 재생기 옵션 줄의 긴 입력 코드(윈도우 장면 `cwd = ...; open(...)`)가 오른쪽 선을 넘는다. 공백에서만 줄을 바꾸게(keepText + min-width 0) - `src/app/globals.css` `.anim__input`

- [ ] 줄바꿈 e2e(CASE-025)는 재생기의 첫 단계 설명과 답하기 전 퀴즈만 본다. 모든 단계 설명과 퀴즈 해설도 검사 - `e2e/smoke.spec.ts` `findBrokenWords`

- [ ] `global-not-found` 는 Next 실험 기능. Next 를 올릴 때 404.html 생성과 e2e `없는 주소는 두 언어 404 화면` 을 다시 확인 - ADR-0003
- [ ] 검색 결과 키보드 이동(위아래 화살표). 지금은 Tab 으로만 이동 - `src/components/shell/site-nav.tsx`
- [ ] 훅이 실제 Claude Code 세션에서 차단하는지 관찰 기록 (지금은 합성 입력 검사만) - `scripts/hooks/`, `docs/agent-workflow.md`
- [ ] sh-design-system 에 굵기 옵션(테마)이 생기면 `src/app/globals.css` 의 굵게 덮어쓰기 제거 (ADR-0002 결과)
- [ ] 재생기 키보드 조작을 화면에 안내 (지금은 버튼 툴팁만)
- [ ] sh-design-system 에 알릴 결함: 아무것도 고르지 않은 라디오 묶음이 `:indeterminate` 에 걸려 `.sh-check` 가 네모를 그린다. 지금은 `src/app/globals.css` 에서 보정 (DESIGN.md 17.5)

## P4 - 아이디어

- [ ] 애니메이션 단계 주소 공유(`?step=3`) - 정적 내보내기에서도 클라이언트 쿼리로 가능
