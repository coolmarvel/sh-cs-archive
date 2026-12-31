---
title: 현재 작업 상태
created: 2026-12-15
updated: 2026-12-31
domain: development
---

# 현재 작업 상태

현재 인수인계의 SSOT. 약 40줄 이내로 유지하고 상세 이력은 session-log 를 링크한다. 리드 또는 단일 작업자만 갱신한다.

- 현재 목표: 새 주제를 작은 레슨으로 넓히기(`plans/0003-content-roadmap.md`). 다음은 알고리즘의 빠르기를 말하는 법(시간 복잡도).
- 끝난 일: 스위치의 VLAN 네 편(v2.1.0), 스패닝 트리 여섯 편(v2.2.0), 주소창에서 화면까지 열세 편(v2.3.0, v2.4.0). 저장소 밖에서 기다리던 초안은 모두 올렸다. 리눅스의 환경 변수와 PATH 여덟 편(v2.5.0), 사용자와 그룹과 sudo 아홉 편(v2.6.0), apt 와 의존성 열 편(v2.7.0). 윈도우의 NTFS 권한 일곱 편(v2.8.0)과 링크 여덟 편(v2.9.0). 네트워크의 라우팅 프로토콜 아홉 편(v2.10.0)과 길이 여럿일 때 여덟 편(v2.11.0), 부하 분산 장비 여섯 편(v2.12.0)과 어느 서버로 보낼까 다섯 편(v2.13.0), 공유기 뒤의 두 사람을 잇기 다섯 편(v2.14.0), 글자에 번호 붙이기 다섯 편(v2.15.0), 번호를 바이트로 적기 다섯 편(v2.16.0), 구조를 바이트로 적기 일곱 편(v2.17.0). 데이터베이스의 실행 계획 읽기 여덟 편(v2.18.0). 리눅스의 셸이 한 줄을 읽는 법 여덟 편(v2.19.0). 알고리즘 장면 열하나에 값을 직접 넣어 보기(v2.20.0, ADR-0024). 레슨의 애니메이션만 이어서 보는 모음(v2.21.0, ADR-0025). 모든 장면을 새로 그리고 쪽을 가볍게 함(v2.0.0, `plans/0007-scene-quality.md`, ADR-0022, 0023). 큰 레슨 54편을 모두 작은 레슨으로 나눔(v1.9.0 ~ v1.79.0, `plans/0005-small-lessons.md`). 레슨에서 특정 언어와 프레임워크를 뺌(`plans/0006-no-language-lessons.md`). 공개 레슨 **556개**(`src/content/catalog.ts`): 작은 레슨 555편과 '이 아카이브 읽는 법'.
- 작업 기준 revision / 미커밋 변경: `v2.21.0`. 미커밋 변경 없음.
- 원격 저장소: https://github.com/coolmarvel/sh-cs-archive (공개)
- 다음 행동:
  1. **시간 복잡도 묶음**(`plans/0003-content-roadmap.md` 다음 차례 12번): 걸음 세기, 늘어나는 모양, 빅오, 로그, 겹친 반복, 가장 나쁠 때와 보통 때, 메모리와 맞바꾸기를 작은 레슨으로. 장면에 `n` 을 직접 넣어 볼 수 있게 한다(ADR-0024). 이어서 13번부터 차례로.
  2. `plans/0003-content-roadmap.md` 의 새 주제를 작은 레슨 방식으로. 확인용 서버 같은 실험은 Docker 로 띄운다
- 작업 규칙 요약: 한 단계가 끝날 때마다 검증, 커밋, 푸시해 운영에 반영하고 보고 뒤에도 멈추지 않는다(사용자 지시 2026-12-26). 버전은 에이전트가 판단(`CLAUDE.md` 버전 정책). 본보기 레슨 `network/nat-translation`, 규칙 `docs/writing-guide.md`("레슨 글", "장면"). 장면은 `npm run scenes -- sheet <slug> --view=both` 로 모든 단계를 눈으로 보고 `audit` 로 잰다. 눈에 띄게 모양을 바꾸는 일은 견본을 먼저 보이고 확인을 받는다(사용자 요청 2026-12-29). 레슨을 새로 쓰거나 크게 고치면 쓰지 않은 에이전트가 원문과 다시 견준다. 본문과 요약에 가운뎃점 금지(`CASE-025`), 단일 시나리오 단계 링크는 `s=0` 생략.
- 개발 환경: 윈도우 10, `D:\develop\sh-cs-archive`. 고치기와 git 은 윈도우에서, 서식 검사, 린트, 타입, 시험, 빌드, 브라우저 검사와 8084 서버는 **작업 컨테이너** 안에서 한다(ADR-0021). `npm run docker:up` 으로 켜고 `npm run docker:run -- npm run verify` 처럼 돌린다. 논리 프로세서 넷, 메모리 4GB, 브라우저 3개까지. 무거운 명령은 한 번에 하나.
- 막힌 사항 / unknown: 없음. 레슨 규칙은 모두 confirmed. `global-not-found` 는 Next 실험 기능(ADR-0003).
- 최근 검증 (v2.21.0, 2026-12-31, 작업 컨테이너): 훅 31, 타입, 린트, 서식, Vitest 602파일 5,718건, 빌드 35초(메모리 꼭대기 1,571MB), e2e 1,326건 가운데 통과 1,319, 건너뜀 7(14.5분). 그림 검사는 장면 556개에서 걸린 것 0(그림은 그대로이고 이름만 바뀜). 눈으로 본 것: 모음의 첫 쪽과 주제 쪽, 묶음 쪽의 링크, 사용법의 새 절을 두 화면과 두 언어로. 느린 망(지연 150ms)에서 장면을 여섯 번 넘기니 저마다 파일 하나에 0.21 ~ 0.25초이고, 재생기가 비는 순간과 화면 흔들림이 없었다. 콘솔 오류 0
- 산출물: 운영 https://sh-cs-archive.coolmarvel.com (Vercel, main 푸시마다 자동 배포, ADR-0013, `guides/deploy.md`). 로컬은 http://localhost:8084 (작업 컨테이너)
- 관련 계획과 결정: [0007-scene-quality](plans/0007-scene-quality.md), [0003-content-roadmap](plans/0003-content-roadmap.md), [0005-small-lessons](plans/0005-small-lessons.md), [0006-no-language-lessons](plans/0006-no-language-lessons.md), [ADR-0015](adr/0015-fixed-stage.md), [ADR-0017](adr/0017-e2e-optimization.md), [ADR-0019](adr/0019-search-index-file.md), [ADR-0020](adr/0020-recover-from-missing-files.md), [ADR-0021](adr/0021-dev-container.md), [ADR-0022](adr/0022-scene-kit.md), [ADR-0023](adr/0023-light-pages.md), [ADR-0024](adr/0024-your-own-values.md), [ADR-0025](adr/0025-animation-playlists.md)
- 관련 이력: [session-log](session-log.md)
- 미해결 목록: [todo](todo.md)

이전 revision 의 검증 결과는 현재 revision 의 통과 증거가 아니다.
