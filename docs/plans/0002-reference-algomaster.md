---
title: 레퍼런스 분석 - algomaster.io
created: 2026-12-15
updated: 2026-12-15
---

# 레퍼런스 분석: algomaster.io (2026-12-15)

조사 방법: 헤드리스 크롬(Playwright)으로 직접 열고 버튼을 눌러 단계별 상태를 기록. 비로그인 상태.
목적: 동작 방식(패턴)만 참고한다. 글, 그림, 애니메이션 자체는 가져오지 않고 새로 만든다.

## 방문한 페이지
- 홈 `/`, 강의 목록 `/courses`, 로드맵 `/roadmaps`, `/roadmaps/os`
- 애니메이션 허브 `/animations` 와 카테고리 6개 (`dsa-concepts`, `dsa`, `system-design`, `concurrency`, `ai-ml`, `sql`)
- 개별 애니메이션: `dsa-concepts/bfs-queue`, `system-design/tcp-handshake`, `dsa/move-zeroes`, `sql/sql-inner-join`, `concurrency/deadlock`
- 레슨: `/learn/operating-systems/process-states` (본문, 삽입 애니메이션, mermaid 다이어그램, Practice drawing, 퀴즈)
- 강의 목차: `/learn/operating-systems`, `/learn/computer-networks`, `/practice/dsa-patterns`
- 문제 풀이: `/practice/dsa/rotate-array?list=am-300`
- AI 모의면접 목록: `/interview/system-design`
- 모바일(Pixel 7) 레슨, 애니메이션

