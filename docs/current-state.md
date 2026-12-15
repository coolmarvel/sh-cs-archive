---
title: 현재 작업 상태
created: 2026-12-15
updated: 2026-12-15
domain: development
---

# 현재 작업 상태

현재 인수인계의 SSOT. 약 40줄 이내로 유지하고 상세 이력은 session-log 를 링크한다. 리드 또는 단일 작업자만 갱신한다.

- 현재 목표: M1 레슨을 챕터 하나씩 공개. 공개: 사용법, 운영체제 프로세스 상태 전이(+ 퀴즈 부품)
- 진행 중 task_id / 담당자: 단일 작업자(에이전트). 사용자 지시: 챕터마다 검증 후 커밋, 푸시하며 다음 단계를 스스로 이어 간다. 배포(Vercel)는 한참 뒤, 사용자가 말할 때만
- 작업 기준 revision / 미커밋 변경: v0.1.2 챕터 1 커밋 직후
- 원격 저장소: https://github.com/coolmarvel/sh-cs-archive (공개)
- 다음 행동: 챕터 2 OSI 7계층과 캡슐화 -> TCP 핸드셰이크 -> BFS(직접 입력) -> SQL 조인
- 막힌 사항 / unknown: OS-001 은 checked(사용자 확인 대기). NET-001, DSA-001, DB-001 은 출처 대조 후 공개. 휴대폰 터치 크기 미적용(M1 3번). global-not-found 는 Next 실험 기능(ADR-0003)
- 최근 검증 (2026-12-15, v0.1.2 커밋 직전 작업 트리):
  - `npm run verify` 통과: typecheck, lint, format:check, Vitest 40건, 훅 합성 입력 31건, build
  - Docker 갱신 후 e2e 24건 통과, 2건 의도적 건너뜀(넓은 화면 전용 검사의 mobile 쪽)
  - 두 뷰포트 스크린샷 육안 확인(운영체제 재생기, 퀴즈)
- 산출물: Docker 컨테이너 `sh-cs-archive-web`, http://localhost:8084 (restart unless-stopped)
- 관련 계획: [0001-mvp](plans/0001-mvp.md), [0002-reference-algomaster](plans/0002-reference-algomaster.md)
- 관련 이력: [session-log](session-log.md)
- 미해결 목록: [todo](todo.md)

이전 revision 의 검증 결과는 현재 revision 의 통과 증거가 아니다.
