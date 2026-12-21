---
title: 현재 작업 상태
created: 2026-12-15
updated: 2026-12-21
domain: development
---

# 현재 작업 상태

현재 인수인계의 SSOT. 약 40줄 이내로 유지하고 상세 이력은 session-log 를 링크한다. 리드 또는 단일 작업자만 갱신한다.

- 현재 목표: (1) 레슨에서 자바와 특정 언어, 프레임워크 빼기(`plans/0006-no-language-lessons.md`, 사용자 지시 2026-12-21). (2) 공개한 레슨 54편을 모두 작은 레슨과 새 장면으로 나누기(`plans/0005-small-lessons.md`, 사용자 피드백 2026-12-17). **18/54 완료**(네트워크 15묶음 전체 + 운영체제 3묶음: 프로세스 상태 전이 3편, fork, exec, wait 9편, CPU 스케줄링 11편, 작은 레슨 136편). 현재 공개 레슨 총 173개(`src/content/catalog.ts`, v1.25.1 에서 자바 전용 레슨 7편을 뺌). 나누기를 모두 마치면 `plans/0003-content-roadmap.md` 의 아직 만들지 않은 항목을 같은 작은 레슨 방식으로 만든다(사용자 확인 2026-12-21)
- 진행 중 task_id / 담당자: Claude Code 가 Antigravity 에게서 이어받아(2026-12-21) 3차 운영체제 셋째 묶음(CPU 스케줄링 11편, 자바 레슨 한 편은 사용자 지시로 뺌)을 마침. 이어서 `plans/0006` 의 자바 빼기(v1.25.1, v1.25.2)를 마침. 지금은 경쟁 상태와 뮤텍스(언어 없이 다시 설계)를 쓰는 중. 사용자 지시: 소챕터(묶음)마다 검증, 커밋, 푸시하며 버전은 에이전트가 판단(CLAUDE.md 버전 정책). main 푸시가 곧 운영 배포
- 작업 기준 revision / 미커밋 변경: v1.25.2(작은 레슨 94편에서 자바 빼기). 커밋, 푸시 직후 미커밋 변경 없음
- 원격 저장소: https://github.com/coolmarvel/sh-cs-archive (공개)
- 다음 행동 0 (사용자 지시 2026-12-21): 작은 레슨의 자바 빼기는 v1.25.2 에서 끝(작은 레슨 136편의 글, 퀴즈, 장면 문자열에 자바와 다른 언어 이름 0). 아직 나누지 않은 큰 레슨은 나눌 때 언어 없이 쓴다(`plans/0006` 4절). 지금은 경쟁 상태와 뮤텍스(v1.26.0)를 언어 없이 12편으로 다시 설계해 작성 에이전트 셋이 세션 scratchpad 의 `race/R1 ~ R3` 에서 쓰는 중(계획 `race/PLAN-v2.md`, 세션이 끝나면 사라질 수 있음). 사용자 지시: 이 묶음까지 커밋, 푸시하고 잠시 쉰다.
- 다음 행동 (사용자 지정 순서 2026-12-18, 상세 절차는 `plans/0005-small-lessons.md` 하단 참고):
  1. **3차 운영체제 (17편 남음)**: **경쟁 상태와 뮤텍스**(`race-mutex`, v1.26.0) ~ 윈도우 서비스(자료구조보다 먼저)
  2. **4차 자료구조와 알고리즘 (10편)**: 배열과 연결 리스트 ~ 동적 계획법
  3. **5차 데이터베이스 (9편)**: SQL 조인 ~ 복제
  4. **마무리**: 저장소 밖 옛 방식 초안 3편(위상 정렬, VLAN 과 스패닝 트리, 주소창의 URL) 새 스타일 전환, 남은 옛 장면 부품, CSS, 링크, 사례 정리 -> 이후 `plans/0003-content-roadmap.md` 새 주제를 작은 레슨 스타일로 추가
- 작업 규칙 요약: 본보기 `network/nat-translation`, 규칙 `docs/writing-guide.md`("레슨 글", "장면"), 새 장면 도구 `src/components/stage/*`. **독립 사실 재대조 필수**(옛 confirmed 문장도 원문 재확인). **PC 부하 낮게**(`scripts/light.sh` 필수, 무거운 명령 한 번에 하나, `E2E_WORKERS=3`). 본문, 요약에는 가운뎃점 대신 쉼표나 조사 사용(줄바꿈 시험 CASE-025), 단일 시나리오 단계 링크에는 `s=0` 생략.
- 막힌 사항 / unknown: 없음. 사용자가 Docker Desktop 을 켜서(2026-12-21) v1.24.0 부터 `npm run verify:full`(Docker 갱신 포함)을 다시 돌린다. 레슨 규칙은 모두 confirmed(v1.0.2). `global-not-found` 는 Next 실험 기능(ADR-0003).
- 최근 검증: v1.25.2 `E2E_WORKERS=3 scripts/light.sh npm run verify:full` 통과(Vitest 221파일 2,188개, 훅 31건, 빌드 501쪽, Docker 갱신, Playwright 632 통과, 8 건너뜀, 실패 0). 바꾼 장면 `http-redirects` 영어판 스크린샷 확인
- 산출물: 운영 https://sh-cs-archive.coolmarvel.com (Vercel, main 푸시마다 자동 배포, ADR-0013, `guides/deploy.md`). 로컬 Docker 컨테이너 `sh-cs-archive-web`, http://localhost:8084 (restart unless-stopped)
- 관련 계획: [0001-mvp](plans/0001-mvp.md), [0002-reference-algomaster](plans/0002-reference-algomaster.md), [0003-content-roadmap](plans/0003-content-roadmap.md), [0004-readability](plans/0004-readability.md), [0005-small-lessons](plans/0005-small-lessons.md), [0006-no-language-lessons](plans/0006-no-language-lessons.md)
- 관련 이력: [session-log](session-log.md)
- 미해결 목록: [todo](todo.md)

이전 revision 의 검증 결과는 현재 revision 의 통과 증거가 아니다.
