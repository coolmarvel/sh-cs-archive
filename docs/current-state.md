---
title: 현재 작업 상태
created: 2026-12-15
updated: 2026-12-29
domain: development
---

# 현재 작업 상태

현재 인수인계의 SSOT. 약 40줄 이내로 유지하고 상세 이력은 session-log 를 링크한다. 리드 또는 단일 작업자만 갱신한다.

- 현재 목표: **모든 장면의 그림 다시 만들기**(`plans/0007-scene-quality.md`, 사용자 피드백 2026-12-29, **v2.0.0** 부터). 상자, 화살표, 쌓은 모양, 장비 그림, 장면 안의 글꼴을 바꾼다. 장면의 내용, 길이, 단계 수는 줄이지 않고 쪽을 가볍게 만든다(같은 날의 요청).
- 끝난 일: 큰 레슨 54편을 모두 작은 레슨으로 나눔(v1.9.0 ~ v1.79.0, `plans/0005-small-lessons.md`). 레슨에서 특정 언어와 프레임워크를 뺌(`plans/0006-no-language-lessons.md`). 공개 레슨 **425개**(`src/content/catalog.ts`): 작은 레슨 424편과 '이 아카이브 읽는 법'.
- 작업 기준 revision / 미커밋 변경: `v1.79.1`(옛 장면 부품을 걷고, 개발과 검사를 작업 컨테이너로 옮김). 미커밋 변경 없음.
- 원격 저장소: https://github.com/coolmarvel/sh-cs-archive (공개)
- 다음 행동:
  1. **장면 그림 다시 만들기**: 공용 도구(`src/components/stage/`)를 새로 쓰고, 장면마다 코드를 따로 받게 나누고, 견본을 사용자에게 보인 뒤 묶음 차례로 다듬는다. 순서와 규칙은 `plans/0007`. 피드백 그림 11장은 `feedback/` 에 있다
  2. **초안 둘**: 저장소 밖에 모아 둔 VLAN(4편)과 스패닝 트리(6편), 주소창의 URL 을 새 장면과 작은 레슨으로
  3. `plans/0003-content-roadmap.md` 의 새 주제를 작은 레슨 방식으로. 확인용 서버 같은 실험은 Docker 로 띄운다
- 작업 규칙 요약: 한 단계가 끝날 때마다 검증, 커밋, 푸시해 운영에 반영하고 보고 뒤에도 멈추지 않는다(사용자 지시 2026-12-26). 버전은 에이전트가 판단(`CLAUDE.md` 버전 정책). 본보기 레슨 `network/nat-translation`, 규칙 `docs/writing-guide.md`("레슨 글", "장면"). 레슨을 새로 쓰거나 크게 고치면 쓰지 않은 에이전트가 원문과 다시 견준다. 본문과 요약에 가운뎃점 금지(`CASE-025`), 단일 시나리오 단계 링크는 `s=0` 생략.
- 개발 환경: 윈도우 10, `D:\develop\sh-cs-archive`. 고치기와 git 은 윈도우에서, 서식 검사, 린트, 타입, 시험, 빌드, 브라우저 검사와 8084 서버는 **작업 컨테이너** 안에서 한다(ADR-0021). `npm run docker:up` 으로 켜고 `npm run docker:run -- npm run verify` 처럼 돌린다. 논리 프로세서 넷, 메모리 4GB, 브라우저 3개까지. 무거운 명령은 한 번에 하나.
- 막힌 사항 / unknown: 없음. 레슨 규칙은 모두 confirmed. `global-not-found` 는 Next 실험 기능(ADR-0003).
- 최근 검증 (v1.79.1, 2026-12-29, 작업 컨테이너): 타입, 린트, 서식, 훅 31건, Vitest 466파일 3,944건, 빌드 통과. 전체 e2e 938건에서 처음에는 통과 930, 건너뜀 7, 실패 1(`NUL.a?b` 가 줄 사이에서 갈라짐). 고쳐 다시 빌드한 뒤 모든 쪽 스윕과 전체 화면 14건, 나머지 스모크 68건을 다시 돌려 모두 통과했다(건너뜀 6).
- 산출물: 운영 https://sh-cs-archive.coolmarvel.com (Vercel, main 푸시마다 자동 배포, ADR-0013, `guides/deploy.md`). 로컬은 http://localhost:8084 (작업 컨테이너)
- 관련 계획과 결정: [0007-scene-quality](plans/0007-scene-quality.md), [0003-content-roadmap](plans/0003-content-roadmap.md), [0005-small-lessons](plans/0005-small-lessons.md), [0006-no-language-lessons](plans/0006-no-language-lessons.md), [ADR-0015](adr/0015-fixed-stage.md), [ADR-0017](adr/0017-e2e-optimization.md), [ADR-0019](adr/0019-search-index-file.md), [ADR-0020](adr/0020-recover-from-missing-files.md), [ADR-0021](adr/0021-dev-container.md)
- 관련 이력: [session-log](session-log.md)
- 미해결 목록: [todo](todo.md)

이전 revision 의 검증 결과는 현재 revision 의 통과 증거가 아니다.
