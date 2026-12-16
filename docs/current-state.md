---
title: 현재 작업 상태
created: 2026-12-15
updated: 2026-12-15
domain: development
---

# 현재 작업 상태

현재 인수인계의 SSOT. 약 40줄 이내로 유지하고 상세 이력은 session-log 를 링크한다. 리드 또는 단일 작업자만 갱신한다.

- 현재 목표: `plans/0003-content-roadmap.md` 순서로 소챕터를 스스로 정해 공개. 공개: 사용법, 운영체제 프로세스 상태 전이, 리눅스 디렉터리 구조와 마운트, 윈도우 드라이브와 경로, 네트워크 OSI 7계층과 캡슐화, TCP 와 UDP, IP 헤더와 TTL, 리눅스 파일 권한과 umask, 자료구조 너비 우선 탐색(BFS), 윈도우 환경 변수와 PATH, 데이터베이스 SQL 조인, 자료구조 깊이 우선 탐색(DFS), 다익스트라 최단 경로, 운영체제 리눅스 파일 서술자와 파이프, 데이터베이스 SQL GROUP BY 와 집계, 인덱스와 B-트리, 네트워크 이더넷 프레임과 MAC, ARP, 운영체제 리눅스 프로세스와 시그널, 윈도우 레지스트리 구조, 네트워크 TCP 3-way 핸드셰이크와 연결 종료(준비 중 레슨 없음), 자료구조 힙과 우선순위 큐, 데이터베이스 격리 수준과 이상 현상, 네트워크 서브넷과 라우팅 표, DNS 이름 풀이, 윈도우 서비스와 프로세스, 자료구조 병합 정렬과 퀵 정렬, 데이터베이스 MVCC 와 스냅숏, 네트워크 NAT 와 사설 주소, HTTP 요청과 응답, 운영체제 systemd 와 유닛, 경쟁 상태와 뮤텍스, 네트워크 ICMP 와 ping, traceroute, 데이터베이스 잠금과 교착 상태, 네트워크 HTTPS 와 TLS 핸드셰이크, 운영체제 리눅스 cron 과 systemd timer, 운영체제 교착 상태와 잠금 순서, 운영체제 세마포어와 생산자 소비자, 네트워크 IP 조각화와 MTU, 데이터베이스 WAL 과 장애 복구, 운영체제 페이징과 주소 변환, 네트워크 포트와 소켓, 자료구조 해시 테이블과 충돌 처리, 운영체제 페이지 교체, 운영체제 메모리 매핑과 mmap, 자료구조와 알고리즘 이진 탐색, 데이터베이스 복제와 WAL 보내기. 화면 기능: 애니메이션 단계 주소(v0.37.0, ADR-0010: `?s=1&step=3#anim-1` 로 시나리오와 단계를 열고, 조작 줄 단추로 지금 단계 주소 복사. v0.40.0 레슨 글 안의 "바로 가기" 링크, v0.41.1 장면이 있는 레슨 모두), 재생기 전체 화면(v0.41.0, ADR-0011: 조작 줄 단추와 F 키, 아이폰은 단추 없음), 터치 화면 크기(v0.21.1, ADR-0009: `(pointer: coarse)` 에서 누르기 칸 44px, 휴대폰 목차 서랍 85%), 넓은 장면의 좁은 배치(v0.18.0, ADR-0008: ARP, 시그널, 레지스트리, TCP, 프로세스 상태도 v0.21.2, 격리 수준, 라우팅 표, IP TTL v0.23.1, DNS, TCP 와 UDP v0.25.1, MVCC, 윈도우 경로 v0.27.2, PATH 찾기 v0.27.3, NAT, HTTP, systemd, 리눅스 경로와 권한 v0.30.1, 경쟁 상태, OSI v0.31.1: 코드 패널 없는 장면 모두, ICMP v0.32.0, 잠금 v0.33.0, HTTPS v0.34.0, cron v0.35.0, 교착 상태 v0.36.0, 세마포어 v0.38.0, IP 조각화 v0.39.0), 넓은 화면의 레슨 오른쪽 쪽 목차(v0.13.0, 피드백 반영 v0.14.1: 왼쪽 목차 | 본문 | 쪽 목차 세 영역, 한 줄 줄임과 한 줄 말풍선, 점선 트리)
- 진행 중 task_id / 담당자: 단일 작업자(에이전트). 사용자 지시: 말한 주제만 하지 말고 스스로 더할 것을 찾아 소챕터마다 검증, 커밋, 푸시. 아이디어가 바닥날 때만 묻기. 버전도 에이전트가 판단(CLAUDE.md 버전 정책). 배포(Vercel)는 한참 뒤, 사용자가 말할 때만
- 작업 기준 revision / 미커밋 변경: v0.49.0(데이터베이스 레슨 "복제와 WAL 보내기")
- 원격 저장소: https://github.com/coolmarvel/sh-cs-archive (공개)
- 다음 행동: TCP 흐름 제어와 혼잡 제어(포크 초안 중) -> CPU 스케줄링 비교(포크 초안 중) -> 동적 계획법(포크 초안 중) -> fork, exec, wait. 순서는 `plans/0003-content-roadmap.md` "다음 차례"
- 막힌 사항 / unknown: v1.0 의 레슨 수 기준은 채웠다(운영체제 17, 네트워크 13, 자료구조 7, 데이터베이스 8, 모두 애니메이션과 퀴즈). 남은 기준인 규칙 confirmed 는 사용자 확인 대기. OS-001, OS-002, OS-003, NET-002, NET-003, NET-004, OS-004, OS-005, OS-006, NET-005, OS-007, OS-008, OS-009, OS-010, OS-011, NET-001, DSA-001, DSA-002, DSA-003, DSA-004, DSA-005, DB-001, DB-002, DB-003, DB-004, DB-005, NET-006, NET-007, NET-008, NET-009, NET-010, DB-006, NET-011, OS-012, OS-013, OS-014, NET-012, DB-007, OS-015, NET-013, DSA-006, OS-016, OS-017, DSA-007, DB-008 checked(사용자 확인 대기). global-not-found 는 Next 실험 기능(ADR-0003)
- 최근 검증: v0.49.0: `npm run verify:full` 409 통과 + 시간 한도를 고친 시험 넷을 다시 돌려 통과, `npm run verify` 통과(Vitest 79 파일 1154 시험).
- 산출물: Docker 컨테이너 `sh-cs-archive-web`, http://localhost:8084 (restart unless-stopped)
- 관련 계획: [0001-mvp](plans/0001-mvp.md), [0002-reference-algomaster](plans/0002-reference-algomaster.md), [0003-content-roadmap](plans/0003-content-roadmap.md)
- 관련 이력: [session-log](session-log.md)
- 미해결 목록: [todo](todo.md)

이전 revision 의 검증 결과는 현재 revision 의 통과 증거가 아니다.
