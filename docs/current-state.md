---
title: 현재 작업 상태
created: 2026-12-15
updated: 2026-12-18
domain: development
---

# 현재 작업 상태

현재 인수인계의 SSOT. 약 40줄 이내로 유지하고 상세 이력은 session-log 를 링크한다. 리드 또는 단일 작업자만 갱신한다.

- 현재 목표: 공개한 레슨 54편을 모두 작은 레슨과 새 장면으로 나누기(`plans/0005-small-lessons.md`, 사용자 피드백 2026-12-17). 끝난 것: NAT 와 사설 주소, OSI 7계층, 이더넷과 ARP, 서브넷과 라우팅, TCP 와 UDP(저마다 7편). 공개한 레슨의 목록은 `src/content/catalog.ts`
- 진행 중 task_id / 담당자: 단일 작업자(에이전트). 사용자 지시: 말한 주제만 하지 말고 스스로 더할 것을 찾아 소챕터마다 검증, 커밋, 푸시. 아이디어가 바닥날 때만 묻기. 버전도 에이전트가 판단(CLAUDE.md 버전 정책). main 푸시가 곧 운영 배포
- 작업 기준 revision / 미커밋 변경: v1.12.0(TCP 와 UDP 나누기). 미커밋 변경 없음
- 원격 저장소: https://github.com/coolmarvel/sh-cs-archive (공개)
- 다음 행동: 아래 초안을 위에서부터 하나씩 화면 확인, 합치기, 검증, 공개. 초안과 합치는 스크립트, 순서는 저장소 밖 에이전트 메모리 폴더 옆 `drafts/split/README.md`

| 초안 | 편수 | 글과 장면 | 사실 재대조 | 화면 확인 |
|---|---|---|---|---|
| IP 헤더 | 7 | 끝 | 끝, 반영함 | 남음 |
| TCP 연결 | 10 | 끝 | 끝, 반영함 | 남음 |
| 포트와 소켓 | 10 | 초안 끝 | 끝(출처 문구 1곳 수정 예정) | 남음 |
| TCP 흐름 제어 | 10 | 초안 끝 | 끝(옛 링크 2곳 갱신 예정) | 남음 |

- 그다음: 계획의 2차 나머지(DNS, DHCP, ICMP, 조각화, HTTP, HTTPS), 3차(자료구조와 알고리즘), 4차(운영체제), 5차(데이터베이스). 하는 법은 `docs/writing-guide.md` "레슨 글", "장면", 본보기는 `network/nat-translation`. PC 부하를 낮게(`scripts/light.sh`, 무거운 일은 한 번에 하나). 옛 방식의 초안 셋(위상 정렬, VLAN 과 스패닝 트리, 주소창의 URL)도 새 장면과 작은 레슨으로 바꿔야 한다
- 막힌 사항 / unknown: 로컬 Docker Desktop 엔진이 WSL 에서 꺼져 있어 `npm run docker:up` 미실행(정적 `out/` 으로 전체 e2e 통과, 운영 배포는 Vercel 자동 빌드). 레슨 규칙(OS-001 ~ 020, NET-001 ~ 015, DSA-001 ~ 010, DB-001 ~ 009)은 모두 confirmed(v1.0.2, 사용자 위임 2026-12-16). global-not-found 는 Next 실험 기능(ADR-0003)
- 최근 검증: `npm run verify` 통과(Vitest 137파일 2,049개, 훅 31건, 빌드 259쪽). 정적 `out/` 서버로 Playwright 전체 e2e 통과(528 통과, 8 건너뜀, 실패 0, 32.0분). Docker 갱신은 미실행
- 산출물: 운영 https://sh-cs-archive.coolmarvel.com (Vercel, main 푸시마다 자동 배포, ADR-0013, `guides/deploy.md`). 로컬 Docker 컨테이너 `sh-cs-archive-web`, http://localhost:8084 (restart unless-stopped)
- 관련 계획: [0001-mvp](plans/0001-mvp.md), [0002-reference-algomaster](plans/0002-reference-algomaster.md), [0003-content-roadmap](plans/0003-content-roadmap.md), [0004-readability](plans/0004-readability.md), [0005-small-lessons](plans/0005-small-lessons.md)
- 관련 이력: [session-log](session-log.md)
- 미해결 목록: [todo](todo.md)

이전 revision 의 검증 결과는 현재 revision 의 통과 증거가 아니다.
