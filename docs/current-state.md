---
title: 현재 작업 상태
created: 2026-12-15
updated: 2026-12-15
domain: development
---

# 현재 작업 상태

현재 인수인계의 SSOT. 약 40줄 이내로 유지하고 상세 이력은 session-log 를 링크한다. 리드 또는 단일 작업자만 갱신한다.

- 현재 목표: `plans/0003-content-roadmap.md` 순서로 소챕터를 스스로 정해 공개. 공개: 사용법, 운영체제 프로세스 상태 전이, 네트워크 OSI 7계층과 캡슐화
- 진행 중 task_id / 담당자: 단일 작업자(에이전트). 사용자 지시: 말한 주제만 하지 말고 스스로 더할 것을 찾아 소챕터마다 검증, 커밋, 푸시. 아이디어가 바닥날 때만 묻기. 배포(Vercel)는 한참 뒤, 사용자가 말할 때만
- 작업 기준 revision / 미커밋 변경: v0.1.8 커밋 직후. 미커밋: `src/animations/linux-paths/`(리눅스 레슨 애니메이션, 테스트 통과, 아직 레슨에 연결 안 함)
- 원격 저장소: https://github.com/coolmarvel/sh-cs-archive (공개)
- 다음 행동: 리눅스 디렉터리 구조와 마운트(출처 원문은 scratchpad 에 받아 둠: FHS 3.0, kernel sysfs/proc, man hier, path_resolution) -> 윈도우 경로
- 막힌 사항 / unknown: OS-001, NET-002 checked(사용자 확인 대기). 휴대폰 터치 크기 미적용. global-not-found 는 Next 실험 기능(ADR-0003)
- 최근 검증 (2026-12-15, v0.1.8 커밋 직전 작업 트리):
  - `npm run verify` 통과: typecheck, lint, format:check, Vitest 68건, 훅 합성 입력 31건, build
  - Docker 갱신 후 e2e 40건 통과, 2건 의도적 건너뜀(넓은 화면 전용 검사의 mobile 쪽)
  - 화면 직접 확인(OSI 장면: TCP/IP 묶음 틀, 헤더 값 말풍선, 6계층 바이트 표, 두 언어, desktop, mobile)
- 산출물: Docker 컨테이너 `sh-cs-archive-web`, http://localhost:8084 (restart unless-stopped)
- 관련 계획: [0001-mvp](plans/0001-mvp.md), [0002-reference-algomaster](plans/0002-reference-algomaster.md), [0003-content-roadmap](plans/0003-content-roadmap.md)
- 관련 이력: [session-log](session-log.md)
- 미해결 목록: [todo](todo.md)

이전 revision 의 검증 결과는 현재 revision 의 통과 증거가 아니다.
