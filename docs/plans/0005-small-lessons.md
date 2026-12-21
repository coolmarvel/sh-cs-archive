---
title: 큰 레슨 나누기와 새 장면
created: 2026-12-17
updated: 2026-12-21
domain: content
---

# 큰 레슨 나누기와 새 장면

사용자 피드백(2026-12-17)으로 시작한 일. 왜 이렇게 정했나는 `adr/0015-fixed-stage.md`(무대)와 `adr/0016-split-lessons.md`(나누기). 본보기 레슨은 `network/nat-translation`.

## 차례

사용자 확인(2026-12-17): NAT 만이 아니라 공개한 레슨을 **모두** 나눈다. 대상은 사용법 레슨을 뺀 54편(네트워크 15, 운영체제 20, 자료구조와 알고리즘 10, 데이터베이스 9). 한 번에 하나씩 한다(PC 부하). 사용자 확인(2026-12-18): 2차 네트워크 나머지를 끝낸 뒤 **운영체제 -> 자료구조와 알고리즘 -> 데이터베이스** 순서로 진행한다.

진행 상황(v1.24.0 기준): 54편 가운데 17편(네트워크 15묶음 + 운영체제 2묶음, 작은 레슨 132편) 완료, 37편 남음(운영체제 18 + 자료구조와 알고리즘 10 + 데이터베이스 9). 사용자 확인(2026-12-21): 나누기를 모두 마친 뒤에는 `plans/0003-content-roadmap.md` 에서 아직 만들지 않은 항목을 같은 방식(작은 레슨 묶음과 새 장면)으로 만든다. 묶음 하나를 끝낼 때마다 검증하고 공개한다. 나누는 제안일 뿐이고, 실제로 나누면서 더 나은 자리가 보이면 바꾼다. 끝난 것은 [x].

### 1차: 무대, 재생기 속도, 사용자가 캡처한 두 레슨

- [x] NAT 와 사설 주소(v1.9.0): 사설 주소와 공인 주소 / 주소를 바꿔 적기 / NAPT / 체크섬 / 포트 포워딩 / 표의 수명 / CGN
- [x] OSI 7계층과 캡슐화(v1.10.0): 일곱 계층 / 캡슐화 / 세그먼트, 패킷, 프레임 / 글자에서 비트로 / 표에 나온 이름 / TCP/IP 4계층 / 장비와 계층

### 2차: 네트워크

