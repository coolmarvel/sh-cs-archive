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
| PLAYER-002 | 끝에서 재생하면 처음부터 다시 재생하고, 자동 진행은 마지막 단계에서 스스로 멈춘다. 입력을 바꾸면 단계 0 으로 돌아가고 속도는 유지한다 | 제품 결정 (ADR-0002) | 이성현 | confirmed |
| DEMO-001 | 배열의 합: 시작(sum=0) 1단계 + 원소마다 1단계 + 끝 1단계. 각 단계의 sum 은 그때까지의 누적합 | 산술 정의 | 이성현 | confirmed |
| UI-001 | 목차 검색은 공백, 대소문자, 하이픈, 마침표, 괄호를 무시하고 부분 일치로 찾는다. 결과 순서는 레슨 제목(주제 포함) > 키워드 > 절 제목 > 요약, 같은 종류는 목록 순서. 준비 중 레슨도 결과에 나오되 링크가 아니다 | 사용자 요청 2026-12-15 (챕터와 개념어 검색) | 이성현 | confirmed |
| UI-002 | 한국어가 기본(접두사 없음), 영어는 `/en`. 언어 전환은 같은 페이지의 다른 언어 주소로 간다 | 사용자 요청 2026-12-15, ADR-0003 | 이성현 | confirmed |
| UI-003 | 목차는 주제 > 묶음(여러 단계) > 레슨 트리이고 묶음마다 접고 펼친다. 레슨 주소는 묶음과 무관하게 `/learn/<주제>/<slug>/` 이다 | 사용자 요청 2026-12-15 | 이성현 | confirmed |
| UI-004 | 목차 폭은 분할 막대로 200px 부터 min(480px, 창 폭 - 본문 열 폭) 까지 바꾼다. 목차를 넓혀도 본문 열 폭은 줄지 않는다 | 사용자 요청 2026-12-15 | 이성현 | confirmed |
| UI-005 | 레슨의 바깥 링크는 날것 주소 대신 링크 글자 + 사이트 이름으로 보이고 새 탭에서 열린다 | 사용자 요청 2026-12-15 | 이성현 | confirmed |
| QUIZ-001 | 퀴즈는 문항마다 4지선다. 고르는 즉시 채점하고 해설을 보이며 그 문항의 다른 보기는 잠근다. 정답 보기는 초록, 틀리게 고른 보기는 빨강. 점수 줄은 맞힌 수와 푼 수. 다시 풀기는 모두 처음으로. 저장하지 않는다 | 브리프 핵심 시나리오 4 | 이성현 | confirmed |
| OS-001 | 프로세스 5상태 New, Ready, Running, Waiting, Terminated. 전이: New->Ready(승인), Ready->Running(디스패치), Running->Ready(인터럽트, 시간 할당 만료), Running->Waiting(입출력·이벤트 대기), Waiting->Ready(대기 완료), Running->Terminated(종료). Waiting->Running 직접 전이는 없다. 애니메이션 모델: CPU 1개, 준비 큐 FIFO, 시간 할당이 있으면 라운드 로빈, 같은 시각의 입출력 완료가 시간 할당 만료보다 먼저 큐에 선다, 기다리는 프로세스가 없으면 선점하지 않는다 | OSTEP 4장 "The Abstraction: The Process" 그림 4.2 원문 대조(Running, Ready, Blocked, 처음/마지막 상태, Blocked 는 사건 뒤 Ready 로). 5상태 이름은 Silberschatz 표기(원문 미대조). 애니메이션 모델의 동시 사건 순서는 제품 결정 | 에이전트 대조 2026-12-15, 사용자 확인 대기 | checked |
| NET-002 | OSI 참조 모델 7계층(응용, 표현, 세션, 전송, 네트워크, 데이터 링크, 물리). 각 계층은 아래 계층의 서비스를 쓰고 위 계층에 서비스를 준다. 보내는 쪽은 위층 PDU 를 SDU 로 받아 헤더를 붙여 자기 PDU 를 만들고(2계층은 트레일러도), 받는 쪽은 같은 계층이 붙인 헤더를 같은 계층이 뗀다. PDU 이름: 4 세그먼트, 3 패킷, 2 프레임, 1 비트, 5~7 데이터. TCP/IP 는 응용, 전송, 인터넷, 링크 4계층. 애니메이션 값: TCP 프로토콜 번호 6, IPv4 EtherType 0x0800, 문서용 주소 192.0.2.10, 198.51.100.20 | ITU-T X.200(ISO/IEC 7498-1), 위키백과 "OSI model" 계층 표와 PDU, RFC 1122 1.1.3절, RFC 5737, IANA Protocol Numbers(6 = TCP), IANA EtherType(0x0800 = IPv4) 원문 대조. 계층별 예(MIME, XDR, NetBIOS, SOCKS)는 위키백과 표 | 에이전트 대조 2026-12-15, 사용자 확인 대기 | checked |
| NET-001 | TCP 3-way 핸드셰이크: 클라이언트 SYN(seq=x), 서버 SYN-ACK(seq=y, ack=x+1), 클라이언트 ACK(seq=x+1, ack=y+1). 상태: 클라이언트 CLOSED->SYN-SENT->ESTABLISHED, 서버 LISTEN->SYN-RECEIVED->ESTABLISHED. SYN 은 순서 번호 1개를 쓴다. 초기 순서 번호(x, y)는 연결마다 정하며 0 이 아니어도 된다 | RFC 9293 (연결 수립, 상태 기계), RFC 6528 (초기 순서 번호) | 미확인 | assumed |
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
| CASE-014 | 정상 | OSI "웹 요청" / "OSI 모델 그대로" 시나리오 | 둘 다 15단계(보내는 쪽 7, 매체 1, 받는 쪽 7). 받는 쪽 n계층의 묶음 = 보내는 쪽 n계층의 묶음. 웹 요청은 5, 6계층에서 헤더가 붙지 않고 2계층에 FCS 트레일러 | NET-002 | `src/animations/osi-layers/frames.test.ts`, e2e 네트워크 레슨 |
| CASE-015 | 정상 | 목차에서 "리눅스 접기" | 그 아래 묶음과 레슨이 숨고 다른 주제는 그대로. 안쪽 "파일 시스템" 만 접을 수도 있다 | UI-003 | e2e 목차 트리 시나리오 |
| CASE-016 | 정상 | 1440 화면에서 분할 막대를 오른쪽으로 120, 다시 600 | 목차 408 -> 480(상한), 본문 열 폭 변화 없음. Home 200, 새로 고친 뒤 200 유지, 두 번 누르면 288 | UI-004 | `src/lib/nav-width.test.ts`, e2e 분할 막대 시나리오 |
| CASE-017 | 실패 | 모든 공개 페이지의 문서 크기 | 문서 자체의 가로, 세로 넘침 0 (본문 칸만 스크롤) | UI-005 사고 재발 방지 | e2e 넘침 시나리오 |
| CASE-010 | 정상 | 목차 검색어 `OSI7계층` (띄어쓰기 없음) | 키워드 `OSI 7계층` 을 가진 레슨이 첫 결과 | UI-001 | `src/lib/search.test.ts`, e2e 검색 시나리오 |
| CASE-011 | 정상 | `/learn/db/sql-join/` 에서 언어 전환 | `/en/learn/db/sql-join/`, 다시 전환하면 원래 주소. `/en/` 는 `/` 로 | UI-002 | `src/lib/i18n/config.test.ts`, e2e 언어 전환 시나리오 |

## 판정과 변경

- assumed 인 규칙에 의존하는 레슨만 보류하고 독립 작업(재생기, 퀴즈 부품)은 계속한다.
- 테스트가 통과해도 레슨 내용의 타당성이 확인된 것은 아니다. 출처 대조가 따로 필요하다.
- 기대값을 바꾸면 이유, 확인자, 영향 사례를 기록한다.
- 결함을 찾으면 재현 예시와 검사 경로를 남긴다.