## 1. 사이트 구성
- 상단 메뉴: Learn(강의), Practice(문제), Interview(AI 모의면접), Resources(애니메이션, 로드맵, 이력서 등), Newsletter
- 강의 그룹: 면접 대비(DSA, 시스템 디자인, LLD, 동시성, SQL, 행동면접), AI/ML, Core CS(운영체제, 네트워크, 마이크로서비스, API 설계, Kafka), 언어(Java, Python, C++, C#, Go), Git
- 운영체제 강의: 16개 장, 153개 챕터. 장마다 마지막에 "Interview Questions" 챕터
- 애니메이션 약 1,150개: DSA 개념 126, DSA 문제 647, 시스템 디자인 212, 동시성 37, AI/ML 95, SQL 32. 카테고리 페이지는 주제 섹션별 카드 목록 + 북마크

## 2. 애니메이션 플레이어 (핵심)
- 공통 조작: 재생/일시정지, 이전 단계, 다음 단계, 처음으로(리셋), 진행 슬라이더(스크럽), 단계 카운터 "현재 / 전체", 속도 선택(1x), 전체화면
- 상단: 한 줄 요약(전구 아이콘) + 시나리오 프리셋 토글 + 리셋
  - 예: BFS `depth 3 / depth 4`, TCP `Open / Close`, 데드락 `Opposite order / Same order`
- 하단 내레이션: 단계마다 문장이 바뀜. 컨트롤 바 위에 상태 요약 한 줄 ("Level 1 of 2, queue size 2")
- 단계별로 바뀌는 값 실례
  - BFS 큐: QUEUE SIZE 0,1,2,4,0 / PEAK MEMORY 0,1,2,4,4 slots / 큐 내용 [1], [2,3], [4,5,6,7] / 마지막에 `SPACE O(n)` 배지. 코드 패널의 현재 줄 강조
  - TCP 핸드셰이크: CLIENT CLOSED, SYN_SENT, ESTABLISHED / SERVER LISTEN, SYN_RECEIVED, ESTABLISHED / 패킷 라벨 `SYN seq=1000`, `SYN-ACK seq=5000 ack=1001`, `ACK ack=5001`, `DATA seq=1001 len=100` / 누적 세그먼트 로그 창
  - SQL INNER JOIN: 두 테이블에서 스캔 중인 행 강조, 결과 테이블에 매칭 행이 하나씩 추가 (8단계)
  - 데드락: 스레드별 코드 진행 위치, 계좌 A, B 의 락 보유(HOLDS) 표시, "T1 needs B, but T2 holds it" 설명
  - 레슨 삽입형(프로세스 상태): 10단계 스테퍼(번호 점 + 단계 제목), 상태 박스(NEW, READY, RUNNING, STOPPED, WAITING) 사이로 PID 칩 이동, 아래 `ps` 출력 표(PID, STAT, COMMAND, STATE HISTORY 색 막대)가 함께 갱신
- 문제 애니메이션(확장형): 풀이 접근법 탭(Extra Array / Two Pointers (Swap) / Minimal Operations), 언어 7종(Java, Python, C++, C#, Go, JavaScript, TypeScript), 실행 줄 강조, 포인터 화살표(i, insertPos), 배열 블록과 인덱스
  - 입력: 프리셋 Input 1~3 + Custom. Custom 은 칩 입력, "정수 -100~100", "7 / 10" 개수 제한, Enter/Tab/쉼표로 추가, Discard/Run
  - 아래에 문제 설명, 난이도, 패턴 태그, 접근법별 시간/공간 복잡도와 코드
- 시각 스타일: 다크 배경, 아이소메트릭 블록(3D처럼 보이지만 SVG). 색으로 상태 구분(대기 회색, 현재 주황, 처리됨 청록, 결과 초록)
- 모바일: 단순 축소가 아니라 배치 변경 (TCP 의 클라이언트-서버가 가로 배치에서 세로 배치로)

## 3. 레슨 페이지
- 3단 레이아웃: 왼쪽 챕터 트리(전체 진도 %, 0/153, 장별 0/10, 챕터 검색, 필터, 유료 잠금 아이콘), 가운데 본문, 오른쪽 목차(현재 섹션 표시, "13 min left" 남은 읽기 시간)
- 메타: 우선순위 배지(High Priority), 읽기 시간(14 min read), 업데이트 날짜, "Listen to this chapter"(유료 오디오)
- 본문 블록: 문단, 핵심 문장 인용 블록, 순서 목록, 비교 표, 코드 블록, mermaid 상태 다이어그램, 삽입 애니메이션
- 다이어그램 도구: 섹션 링크 복사, Explain with AI, Practice drawing(빈 캔버스에 직접 다시 그려보기, 원본 보기 토글, Excalidraw 계열 도구), 전체화면
- 장 끝 퀴즈: "5 quizzes", 1/5 카운터, 유형 라벨(Multiple Choice), 보기 A~D, 즉시 채점과 해설. 홈 소개상 코드 완성, 매칭 유형도 있음. 문항 순서는 열 때마다 바뀌는 것으로 보임
- 하단 고정 바: 이전/다음 챕터, Notes, Star, Complete(완료 체크), Ask AI, Book(읽기 모드), 폭 조절, Aa(글꼴 크기, 글꼴, 줄간격, 본문 폭), 전체화면
- 그 외(로그인 필요): 형광펜 하이라이트(여러 색), 인라인 노트, 강의별 노트북 모아보기

## 4. 문제 풀이 페이지
- 왼쪽 탭: Problem / Solution / Submissions / Notes / Discussion. 예제 입출력을 배열 블록으로 시각화
- 오른쪽: Monaco 에디터, 언어 선택, 풀이 탭 여러 개, Test Cases 7개 + 입력 Visualize, Output, Feedback, Evaluate(AI), Run, Submit
- 상단: 문제 목록(AlgoMaster 300) 이전/다음/랜덤, AI 채팅, 타이머

## 5. 기타
- 로드맵: 주제 노드를 단계별로 나열 (OS 로드맵 약 34개 노드)
- AI 모의면접: 섹션별 표(문제, 난이도, Learn, Simulation, Action, History)
- 연속 학습 일수(불꽃 아이콘), 전역 검색(F 단축키), 다크/라이트 테마, 북마크

## 6. 기술 단서 (번들에서 확인)
- Next.js(`/_next/static`), Tailwind, Radix UI(shadcn 계열), framer-motion, Monaco Editor, mermaid
- 애니메이션은 canvas/WebGL 이 아니라 SVG(요소 300~400개)

## 우리 사이트에 가져갈 패턴
1. 단계 배열(frame) + 공통 플레이어: 알고리즘을 실행하며 단계별 상태 스냅샷을 만들고 플레이어는 배열을 앞뒤로 재생. 그래서 Custom 입력이 가능
2. 레슨 = 글 + 삽입 애니메이션 + 다이어그램 + 퀴즈 (MDX 같은 형식)
3. 진도, 북마크, 완료 체크는 개인용이라 로그인 없이 시작 가능
4. 모바일에서는 애니메이션 배치 자체를 바꾼다

## 추가 관찰 2026-12-15: 운영체제 강의 파일 시스템 장

사용자 제안("algomaster 를 같이 보면서 만들자")으로 리눅스 레슨 전에 다시 열어 봤다. 비로그인, 헤드리스 크롬.

- 강의 목차 화면의 챕터 카드마다 작은 그림(예: 경로 챕터는 `/home/a/x.txt` 길을 강조한 나무)이 있다. 챕터 본문 맨 위에도 같은 계열의 큰 그림.
- "Directories and Path Resolution" 은 유료라 첫 문단만 보인다. 도입이 구체적 상황("백엔드 서비스가 /srv/catalog/config/production.json 을 연다고 하자")이고, 경로를 `/ -> srv -> catalog -> config -> production.json` 조각 사슬로 먼저 보인다.
- 무료 챕터 "File Descriptors": 절 제목이 질문형("Why Use a Handle After Opening a File?"), 뒤쪽에 "/proc 로 관찰하기", 요약, 퀴즈. 정적 그림도 실제 값이 빽빽하다(pid 4211, offset 0x1A40, inode 918273, mode 0644). 세 단계(서술자 표, 열린 파일 설명, inode)를 색 연결선으로 잇는다. 오른쪽 목차에 남은 읽기 시간.

### 우리 쪽에 가져간 것 (패턴만, 그림과 글은 새로 만듦)
- 리눅스 레슨 도입을 자바 서버의 `new FileInputStream(...)` 상황으로 시작
- 장면 위 띠의 경로 조각 사슬(지금 조각 강조, 링크 내용이 끼워지는 모습)
- 실제 값 채우기(마운트 표의 장치와 종류, PID, 오류 이름)와 마운트 지점 -> 마운트 표 연결선
- "직접 해 보기" 절(findmnt, /proc/self 등)
- 남은 후보: 오른쪽 목차와 남은 읽기 시간(todo P1 에 있음), 챕터 카드 그림(갤러리 화면 때)