- [x] TCP 와 UDP(v1.12.0): 전송 계층이 하는 일 / UDP 헤더 / UDP: 보내면 그것으로 끝 / TCP 헤더 / 순서 번호와 확인 응답 / 다시 보내기 / 바이트 흐름과 메시지
- [x] IP 헤더와 TTL(v1.13.0): IP 가 하는 일 / IPv4 헤더 / Protocol / TTL / TTL 로 길 찾기 / IP 헤더 체크섬 / IPv6 헤더와 비교
- [x] 이더넷과 ARP(v1.10.0): 주소가 둘인 이유 / 프레임 / MAC 주소 읽기 / ARP / ARP 캐시의 수명 / 스위치의 MAC 표 / ARP 를 믿을 수 있을까
- [x] 서브넷과 라우팅(v1.11.0): 32비트 수 / 접두사와 마스크 / 첫 주소와 끝 주소 / 나누기 / 같은 서브넷인가 / 라우팅 표 / 가장 긴 접두사
- [x] TCP 연결(v1.14.0): 연결은 양쪽의 기록 / 3-way 핸드셰이크 / ISN / 연결이 안 될 때 / accept 를 기다리는 줄 / seq 와 ack 따라가기 / FIN: 연결 끊기 / TIME-WAIT / CLOSE-WAIT / TCP 상태 열한 가지
- [x] TCP 흐름 제어(v1.16.0): 흐름 제어와 혼잡 제어 / 받는 창과 슬라이딩 윈도우 / 64 KiB 를 넘는 창 / 창 0 과 창 탐색 / 네이글과 지연 ACK / 느린 시작과 혼잡 회피 / 빠른 재전송과 빠른 회복 / 시간 초과와 혼잡 창 / CUBIC 과 BBR / ss 로 병목 찾기
- [x] 포트와 소켓(v1.15.0): 포트 번호 / 소켓과 파일 디스크립터 / 듣는 소켓과 연결 소켓 / 연결을 가르는 네 값 / Address already in use / SO_REUSEADDR / 0.0.0.0 과 127.0.0.1 / 임시 포트와 고갈 / UDP 소켓 / ss 출력 읽기
- [x] DNS(v1.17.0): 이름 나무와 위임 / 누가 누구에게 묻나 / DNS 메시지와 레코드 / TTL 과 캐시 / 없다는 답도 캐시한다 / UDP 53, EDNS, TCP / 운영체제의 이름 풀이 / 자바와 JVM DNS 캐시
- [x] DHCP(v1.18.0): 네 메시지: 주소 받기 / DHCP 메시지와 옵션 / 임대와 타이머: T1, T2 / 두 서버, 옛 주소, NAK / 충돌, 반납, 예약과 가짜 서버 / 다른 서브넷의 서버: 릴레이 / 서버가 없을 때: 169.254 와 DHCPv6
- [x] ICMP 와 ping(v1.19.0): ICMP 메시지와 오류 규칙 / ping: Echo 와 핑 소켓 / traceroute 와 Port Unreachable / ICMP 오류 속도 제한 / 경로 MTU 와 Frag Needed / PMTUD 블랙홀과 ICMPv6 / 자바 InetAddress.isReachable
- [x] IP 조각화와 MTU(v1.20.0): MTU 와 터널 오버헤드 / 조각 나누기와 8바이트 오프셋 / 재조립, 구멍, 조각 손실 / 16비트 ID 고갈과 조각화의 약점 / TCP MSS, 경로 MTU, MSS 고정 / IPv6 조각화: 출발지만 쪼갠다 / 자바 DatagramSocket 과 큰 UDP
- [x] HTTP 메시지(v1.21.0): 메시지 한 통: 시작 줄과 헤더 / Host 헤더와 가상 호스트 / 메서드: 안전함과 멱등성 / 상태 코드와 자바의 404 / Content-Length 와 chunked / Content-Type, charset, MIME / 지속 연결, 파이프라이닝, 쿠키 / 캐시와 조건부 요청: ETag, 304 / 리다이렉트: 301, 302, 307, 308 / HTTP/2, HTTP/3 과 HttpClient
- [x] HTTPS 와 TLS(v1.22.0, RFC 9846 반영 완료): HTTPS 와 TLS 레코드 / TLS 1.3 핸드셰이크와 1-RTT / 인증서 검사: 이름, 기간, 사슬 / SNI, ALPN 과 줄 위 평문 / TLS 1.2 비교: 2-RTT 와 평문 / 세션 티켓, 0-RTT, 양자 내성 / 자바 PKIX 오류와 신뢰 저장소

### 3차: 운영체제 (2026-12-18 사용자 지정으로 자료구조보다 먼저)

