---
title: 현재 작업 상태
created: 2026-12-15
updated: 2026-12-30
domain: development
---

# 현재 작업 상태

현재 인수인계의 SSOT. 약 40줄 이내로 유지하고 상세 이력은 session-log 를 링크한다. 리드 또는 단일 작업자만 갱신한다.

- 현재 목표: 새 주제를 작은 레슨으로 넓히기(`plans/0003-content-roadmap.md`). 먼저 저장소 밖의 초안 하나(주소창의 URL).
- 끝난 일: 스위치의 VLAN 네 편(v2.1.0)과 스패닝 트리 여섯 편(v2.2.0). 모든 장면을 새로 그리고 쪽을 가볍게 함(v2.0.0, `plans/0007-scene-quality.md`, ADR-0022, 0023). 큰 레슨 54편을 모두 작은 레슨으로 나눔(v1.9.0 ~ v1.79.0, `plans/0005-small-lessons.md`). 레슨에서 특정 언어와 프레임워크를 뺌(`plans/0006-no-language-lessons.md`). 공개 레슨 **435개**(`src/content/catalog.ts`): 작은 레슨 434편과 '이 아카이브 읽는 법'.
- 작업 기준 revision / 미커밋 변경: `v2.2.0`. 미커밋 변경 없음.
- 원격 저장소: https://github.com/coolmarvel/sh-cs-archive (공개)
- 다음 행동:
  1. **초안 하나**: 저장소 밖에 모아 둔 주소창의 URL 을 새 장면과 작은 레슨으로. 초안은 옛 도구로 그린 것이라 글과 사실만 가져온다
  2. `plans/0003-content-roadmap.md` 의 새 주제를 작은 레슨 방식으로. 확인용 서버 같은 실험은 Docker 로 띄운다
- 작업 규칙 요약: 한 단계가 끝날 때마다 검증, 커밋, 푸시해 운영에 반영하고 보고 뒤에도 멈추지 않는다(사용자 지시 2026-12-26). 버전은 에이전트가 판단(`CLAUDE.md` 버전 정책). 본보기 레슨 `network/nat-translation`, 규칙 `docs/writing-guide.md`("레슨 글", "장면"). 장면은 `npm run scenes -- sheet <slug> --view=both` 로 모든 단계를 눈으로 보고 `audit` 로 잰다. 눈에 띄게 모양을 바꾸는 일은 견본을 먼저 보이고 확인을 받는다(사용자 요청 2026-12-29). 레슨을 새로 쓰거나 크게 고치면 쓰지 않은 에이전트가 원문과 다시 견준다. 본문과 요약에 가운뎃점 금지(`CASE-025`), 단일 시나리오 단계 링크는 `s=0` 생략.
- 개발 환경: 윈도우 10, `D:\develop\sh-cs-archive`. 고치기와 git 은 윈도우에서, 서식 검사, 린트, 타입, 시험, 빌드, 브라우저 검사와 8084 서버는 **작업 컨테이너** 안에서 한다(ADR-0021). `npm run docker:up` 으로 켜고 `npm run docker:run -- npm run verify` 처럼 돌린다. 논리 프로세서 넷, 메모리 4GB, 브라우저 3개까지. 무거운 명령은 한 번에 하나.
- 막힌 사항 / unknown: 없음. 레슨 규칙은 모두 confirmed. `global-not-found` 는 Next 실험 기능(ADR-0003).
- 최근 검증 (v2.2.0, 2026-12-30, 작업 컨테이너): 훅 31, 타입, 린트, 서식, Vitest 478파일 4,081건, 빌드 24.2초(메모리 꼭대기 1,392MB), e2e 1,044건 가운데 통과 1,037, 건너뜀 7, 실패 0(10.7분). 그 뒤 RSTP 글의 도입과 요약에 남아 있던 옛 값 하나(0.05초 안)를 0.02초 안으로 맞추고, 정적 검사와 빌드, 그 레슨들의 e2e 71건을 다시 통과했다. 그림 검사는 장면 435개의 23,000단계에서 걸린 것 0. 눈으로 본 것: 새 레슨 여섯 편과 묶음 쪽, 네트워크 주제 쪽을 데스크톱 12쪽과 휴대폰 18쪽, 콘솔 오류 0
- 산출물: 운영 https://sh-cs-archive.coolmarvel.com (Vercel, main 푸시마다 자동 배포, ADR-0013, `guides/deploy.md`). 로컬은 http://localhost:8084 (작업 컨테이너)
- 관련 계획과 결정: [0007-scene-quality](plans/0007-scene-quality.md), [0003-content-roadmap](plans/0003-content-roadmap.md), [0005-small-lessons](plans/0005-small-lessons.md), [0006-no-language-lessons](plans/0006-no-language-lessons.md), [ADR-0015](adr/0015-fixed-stage.md), [ADR-0017](adr/0017-e2e-optimization.md), [ADR-0019](adr/0019-search-index-file.md), [ADR-0020](adr/0020-recover-from-missing-files.md), [ADR-0021](adr/0021-dev-container.md), [ADR-0022](adr/0022-scene-kit.md), [ADR-0023](adr/0023-light-pages.md)
- 관련 이력: [session-log](session-log.md)
- 미해결 목록: [todo](todo.md)

이전 revision 의 검증 결과는 현재 revision 의 통과 증거가 아니다.
