---
title: 현재 작업 상태
created: 2026-12-15
updated: 2026-12-15
domain: development
---

# 현재 작업 상태

현재 인수인계의 SSOT. 약 40줄 이내로 유지하고 상세 이력은 session-log 를 링크한다. 리드 또는 단일 작업자만 갱신한다.

- 현재 목표: `plans/0003-content-roadmap.md` 순서로 소챕터를 스스로 정해 공개. 공개: 사용법, 운영체제 프로세스 상태 전이, 리눅스 디렉터리 구조와 마운트, 윈도우 드라이브와 경로, 네트워크 OSI 7계층과 캡슐화, TCP 와 UDP, IP 헤더와 TTL, 리눅스 파일 권한과 umask, 자료구조 너비 우선 탐색(BFS), 윈도우 환경 변수와 PATH, 데이터베이스 SQL 조인, 자료구조 깊이 우선 탐색(DFS), 다익스트라 최단 경로, 운영체제 리눅스 파일 서술자와 파이프, 데이터베이스 SQL GROUP BY 와 집계, 인덱스와 B-트리, 네트워크 이더넷 프레임과 MAC, ARP, 운영체제 리눅스 프로세스와 시그널, 윈도우 레지스트리 구조, 네트워크 TCP 3-way 핸드셰이크와 연결 종료(준비 중 레슨 없음), 자료구조 힙과 우선순위 큐, 데이터베이스 격리 수준과 이상 현상, 네트워크 서브넷과 라우팅 표, DNS 이름 풀이, 윈도우 서비스와 프로세스, 자료구조 병합 정렬과 퀵 정렬, 데이터베이스 MVCC 와 스냅숏, 네트워크 NAT 와 사설 주소, HTTP 요청과 응답, 운영체제 systemd 와 유닛, 경쟁 상태와 뮤텍스, 네트워크 ICMP 와 ping, traceroute, 데이터베이스 잠금과 교착 상태, 네트워크 HTTPS 와 TLS 핸드셰이크, 운영체제 리눅스 cron 과 systemd timer, 운영체제 교착 상태와 잠금 순서, 운영체제 세마포어와 생산자 소비자, 네트워크 IP 조각화와 MTU, 데이터베이스 WAL 과 장애 복구, 운영체제 페이징과 주소 변환, 네트워크 포트와 소켓, 자료구조 해시 테이블과 충돌 처리, 운영체제 페이지 교체, 운영체제 메모리 매핑과 mmap, 자료구조와 알고리즘 이진 탐색, 데이터베이스 복제와 WAL 보내기, 네트워크 TCP 흐름 제어와 혼잡 제어, 운영체제 CPU 스케줄링, 자료구조와 알고리즘 동적 계획법. 화면 기능: 애니메이션 단계 주소(v0.37.0, ADR-0010: `?s=1&step=3#anim-1` 로 시나리오와 단계를 열고, 조작 줄 단추로 지금 단계 주소 복사. v0.40.0 레슨 글 안의 "바로 가기" 링크, v0.41.1 장면이 있는 레슨 모두), 재생기 전체 화면(v0.41.0, ADR-0011: 조작 줄 단추와 F 키, 아이폰은 단추 없음), 터치 화면 크기(v0.21.1, ADR-0009: `(pointer: coarse)` 에서 누르기 칸 44px, 휴대폰 목차 서랍 85%), 넓은 장면의 좁은 배치(v0.18.0, ADR-0008: ARP, 시그널, 레지스트리, TCP, 프로세스 상태도 v0.21.2, 격리 수준, 라우팅 표, IP TTL v0.23.1, DNS, TCP 와 UDP v0.25.1, MVCC, 윈도우 경로 v0.27.2, PATH 찾기 v0.27.3, NAT, HTTP, systemd, 리눅스 경로와 권한 v0.30.1, 경쟁 상태, OSI v0.31.1: 코드 패널 없는 장면 모두, ICMP v0.32.0, 잠금 v0.33.0, HTTPS v0.34.0, cron v0.35.0, 교착 상태 v0.36.0, 세마포어 v0.38.0, IP 조각화 v0.39.0), 넓은 화면의 레슨 오른쪽 쪽 목차(v0.13.0, 피드백 반영 v0.14.1: 왼쪽 목차 | 본문 | 쪽 목차 세 영역, 한 줄 줄임과 한 줄 말풍선, 점선 트리)
- 진행 중 task_id / 담당자: 단일 작업자(에이전트). 사용자 지시: 말한 주제만 하지 말고 스스로 더할 것을 찾아 소챕터마다 검증, 커밋, 푸시. 아이디어가 바닥날 때만 묻기. 버전도 에이전트가 판단(CLAUDE.md 버전 정책). main 푸시가 곧 운영 배포
- 작업 기준 revision / 미커밋 변경: v1.2.0(동적 계획법 레슨)
- 원격 저장소: https://github.com/coolmarvel/sh-cs-archive (공개)
- 다음 행동: 이진 탐색 트리와 균형(DSA-009, CASE-250 ~ 259) -> fork, exec, wait(OS-019, CASE-230 ~ 239). 둘 다 초안이 커밋하지 않은 스크래치에만 있어 기기를 다시 켜면 사라질 수 있다. 없으면 로드맵에서 다시 쓴다. 사이사이에 기존 레슨을 긴 문단이 많은 것부터 다듬는다(`plans/0004-readability.md`, 남은 목록은 `src/content/readability.test.ts`)
- 막힌 사항 / unknown: 없음. 레슨 규칙(OS-001 ~ 018, NET-001 ~ 014, DSA-001 ~ 008, DB-001 ~ 008)은 모두 confirmed(v1.0.2, 사용자 위임 2026-12-16. 초기 규칙 24개를 독립 재대조하고 고친 뒤). 새 규칙은 원문 대조 checked, 다른 에이전트의 재대조와 고침 뒤 confirmed. global-not-found 는 Next 실험 기능(ADR-0003)
- 최근 검증: v1.2.0: `npm run verify:full` 에서 Playwright 436 통과, 1 실패, 5 건너뜀. 실패는 코드 패널이 붙은 한 배치 장면을 두 배치 목록에 넣은 시험 쪽 잘못이라 목록에서 뺐다. 그 뒤 `npm run verify` 통과(Vitest 86 파일 1460 시험), 실패한 시험과 이 레슨 시험을 desktop, mobile 로 다시 돌려 6 통과. 화면 코드는 바뀌지 않아 전체를 다시 돌리지는 않음. 레슨 전체를 1440 과 412 폭 화면으로 봄.
- 산출물: 운영 https://sh-cs-archive.coolmarvel.com (Vercel, main 푸시마다 자동 배포, ADR-0013, `guides/deploy.md`). 로컬 Docker 컨테이너 `sh-cs-archive-web`, http://localhost:8084 (restart unless-stopped)
- 관련 계획: [0001-mvp](plans/0001-mvp.md), [0002-reference-algomaster](plans/0002-reference-algomaster.md), [0003-content-roadmap](plans/0003-content-roadmap.md), [0004-readability](plans/0004-readability.md)
- 관련 이력: [session-log](session-log.md)
- 미해결 목록: [todo](todo.md)

이전 revision 의 검증 결과는 현재 revision 의 통과 증거가 아니다.