- [x] 프로세스 상태 전이(v1.23.0): 다섯 상태와 여섯 전이 / 입출력 완료 뒤 왜 Ready 인가 / PCB 와 문맥 교환 / 자바 Thread.State 와 OS 상태
- [x] fork, exec, wait(v1.24.0): fork: 한 번 부르고 두 번 돌아온다 / 출력이 두 번 나오는 까닭: 버퍼도 복사된다 / exec: 프로그램만 갈아 끼운다 / wait 와 상태 값 / 좀비와 고아, 그리고 입양 / 이중 fork 와 프로세스 나무 / 셸이 명령 한 줄을 돌리는 순서 / 스레드가 여럿일 때 fork 는 위험하다 / vfork, posix_spawn, clone / 자바 ProcessBuilder 가 프로세스를 띄우는 법
- [ ] CPU 스케줄링: 무엇으로 재나 / FCFS / SJF 와 SRTF / 라운드 로빈 / 우선순위와 기아 / MLFQ / 리눅스 / 자바
- [ ] 경쟁 상태와 뮤텍스: count++ / 뮤텍스 / volatile / CAS / futex
- [ ] 세마포어와 생산자 소비자: 세마포어 / 유한 버퍼 / 조건 변수 / Condition 둘 / BlockingQueue
- [ ] 교착 상태: 반대 순서 / 네 조건 / 기다림 그래프 / 자바에서 찾기 / 고치는 법
- [ ] 페이징: 가상 주소 / 주소 나누기 / 4단계 표 / 페이지 부재 / TLB / 큰 페이지
- [ ] 페이지 교체: 부재 세기 / OPT / FIFO 와 이상 현상 / LRU / 시계 / 더티 페이지 / 스래싱
- [ ] 메모리 매핑: read 와 mmap / 공유와 개인 / 페이지 캐시 / 쓰기 시 복사 / msync / 자바
- [ ] 리눅스 디렉터리와 마운트: 나무 하나 / 주요 디렉터리 / 디스크가 아닌 곳 / 마운트 / 경로 해석
- [ ] 파일 서술자와 파이프: 번호표 / 리다이렉션 / 순서가 중요하다 / 파이프 / close-on-exec
- [ ] inode 와 링크: 이름은 파일 밖에 / 하드 링크 / rm 이 지우는 것 / 심볼릭 링크 / 바꿔치기
- [ ] 리눅스 권한: ls -l 읽기 / 한 부류만 본다 / 디렉터리의 r, w, x / 숫자와 기호 모드 / umask / 특수 비트
- [ ] 리눅스 시그널: 시그널 / kill / 작업 제어 / 점잖게 끝내기 / 종료 상태 / 자바의 종료 훅
- [ ] systemd: 유닛 파일 / Type= / 의존과 순서 / enable 과 start / 다시 시작 / 멈추기 / journalctl / 자바 서비스
- [ ] cron 과 timer: 다섯 칸 / 작업의 환경 / 일과 요일 / 시간대 / timer 짝 / 놓친 실행 / 무엇을 고르나
- [ ] 윈도우 경로: 드라이브마다 뿌리 / 경로의 모양 / 다듬기 / 이름 규칙 / MAX_PATH / System32 와 SysWOW64 / WSL
- [ ] 윈도우 환경 변수: 사용자와 시스템 변수 / 열린 창에 안 보이는 까닭 / PATH 와 PATHEXT / 두 셸이 찾는 차례
- [ ] 윈도우 레지스트리: 키와 값 / 뿌리 키 / 하이브 / HKCR / WOW6432Node
- [ ] 윈도우 서비스: SCM / 상태 / 시작 유형 / 의존 / 계정 / 세션 0 / svchost / 실패와 복구 / 자바 서비스

### 4차: 자료구조와 알고리즘

- [ ] 배열과 연결 리스트: 배열 / 연결 리스트 / 넣기와 빼기 / 늘어나는 배열 / 메모리와 캐시 / ArrayDeque
- [ ] 이진 탐색: 반씩 버리기 / 불변식 / 넘침 / 경계 찾기 / 자바 라이브러리
- [ ] 이진 탐색 트리: 찾기와 넣기 / 차례로 돌기 / 지우기 / 높이 / 회전 / 레드블랙과 TreeMap
- [ ] 힙: 배열에 담은 트리 / 넣기 / 꺼내기 / 한꺼번에 만들기 / 힙 정렬 / 가장 큰 k 개
- [ ] 해시 테이블: 칸 번호 / hashCode 와 equals / 사슬 / 늘리기 / 트리로 바뀔 때 / 열린 주소법
- [ ] 병합 정렬과 퀵 정렬: 병합 / 병합 정렬 / 파티션 / 퀵 정렬의 나쁜 날 / 자바의 정렬
- [ ] BFS: 그래프 / 한 겹씩 / 넣을 때 표시 / 경로 되짚기 / 격자와 미로
- [ ] DFS: 한 갈래 끝까지 / 호출 스택 / 전위와 후위 / 반복문으로 / 연결 요소
- [ ] 다익스트라: 무게와 완화 / 확정하기 / 우선순위 큐와 낡은 항목 / 음수 간선
- [ ] 동적 계획법: 같은 문제 / 메모 / 표 채우기 / 0/1 배낭 / 한 줄로 줄이기

