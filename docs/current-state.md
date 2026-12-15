---
title: 현재 작업 상태
created: 2026-12-15
updated: 2026-12-15
domain: development
---

# 현재 작업 상태

현재 인수인계의 SSOT. 약 40줄 이내로 유지하고 상세 이력은 session-log 를 링크한다. 리드 또는 단일 작업자만 갱신한다.

- 현재 목표: `plans/0003-content-roadmap.md` 순서로 소챕터를 스스로 정해 공개. 공개: 사용법, 운영체제 프로세스 상태 전이, 리눅스 디렉터리 구조와 마운트, 네트워크 OSI 7계층과 캡슐화
- 진행 중 task_id / 담당자: 단일 작업자(에이전트). 사용자 지시: 말한 주제만 하지 말고 스스로 더할 것을 찾아 소챕터마다 검증, 커밋, 푸시. 아이디어가 바닥날 때만 묻기. 버전도 에이전트가 판단(CLAUDE.md 버전 정책). 배포(Vercel)는 한참 뒤, 사용자가 말할 때만
- 작업 기준 revision / 미커밋 변경: v0.3.1(줄바꿈, 여백, 화살표 정렬) 커밋 직후. 미커밋: `src/animations/windows-paths/`(프레임 생성기, 배치, 장면), `src/content/os/windows-paths.*`(본문 ko, en, 퀴즈 초안. 카탈로그는 아직 planned 라 이 파일이 있으면 catalog.test 1건이 실패한다)
- 원격 저장소: https://github.com/coolmarvel/sh-cs-archive (공개)
- 다음 행동: 윈도우 드라이브와 경로(출처 원문 scratchpad `win-src/`: .NET file path formats, KNOWNFOLDERID, File System Redirector, Maximum Path Length, WSL filesystems) -> 네트워크 레슨. 순서는 `plans/0003-content-roadmap.md`
- 막힌 사항 / unknown: OS-001, OS-002, NET-002 checked(사용자 확인 대기). 휴대폰 터치 크기 미적용. global-not-found 는 Next 실험 기능(ADR-0003)
- 최근 검증 (2026-12-15, v0.3.1 커밋 직전 작업 트리): e2e 50 통과, 2 의도적 건너뜀. `npm run verify` 는 윈도우 레슨 초안 3파일을 잠시 치운 상태에서 실행(session-log)
- 그 전 검증 (v0.3.0 커밋 직전 작업 트리):
  - `npm run verify:full`: typecheck, lint, format:check, Vitest, 훅 31건, build, Docker 갱신 통과. e2e 2건(옛 갈피 글자) 실패 -> 테스트 수정 후 e2e 전체 다시: 46 통과, 2 의도적 건너뜀
  - 화면 직접 확인(1920, 1440 레슨과 주제, 묶음 페이지, 휴대폰)
- 산출물: Docker 컨테이너 `sh-cs-archive-web`, http://localhost:8084 (restart unless-stopped)
- 관련 계획: [0001-mvp](plans/0001-mvp.md), [0002-reference-algomaster](plans/0002-reference-algomaster.md), [0003-content-roadmap](plans/0003-content-roadmap.md)
- 관련 이력: [session-log](session-log.md)
- 미해결 목록: [todo](todo.md)

이전 revision 의 검증 결과는 현재 revision 의 통과 증거가 아니다.
