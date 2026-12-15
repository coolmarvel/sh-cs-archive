---
title: 도메인 판정 계약
created: 2026-12-15
updated: 2026-12-15
domain: content
status: draft
---

# 도메인 판정 계약

이 프로젝트의 "도메인"은 **레슨 내용의 정확성**과 **재생기 동작**이다. 브리프의 목표를 검증 가능한 규칙과 예시로 구체화한다.
미확인 규칙을 AI 의 추측으로 확정하지 않는다. 레슨 규칙은 출처 원문과 대조한 뒤 사용자(이성현)가 confirmed 로 바꾼다.

## 용어와 근거

| 규칙 ID | 뜻 / 불변조건 | 출처 | 확인자 | 상태 |
|---|---|---|---|---|
| PLAYER-001 | 단계 0 은 시작 상태. 카운터는 `단계 index / total-1`. 처음과 끝에서 이전/다음은 멈춘다. 직접 이동하면 재생이 멈춘다 | 제품 결정 (ADR-0002) | 이성현 | confirmed |
| PLAYER-003 | 키보드는 초점이 재생기 안에 있을 때만 받는다. 스페이스바: 단추와 선택칸 위에서는 원래 동작(누르기, 펼치기), 그 밖(무대, 진행 막대, 재생기 자체)에서는 재생/일시정지이고 페이지가 스크롤되지 않는다. 재생기 밖에서는 브라우저 기본 스크롤. 무대를 누르면 재생기가 초점을 받는다 | 사용자 피드백 2026-12-15 | 이성현 | confirmed |
| PLAYER-002 | 끝에서 재생하면 처음부터 다시 재생하고, 자동 진행은 마지막 단계에서 스스로 멈춘다. 입력을 바꾸면 단계 0 으로 돌아가고 속도는 유지한다 | 제품 결정 (ADR-0002) | 이성현 | confirmed |
| DEMO-001 | 배열의 합: 시작(sum=0) 1단계 + 원소마다 1단계 + 끝 1단계. 각 단계의 sum 은 그때까지의 누적합 | 산술 정의 | 이성현 | confirmed |
| UI-001 | 목차 검색은 공백, 대소문자, 하이픈, 마침표, 괄호를 무시하고 부분 일치로 찾는다. 결과 순서는 레슨 제목(주제 포함) > 키워드 > 절 제목 > 요약, 같은 종류는 목록 순서. 준비 중 레슨도 결과에 나오되 링크가 아니다 | 사용자 요청 2026-12-15 (챕터와 개념어 검색) | 이성현 | confirmed |
| UI-002 | 한국어가 기본(접두사 없음), 영어는 `/en`. 언어 전환은 같은 페이지의 다른 언어 주소로 간다 | 사용자 요청 2026-12-15, ADR-0003 | 이성현 | confirmed |
| UI-003 | 목차는 주제 > 묶음(여러 단계) > 레슨 트리이고 묶음마다 접고 펼친다. 레슨 주소는 묶음과 무관하게 `/learn/<주제>/<slug>/` 이다 | 사용자 요청 2026-12-15 | 이성현 | confirmed |
| UI-004 | 목차 폭은 분할 막대로 200px 부터 min(480px, 창 폭 - 본문 열 폭) 까지 바꾼다. 목차를 넓혀도 본문 열 폭은 줄지 않는다 | 사용자 요청 2026-12-15 | 이성현 | confirmed |
| UI-005 | 레슨의 바깥 링크는 날것 주소 대신 링크 글자 + 사이트 이름으로 보이고 새 탭에서 열린다 | 사용자 요청 2026-12-15 | 이성현 | confirmed |
| UI-006 | 홈 표는 주제, 단원(주제 바로 아래 묶음), 레슨, 상태 네 칸. 같은 주제는 주제 칸 하나로, 같은 단원이 이어지면 단원 칸 하나로 합친다. 좁은 화면(768px 미만)은 단원 칸 대신 레슨 위 갈피에 단원부터 쓴다 | 사용자 피드백 2026-12-15 | 이성현 | confirmed |
| UI-007 | 주제 페이지 `/learn/<주제>/` 와 묶음 페이지 `/learn/<주제>/<묶음>/.../` 는 그 아래 레슨을 표로 보인다. 갈피(본문 칸 왼쪽 위)와 목차의 주제, 묶음 이름은 그 페이지 링크다. 레슨 주소는 그대로다 | 사용자 피드백 2026-12-15, ADR-0004 | 이성현 | confirmed |
| UI-008 | 단어와 짧은 경로, 괄호가 붙은 어절은 줄 사이에서 갈라지지 않는다(담는 칸보다 길 때만 예외). 표에서 "A -> B" 로만 된 열은 화살표가 세로 한 줄에 선다. 영문, 숫자, 닫는 괄호, 인라인 코드 뒤에 띄어 쓴 조사(을, 를, 이, 가, 는 ...)는 혼자 다음 줄 맨 앞에 서지 않는다(앞 낱말과 함께 넘어간다) | 사용자 피드백 2026-12-15, ADR-0005 | 이성현 | confirmed |
| QUIZ-001 | 퀴즈는 문항마다 4지선다. 고르는 즉시 채점하고 해설을 보이며 그 문항의 다른 보기는 잠근다. 정답 보기는 초록, 틀리게 고른 보기는 빨강. 점수 줄은 맞힌 수와 푼 수. 다시 풀기는 모두 처음으로. 저장하지 않는다 | 브리프 핵심 시나리오 4 | 이성현 | confirmed |
| OS-001 | 프로세스 5상태 New, Ready, Running, Waiting, Terminated. 전이: New->Ready(승인), Ready->Running(디스패치), Running->Ready(인터럽트, 시간 할당 만료), Running->Waiting(입출력·이벤트 대기), Waiting->Ready(대기 완료), Running->Terminated(종료). Waiting->Running 직접 전이는 없다. 애니메이션 모델: CPU 1개, 준비 큐 FIFO, 시간 할당이 있으면 라운드 로빈, 같은 시각의 입출력 완료가 시간 할당 만료보다 먼저 큐에 선다, 기다리는 프로세스가 없으면 선점하지 않는다 | OSTEP 4장 "The Abstraction: The Process" 그림 4.2 원문 대조(Running, Ready, Blocked, 처음/마지막 상태, Blocked 는 사건 뒤 Ready 로). 5상태 이름은 Silberschatz 표기(원문 미대조). 애니메이션 모델의 동시 사건 순서는 제품 결정 | 에이전트 대조 2026-12-15, 사용자 확인 대기 | checked |
| NET-002 | OSI 참조 모델 7계층(응용, 표현, 세션, 전송, 네트워크, 데이터 링크, 물리). 각 계층은 아래 계층의 서비스를 쓰고 위 계층에 서비스를 준다. 보내는 쪽은 위층 PDU 를 SDU 로 받아 헤더를 붙여 자기 PDU 를 만들고(2계층은 트레일러도), 받는 쪽은 같은 계층이 붙인 헤더를 같은 계층이 뗀다. PDU 이름: 4 세그먼트, 3 패킷, 2 프레임, 1 비트, 5~7 데이터. TCP/IP 는 응용, 전송, 인터넷, 링크 4계층. 애니메이션 값: 데이터 `Hello World`, TCP 프로토콜 번호 6, IPv4 EtherType 0x0800, 문서용 주소 192.0.2.10, 198.51.100.20, 포트 50000 -> 5000(예시 값), 비트 표시 H=0x48, e=0x65, l=0x6C(ASCII). 6계층부터 데이터는 UTF-8 바이트 `48 65 6C 6C 6F 20 57 6F 72 6C 64`(US-ASCII 글자는 UTF-8 에서 같은 값 1바이트), 문서용 MAC 00:00:5E:00:53:02(RFC 9542 2.1.4절 범위 00-00-5E-00-53-00 ~ FF). TCP/IP 4계층과 OSI 짝: 응용 7~5, 전송 4, 인터넷 3, 링크 2~1(RFC 1122 1.1.3절 설명과 위키백과 비교 표). 이름 풀이: HTTP 는 stateless 응용 프로토콜, MIME 은 US-ASCII 밖 문자와 비문자 본문, 여러 부분 본문, XDR 은 4바이트 배수 표현, TLS 는 엿보기, 변조, 위조 방지, NetBIOS 는 프로토콜이 아닌 소프트웨어 인터페이스(이름, 세션 서비스), SOCKS 는 방화벽 통과 프록시, TCP 는 신뢰성 있는 순서 보장 바이트 흐름, UDP 는 도착과 중복 방지 비보장, IP 는 확인 응답과 재전송 없음, MAC 48비트, FCS 32비트 CRC | ITU-T X.200(ISO/IEC 7498-1), 위키백과 "OSI model" 계층 표와 PDU, RFC 1122 1.1.3절, RFC 5737, IANA Protocol Numbers(6 = TCP), IANA EtherType(0x0800 = IPv4), RFC 3629 1절과 3절(US-ASCII 00~7F), RFC 9542 2.1.4절 원문 대조. 이름 풀이는 RFC 9110, 1034, 5321, 2045, 4506, 8446, 1001, 1928, 9293, 768, 791 과 위키백과 Ethernet frame, MAC address 대조. 계층별 예(MIME, XDR, NetBIOS, SOCKS)는 위키백과 표 | 에이전트 대조 2026-12-15, 사용자 확인 대기 | checked |
| OS-002 | 리눅스는 뿌리 / 하나의 나무이고 다른 파일 시스템은 디렉터리(마운트 지점)에 붙인다. 마운트하는 동안 마운트 지점의 원래 내용은 가려지고 떼면 다시 보인다. 디렉터리 역할: /bin, /sbin(부팅, 복구 명령), /boot, /dev(장치 파일), /etc(이 컴퓨터 설정), /home, /root, /lib, /media(이동식 매체), /mnt(관리자가 잠깐 붙임, 설치 프로그램 금지), /opt, /proc(프로세스와 커널 정보, 가상), /run(부팅 이후 상태, 부팅 때 비움, PID 파일 /run/<이름>.pid, 유닉스 소켓), /srv(서비스 데이터), /sys(장치, 드라이버, 일부 커널 기능, 가상), /tmp(남는다고 가정 금지, 부팅 때 비우기 권장), /var/tmp(재부팅해도 남김, 부팅 때 지우지 않음), /usr(공유 가능한 읽기 전용), /var(크기가 바뀌는 데이터). 경로 해석: 절대 경로는 프로세스 뿌리, 상대 경로는 현재 작업 디렉터리에서 시작, 조각마다 찾는 디렉터리 안에서 찾고, 디렉터리면 이동, 심볼릭 링크면 링크 내용을 찾는 디렉터리 기준으로 먼저 해석, 없으면 ENOENT, 디렉터리 아닌데 뒤가 있으면 ENOTDIR, 검색 권한 없으면 EACCES, 링크 40번 초과 ELOOP, /.. = /, 마운트 지점은 붙은 파일 시스템의 뿌리. /proc/self 는 읽는 프로세스 자신의 /proc/<PID>. devtmpfs 는 커널이 /dev 장치 파일을 관리. 자바: File.listRoots 는 유닉스에서 / 하나, java.io.tmpdir 은 유닉스에서 보통 /tmp 또는 /var/tmp, Path.normalize 는 심볼릭 링크가 있으면 다른 파일을 가리킬 수 있다. 관찰(우분투 24.04 WSL, 2026-12-15): / ext4, /dev devtmpfs, /proc proc, /sys sysfs, /run tmpfs, /tmp 는 / 안, /bin -> usr/bin | hier(7), FHS 3.0(3.1, 3.11 /media, 3.12 /mnt, 3.15 /run, 3.17 /srv, 3.18 /tmp, 5.15 /var/tmp, /dev/null, /proc), mount(8), path_resolution(7), 커널 문서 proc, sysfs, drivers/base/Kconfig DEVTMPFS, Java 21 File, Path 문서 원문 대조. 애니메이션의 예시 시스템(PID 4242, /dev/sdb1 vfat, 나무)은 설명용 가정 | 에이전트 대조 2026-12-15, 사용자 확인 대기 | checked |
| OS-003 | 윈도우는 드라이브 문자마다 뿌리가 따로 있고 드라이브 문자는 `\Device\HarddiskVolumeN` 을 가리키는 심볼릭 링크(Global??)다. 경로 모양: DOS 절대 `C:\x`, 드라이브 상대 `C:x`(그 드라이브의 마지막 현재 디렉터리), 루트 기준 `\x`(현재 드라이브), 상대, UNC `\\server\share`(늘 완전), 장치 `\\.\`, `\\?\`. 정규화 다섯 단계(종류 판별, 현재 디렉터리 붙이기, 구분자 정리, `.` `..` 처리(루트 위로 못 감), 끝 글자 자르기). `\\?\` 는 정규화를 건너뛴다. 쓸 수 없는 글자와 이름(CON, NUL.txt 포함), 대소문자 무시. MAX_PATH 260, `\\?\` 약 32,767, LongPathsEnabled + longPathAware(1607). 알려진 폴더 기본 위치, 64비트 윈도우의 32비트 프로그램은 Program Files (x86). System32 는 64비트용, 32비트 프로세스는 SysWOW64 로 돌려짐, Sysnative. 탑재된 폴더(빈 NTFS 폴더). WSL 의 `/mnt/c`. 자바 `File.getAbsolutePath` 는 드라이브 상대 경로를 그 드라이브의 현재 디렉터리 기준으로 | .NET File path formats on Windows systems, Win32 Naming Files, Maximum Path Length Limitation, KNOWNFOLDERID(Remarks 표), File System Redirector, Mounted Folders, Creating Mounted Folders, WSL Working across file systems, Java 21 File 원문 대조. 윈도우 11 의 `[IO.Path]::GetFullPath` 와 명령 프롬프트로 정규화 결과와 드라이브별 현재 디렉터리를 직접 확인. 애니메이션의 예시 시스템(C:\Users\sh, D:\data, HarddiskVolume3/4, C:\Mnt\DDrive, \\server\share)은 설명용 가정 | 에이전트 대조 2026-12-15, 사용자 확인 대기 | checked |
| NET-001 | TCP 3-way 핸드셰이크: 클라이언트 SYN(seq=x), 서버 SYN-ACK(seq=y, ack=x+1), 클라이언트 ACK(seq=x+1, ack=y+1). 상태: 클라이언트 CLOSED->SYN-SENT->ESTABLISHED, 서버 LISTEN->SYN-RECEIVED->ESTABLISHED. SYN 은 순서 번호 1개를 쓴다. 초기 순서 번호(x, y)는 연결마다 정하며 0 이 아니어도 된다 | RFC 9293 (연결 수립, 상태 기계), RFC 6528 (초기 순서 번호) | 미확인 | assumed |
| NET-003 | 전송 계층은 포트(16비트 출발, 도착)로 한 컴퓨터 안의 프로그램을 가린다. 이름: TCP 단위는 세그먼트(TCP 헤더 + 응용 데이터), UDP 단위는 사용자 데이터그램, 3계층 단위는 IP 데이터그램이고 세그먼트는 IP 데이터그램에 실려 간다. UDP 헤더 8바이트(Source Port 생략 시 0, Destination Port, Length = 헤더 + 데이터 최소 8, Checksum 모두 0 = 계산 안 함, 가짜 헤더 포함), 전달과 중복 방지 비보장. TCP 헤더 최소 20바이트(포트 16+16, Seq 32, Ack 32, Data Offset 4(32비트 단위, 옵션 없으면 5), Reserved 4, 제어 비트 8, Window 16, Checksum 16(가짜 헤더 포함), Urgent Pointer 16, Options 는 Data Offset > 5 일 때). 바이트마다 순서 번호(SYN, FIN 도 하나씩), 누적 ACK = 다음에 기다리는 번호, 순서가 어긋난 세그먼트는 보관(SHLD-31), 바이트 흐름이라 메시지 경계 없음. 재전송 타이머: 데이터를 보낼 때 꺼져 있으면 켜고, 새 데이터를 확인하는 ACK 에 다시 켜고, 모두 확인되면 끈다. 만료 시 가장 이른 미확인 세그먼트 재전송과 RTO 두 배. 처음 RTO 1초, 1초 미만은 1초로. 중복 ACK 3개면 빠른 재전송. DNS 는 UDP 질의 손실, 순서 바뀜에 재전송 전략이 필요하고 TCP 로 보낼 때 2바이트 길이를 앞에 붙인다. 자바: Socket 은 바이트 스트림, DatagramSocket 패킷은 따로 주소, 경로, 순서 무관 도착, DatagramPacket 전달 비보장 | RFC 768, RFC 9293(2.2, 3.1, 3.4, 용어집), RFC 6298(2.1, 2.4, 5.1~5.5), RFC 5681(2, 3.2), RFC 1122(1.1.3, 1.3.3), RFC 1035(4.2.1, 4.2.2), Java 21 Socket, DatagramSocket, DatagramPacket 원문 대조. `ss -tuln` 상태(LISTEN, UNCONN), `nc` 시험, 127.0.0.1 에서 `HEL`/`LO` 를 나눠 보낸 결과는 우분투 24.04(WSL)에서 관찰. 애니메이션의 시간 단위(한 방향 4, 처음 RTO 10)와 손실, 지연은 설명용 가정 | 에이전트 대조 2026-12-15, 사용자 확인 대기 | checked |
| DSA-001 | BFS: 시작 정점을 큐에 넣고 방문 표시. 큐에서 꺼낸 정점의 이웃을 인접 목록 순서대로 보며, 방문 안 한 정점만 **넣을 때** 방문 표시하고 큐에 넣는다. 각 정점은 큐에 최대 1번 들어가고, 꺼내는 순서는 시작점으로부터의 거리(간선 수)가 줄지 않는 순서다 | CLRS, Introduction to Algorithms 의 BFS | 미확인 | assumed |
| DB-001 | INNER JOIN 결과는 조건이 참인 행 쌍만. LEFT JOIN 은 왼쪽 행을 모두 남기고 짝이 없으면 오른쪽 열을 NULL 로 채운다. 애니메이션은 Nested Loop(바깥 = 왼쪽 표)로 보여 주며, 실제 DB 는 해시·병합 조인을 고를 수 있고 ORDER BY 가 없으면 결과 순서를 보장하지 않는다는 것을 본문에 적는다 | SQL 표준의 joined table, PostgreSQL 문서 "Joins Between Tables" | 미확인 | assumed |

상태: confirmed, checked, assumed, unknown. assumed 는 레슨을 쓰기 전 출처 원문과 대조하고, 대조 전까지 해당 레슨을 공개(published)하지 않는다. checked 는 에이전트가 출처 원문과 대조를 마친 상태로 레슨을 공개할 수 있고, 사용자가 확인하면 confirmed 로 바꾼다.

## 수용 예시

| 사례 ID | 유형 | 입력과 사전 상태 | 기대 결과 | 근거 | 검사 경로 |
|---|---|---|---|---|---|
| CASE-001 | 정상 | 배열의 합, 입력 [3, 1, 4, 1, 5] | 7단계(카운터 `/ 6`), 마지막 sum 14 | DEMO-001 | `e2e/smoke.spec.ts` 재생기 시나리오 |
| CASE-002 | 경계 | 배열의 합, 입력 [] | 2단계(시작, 끝), sum 0 | DEMO-001 | `src/animations/array-sum/frames.test.ts` |
| CASE-003 | 정상 | 재생기 마지막 단계에서 재생 | 단계 0 부터 자동 진행, 마지막에서 정지 | PLAYER-002 | `src/lib/player/player.test.ts`, e2e |
| CASE-004 | 경계 | 프레임 1개뿐인 애니메이션에서 재생 | 재생하지 않음 | PLAYER-002 | `src/lib/player/player.test.ts` |
| CASE-005 | 실패 | 목록에 없는 주소 `/learn/nope/missing/` | 404 화면(한국어 + 영어 안내), 상태 코드 404 | ADR-0002 결정 2, ADR-0003 | `e2e/smoke.spec.ts` |
| CASE-006 | 정상 | TCP, 클라이언트 ISN 1000, 서버 ISN 5000 | SYN seq=1000, SYN-ACK seq=5000 ack=1001, ACK seq=1001 ack=5001 | NET-001 | 미구현 (M1) |
| CASE-007 | 정상 | BFS, 간선 A-B, A-C, B-D, C-D, D-E, 시작 A | 방문 순서 A, B, C, D, E. D 는 큐에 1번만 | DSA-001 | 미구현 (M1) |
| CASE-008 | 정상 | users(1, 2, 3), orders(user_id 1, 1, 3) 조인 | INNER 3행, LEFT 4행(user 2 는 주문 열 NULL) | DB-001 | 미구현 (M1) |
| CASE-009 | 실패 | 프로세스 상태 프레임 생성 (모든 시나리오, 두 언어) | Waiting->Running 직접 전이가 한 번도 나오지 않는다. Running 은 많아야 1개, 프레임마다 한 프로세스만 바뀐다 | OS-001 | `src/animations/process-states/frames.test.ts` |
| CASE-012 | 정상 | 프로세스 상태 "입출력 대기" (P1: CPU 3, I/O 2, CPU 1 / P2: CPU 3) | 10단계. t=3 P1 Waiting, t=5 P1 Ready(P2 실행 중), t=7 모두 Terminated | OS-001 | `frames.test.ts`, e2e 운영체제 레슨 |
| CASE-013 | 정상 | 퀴즈 1번 정답, 2번 오답 | 점수 `맞힌 문제 1개, 푼 문제 2 / 4`, 2번 다른 보기 잠김, 다시 풀기 후 0 / 4 | QUIZ-001 | e2e 운영체제 레슨 |
| CASE-014 | 정상 | OSI "TCP/IP 로 보내기" / "OSI 모델 그대로" 시나리오, 데이터 `Hello World` | 둘 다 15단계(보내는 쪽 7, 매체 1, 받는 쪽 7). 받는 쪽 n계층의 묶음 = 보내는 쪽 n계층의 묶음. TCP/IP 는 5, 6계층에서 헤더가 붙지 않고 2계층에 FCS 트레일러. 모든 단계에서 PDU 와 비트 묶음이 두 계층 더미 사이에 들어간다. 7계층만 글자, 6계층부터 바이트(`Hello World` -> 48 65 6C 6C 6F 20 57 6F 72 6C 64), 1계층 비트 예시는 48 65 6C 의 비트. 말풍선: 4계층 "TCP 헤더: 출발 포트 50000, 도착 포트 5000", 2계층 도착 MAC 00:00:5E:00:53:02, 종류 0x0800. 말풍선, 구성 한 줄, PDU 가 두 언어 모두 더미 사이와 매체 선 위에 들어간다 | NET-002 | `src/animations/osi-layers/frames.test.ts`, e2e 네트워크 레슨 |
| CASE-015 | 정상 | 목차에서 "리눅스 접기" | 그 아래 묶음과 레슨이 숨고 다른 주제는 그대로. 안쪽 "파일 시스템" 만 접을 수도 있다 | UI-003 | e2e 목차 트리 시나리오 |
| CASE-016 | 정상 | 1440 화면에서 분할 막대를 오른쪽으로 120, 다시 600 | 목차 408 -> 480(상한), 본문 열 폭 변화 없음. Home 200, 새로 고친 뒤 200 유지, 두 번 누르면 288 | UI-004 | `src/lib/nav-width.test.ts`, e2e 분할 막대 시나리오 |
| CASE-017 | 실패 | 모든 공개 페이지의 문서 크기 | 문서 자체의 가로, 세로 넘침 0 (본문 칸만 스크롤) | UI-005 사고 재발 방지 | e2e 넘침 시나리오 |
| CASE-018 | 정상 | 재생기 무대를 누르고 스페이스바 두 번, 진행 막대에서 두 번, 재생 단추에서 두 번, 본문 글을 누르고 스페이스바 | 재생 중 / 정지가 번갈아 바뀌고 본문 스크롤 위치는 그대로. 본문 글에서는 본문이 내려가고 재생기는 정지 그대로 | PLAYER-003 | e2e 스페이스바 시나리오 |
| CASE-019 | 실패 | 모든 재생기, 모든 시나리오, 모든 단계(움직임 줄이기) | 장면 글자끼리 겹치지 않고, 그림 밖으로 나가지 않고, PDU 조각과 프로세스 표 글자가 자기 상자를 넘지 않는다 | 피드백 2026-12-15 | e2e 장면 글자 검사 |
| CASE-020 | 정상 | 리눅스 경로 해석: /mnt/usb/photos/cat.jpg, /proc/self/status, cwd /home/sh 에서 ../../etc/hostname, /mnt/usb/dog.jpg | USB: / -> /mnt -> /mnt/usb(ext4 에서 vfat 으로) -> photos -> cat.jpg. proc: self 링크 단계에서 남은 조각 앞에 4242 가 끼워져 사슬이 / proc self 4242 status. 상대: /home/sh -> /home -> / -> /etc -> hostname. 없는 이름: ENOENT. /.. 는 /, /etc/hostname/x 는 ENOTDIR. 사슬, 나무 글자, 오른쪽 칸이 그림 안에 든다 | OS-002 | `src/animations/linux-paths/frames.test.ts`, e2e 리눅스 레슨, 장면 글자 검사 |
| CASE-021 | 정상 | 리눅스 마운트 장면: ls, lsblk(USB 꽂음), mount /dev/sdb1 /mnt/usb, ls, umount | 5단계. 꽂으면 /dev/sdb1 이 생기고, mount 하면 마운트 표에 /mnt/usb vfat 이 더해지고 old.txt 는 가려짐(지워지지 않음), umount 하면 다시 보임. 위 띠에 친 명령 | OS-002 | `src/animations/linux-paths/frames.test.ts`, e2e 리눅스 레슨 |
| CASE-022 | 정상 | 홈 표 (desktop, mobile) | 운영체제 주제 칸 rowspan 3, 리눅스 단원 칸 rowspan 1, 상태 칩이 칸 세로 가운데(2px 이내). desktop 은 리눅스 단원 칸이 보이고 갈피 `파일 시스템`, mobile 은 단원 칸이 숨고 갈피 `리눅스 > 파일 시스템` | UI-006 | `src/lib/home-table.test.ts`, e2e 홈 시나리오 |
| CASE-023 | 정상 | 윈도우 정규화 (예시 시스템: 프로세스 C:\Users\sh, D: 의 마지막 D:\data): `..\Public//notes.txt.`, `D:report.txt`, `\temp\log.txt`, `\\server\share\docs\..\..\x.txt`, `\\?\C:\temp\hidden.`, `C:\Mnt\DDrive\photos\cat.jpg` | `C:\Users\Public\notes.txt`(구분자 1곳 바꿈, 겹친 1곳 지움, sh\.. 지움, 끝 마침표), `D:\data\report.txt`(프로세스 디렉터리가 아님), `C:\temp\log.txt`, `\\server\share\x.txt`(루트 위 .. 지움), `\\?\` 는 2-5단계 건너뜀(끝 마침표 남음), 탑재된 폴더는 Volume3 에서 Volume4 로. 볼륨 찾기 뒤 `\Device\HarddiskVolumeN\...`. 띠 경로, 단계 글자, 오른쪽 표가 그림 안 | OS-003 | `src/animations/windows-paths/frames.test.ts`, e2e 윈도우 레슨, 장면 글자 검사, 줄바꿈 검사 |
| CASE-024 | 정상 | 리눅스 레슨 갈피의 리눅스, 표의 파일 시스템, 목차의 윈도우를 차례로 누름 | `/learn/os/linux/`(제목 리눅스, 레슨 1개), `/learn/os/linux/filesystem/`(갈피 운영체제 > 리눅스 > 파일 시스템), `/learn/os/windows/`(목차 윈도우가 현재 페이지). 갈피는 본문 칸 왼쪽 끝에서 16px 안. `/learn/os/` 는 3줄 | UI-007 | `catalog.test.ts`, `home-table.test.ts`, e2e 갈피 시나리오 |
| CASE-025 | 정상 | 모든 페이지를 1440, 1024, 820, 휴대폰 폭으로 열기. 조각 예: `SMTP`, `NetBIOS`, `6계층(표현)`, `TCP/IP`, `/proc/self/status`, `UTF-8` | 담는 칸보다 짧은 조각 중 두 줄에 걸친 것 0개. `keepText` 는 32단위 넘는 조각을 묶지 않는다 | UI-008 | `keep-words.test.tsx`, e2e 줄바꿈 시나리오 |
| CASE-026 | 정상 | 프로세스 상태 레슨의 전이 표(6줄, `New -> Ready` ~ `Running -> Terminated`) | 화살표 칸 6개의 왼쪽 x 가 모두 같다. 출발 칸 폭 90px 미만. 머리 칸 `전이` 는 3칸을 차지한다. 화살표 열이 없는 표는 그대로 | UI-008 | `lesson-table.test.tsx`, e2e 전이 표 시나리오 |
| CASE-027 | 정상 | TCP 와 UDP, 같은 네트워크: `HELLO` 다섯 조각을 시각 0~4 에 보냄, 한 방향 4, 3번째는 가는 길 가운데서 손실, 4번째는 2 늦음(5번째가 앞지름), TCP 첫 순서 번호 1, 처음 RTO 10 | TCP 11단계(t = 0, 2, 4, 5, 8, 9, 12, 13, 19, 23, 27): ACK 2, 3 다음 O(5), L(4) 보관과 중복 ACK 3 두 개(빠른 재전송 없음), 타이머는 ACK 마다 다시 켜져 t=19 에 만료, 3번 재전송, RTO 20, t=23 에 L, L, O 를 함께 넘기고 ACK 6, t=27 모두 확인, 앱은 HELLO. UDP 6단계(t = 0, 2, 4, 5, 8, 9): ACK 없음, 앱은 H, E, O, L. 손실은 t=4 프레임의 길 가운데(x 0.5)에만 보인다 | NET-003 | `src/animations/tcp-udp/frames.test.ts`, e2e TCP 와 UDP 레슨, 장면 겹침 검사 |
| CASE-028 | 정상 | 모든 페이지(두 언어). 예: 단계 설명 `가장 이른 미확인 조각 L(3) 을 다시 보낸다`, 본문 `` `HELLO` 를 ``, 목차 `TCP 와 UDP`, 재생기 시나리오 단추 `TCP/IP 로 보내기`, 재생기 제목 `USB 를 /mnt/usb 에` | 영문, 숫자, 닫는 괄호, 따옴표, 백분율, 인라인 코드 같은 요소 뒤의 공백 + 조사는 줄바꿈 없는 공백(U+00A0)이 된다. 페이지 글자(pre, svg, 화면 읽기 전용 제외)에 보통 공백 + 조사가 남은 곳 0개. 한글 낱말 뒤나 문장 끝 뒤의 "이"(관형사)는 그대로 | UI-008 | `src/lib/keep-words.test.tsx`, e2e 조사 검사 |
| CASE-010 | 정상 | 목차 검색어 `OSI7계층` (띄어쓰기 없음) | 키워드 `OSI 7계층` 을 가진 레슨이 첫 결과 | UI-001 | `src/lib/search.test.ts`, e2e 검색 시나리오 |
| CASE-011 | 정상 | `/learn/db/sql-join/` 에서 언어 전환 | `/en/learn/db/sql-join/`, 다시 전환하면 원래 주소. `/en/` 는 `/` 로 | UI-002 | `src/lib/i18n/config.test.ts`, e2e 언어 전환 시나리오 |

## 판정과 변경

- assumed 인 규칙에 의존하는 레슨만 보류하고 독립 작업(재생기, 퀴즈 부품)은 계속한다.
- 테스트가 통과해도 레슨 내용의 타당성이 확인된 것은 아니다. 출처 대조가 따로 필요하다.
- 기대값을 바꾸면 이유, 확인자, 영향 사례를 기록한다.
- 결함을 찾으면 재현 예시와 검사 경로를 남긴다.