### 5차: 데이터베이스

- [ ] SQL 조인: 짝짓기 / INNER / NULL / OUTER / ON 과 WHERE / 중첩, 해시, 병합 조인
- [ ] GROUP BY: 집계 / 무리 짓기 / HAVING / 절의 순서 / count 의 함정 / 정렬과 해시
- [ ] B+트리 인덱스: 전체 스캔 / 찾기 / 범위 / 쪼개기 / 여러 열 / 쓰이지 않을 때
- [ ] 정규화: 이상 현상 / 함수적 종속과 키 / 1NF / 2NF / 3NF / BCNF / 반정규화
- [ ] 격리 수준: 트랜잭션 / 더러운 읽기 / 반복 불가 읽기 / 유령 / 갱신 손실 / 쓰기 치우침 / 두 엔진 견주기
- [ ] MVCC: 버전 / 스냅숏 / 언제 찍나 / VACUUM / HOT / 얼리기
- [ ] 잠금과 교착 상태: 행 잠금 / 표 잠금 / 기다림 보기 / SKIP LOCKED / 교착 상태 / JPA
- [ ] WAL: 먼저 쓰는 로그 / LSN / 체크포인트 / 되살리기 / 찢어진 페이지 / 비동기 커밋
- [ ] 복제: WAL 이 건너가는 길 / 슬롯 / 동기 복제 / 읽기와 충돌 / 승격

### 마무리

- [ ] 공개를 기다리던 초안 셋(위상 정렬, VLAN 과 스패닝 트리, 주소창의 URL)을 새 장면과 작은 레슨으로
- [ ] 레슨끼리의 링크를 새 주소로
- [ ] 쓰지 않는 옛 장면 부품과 CSS 지우기, `docs/domain-contract.md` 의 옛 사례 정리
- [ ] 54편 나누기와 마무리가 끝나면 `plans/0003-content-roadmap.md` 의 새 주제를 처음부터 작은 레슨 + 새 장면 방식으로 추가

## 묶음 하나를 나누는 절차 (다음 에이전트 인수인계)

어느 에이전트(Claude Code, Antigravity, Codex 등)든 아래 차례대로 한 묶음씩 끝내고 검증·커밋·푸시한다.

1. **기준 읽기**: `docs/writing-guide.md`("레슨 글", "장면"), 본보기 `src/content/network/nat.group.ts` 와 `nat-translation`, 새 장면 도구 `src/components/stage/*`, 규칙 시험 `src/animations/scenes.test.ts` 와 `e2e/stage.spec.ts`.
2. **나누기와 집필**: 기존 큰 레슨 1편을 3 ~ 10편의 작은 레슨(질문 하나, 개념 하나, 장면 하나)으로 나눈다.
   - 묶음 파일 `src/content/<topic>/<name>.group.ts` 에 `group(id, title, summary, lessons, "<옛-slug>")` 로 정의하고 `src/content/catalog.ts` 의 기존 `lesson(...)` 자리를 교체한다(5번째 인자가 옛 주소를 묶음 페이지로 살려 둔다).
   - 한국어·영어 본문과 퀴즈를 함께 쓴다. 문단 길이(ko 260자, en 520자), 단계 설명(ko 60자, en 115자), 퀴즈 백틱 금지, 금지 특수문자(em-dash, 유니코드 화살표, 원문자, 이모지) 준수.
   - 장면은 `@/components/stage` 만 쓰고 두 캔버스(960x540, 400x460)를 `v.pick` 으로 그린다. 같은 물건은 같은 `key` 로 이어서 움직이고, **무대에 보이는 모든 블록·칸·수·장비를 마지막 단계까지 설명**하며 마지막 단계에서 정리한다(`writing-guide.md` "장면" 6, 7).
3. **독립 사실 재대조**: 옛 레슨에 이미 "confirmed" 로 적혀 있던 문장도 틀릴 수 있다(예: ARP 캐시, `ip route onlink`, `SO_REUSEADDR` 출처). 쓴 에이전트와 분리해 RFC, Linux v6.12 커널 문서(`https://www.kernel.org/doc/html/v6.12/...`, `docs.kernel.org` 금지)와 소스, Java 21 문서 원문으로 대조하고 기록을 `docs/domain-contract.md` 에 남긴다.
   - 특히 2차 마지막 **HTTPS 와 TLS** 를 나눌 때는 `docs/todo.md` P3 의 **RFC 9846 개정 반영**을 함께 처리한다.
4. **옛 파일·CSS·링크·시험 정리**:
   - 기존 큰 레슨의 `.mdx`, `.quiz.ts`, `src/animations/<old>/` 를 삭제한다.
   - `src/app/globals.css` 에서 다른 장면이 쓰지 않는 옛 `.stage-*` 규칙만 `grep` 확인 뒤 제거한다.
   - `e2e/smoke.spec.ts` 에서 옛 레슨 전용 시험과 `SCENE_PAGES`·688장면 크기 시험 목록 항목을 정리하고, 공용 시험(목차 트리 등)이 옛 제목이나 옛 주소를 쓰면 새 묶음이나 남은 레슨으로 옮긴다.
   - 이미 나눈 레슨들과 새 레슨 안에서 이번 묶음의 옛 주소를 가리키는 링크를 알맞은 새 작은 레슨 주소로 갱신한다.
5. **화면 확인과 검증 (PC 부하 준수)**:
   - 무거운 명령(`tsc`, `eslint`, `vitest`, `next dev`, `next build`, `playwright`)은 반드시 `scripts/light.sh` 로 감싸고 **한 번에 하나만** 돌린다.
   - `e2e/stage.spec.ts` 를 새 슬러그 전체(desktop, mobile, ko, en)에 돌리고, 두 폭(1440x900, 390x800)과 두 언어의 모든 단계 스크린샷과 페이지 가로 넘침을 눈으로 확인해 겹침·가장자리 닿음·움직임 순서를 고친다.
   - `scripts/light.sh npm run verify` 통과 후, Docker Desktop 이 켜져 있으면 `E2E_WORKERS=3 scripts/light.sh npm run verify:full` 까지 실행한다. WSL 에서 Docker Desktop 이 꺼져 있으면 정적 빌드 `out/` 을 `deploy/nginx.conf` 규칙대로 띄워 `E2E_WORKERS=3 scripts/light.sh npm run e2e` 전체를 통과시키고 `session-log.md` 에 Docker 미실행을 정직하게 적는다.
6. **문서·버전·배포**:
   - `package.json` 과 `package-lock.json` 의 버전을 MINOR 승격한다.
   - `docs/changelog.md`, `docs/session-log.md`, `docs/current-state.md`(약 40줄 이내 유지), `docs/todo.md`, `docs/domain-contract.md`(수용 사례 갱신), `DESIGN.md`(옛 장면 목록 정리), 이 문서의 체크 표시를 같은 커밋에 갱신한다.
   - `git add -A` / `git add .` 금지. 파일 경로를 명시해 stage 한 뒤 커밋하고 `origin main` 으로 푸시한다(Vercel 이 `https://sh-cs-archive.coolmarvel.com` 에 자동 배포).
7. **참고**: Claude 가 넘겨 둔 대기 초안 5묶음(TCP/UDP, IP 헤더, TCP 연결, 포트와 소켓, TCP 흐름 제어)은 v1.12.0 ~ v1.16.0 에서 모두 공개 완료했다. 저장소 밖 에이전트 메모리 폴더의 옛 방식 초안 3편(위상 정렬, VLAN 과 스패닝 트리, 주소창의 URL)은 마무리 단계에서 새 스타일로 바꾼다.
