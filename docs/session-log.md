---
title: 세션 로그
created: 2026-12-15
updated: 2026-12-15
domain: development
---

# 세션 로그 (최신이 위)

이 파일이 **"언제 무슨 일이 있었나"의 SSOT**다. 세션마다 최상단에 블록 추가.
(커밋은 성긴 단위라 git history 를 이력 SSOT 로 삼지 않는다.)

블록 형식: `## YYYY-MM-DD - 제목` 아래에 **요청/피드백, 수정, 검증, 다음** 순서로 간결하게.

## 2026-12-15 - 피드백: 재생기 스페이스바, 매체 글자 겹침, Hello World, 이름 풀이 (v0.1.6)

- **피드백**: (1) 스페이스바로 일시정지하려니 페이지가 내려가고 다시 재생이 안 된다. 재생기에 초점이 있을 때만 조작, 아니면 기본 스크롤 (2) OSI 매체 단계에서 "매체 위: 비트" 와 매체 이름 글자가 겹침, 이런 디테일을 하나하나 고려해 달라 (3) PDU 데이터를 Hello World 로 명확하게 (4) HTTP, MIME, XDR, TCP, UDP, 세그먼트, 패킷 설명이 부족하다.
- **원인**: 재생기가 화살표와 Home 만 처리해 진행 막대나 무대에 초점이 있을 때 스페이스바가 브라우저 스크롤로 갔다. 무대를 눌러도 초점이 가지 않았다. 매체 이름(WIRE_Y + 24)과 비트 묶음 설명(WIRE_Y + 30 근처)이 같은 높이였다.
- **수정**:
  - 재생기: 스페이스바 = 재생/일시정지(단추, 선택칸은 원래 동작), 무대를 누르면 figure 가 초점, 재생 단추 title 에 "(스페이스바)". PLAYER-003
  - OSI 장면: 배치 값을 `layout.ts` 로 분리하고 매체 이름을 아래로(viewBox 356). 데이터 `Hello World`, 시나리오 "TCP/IP 로 보내기"(채팅 프로그램, 포트 5000 예시). 비트 묶음 폭을 글자에 맞춤. 새 조각은 제자리에서 나타나게(왼쪽 끝에서 계층 더미를 가로질러 날아오던 것 수정)
  - 검사: 프레임 테스트에 PDU, 비트 묶음 폭 검사. e2e 에 스페이스바 시나리오와 "모든 재생기, 모든 단계 장면 글자 겹침, 그림 밖, 상자 넘침" 검사(처음 돌렸을 때 날아오는 조각 겹침을 잡아냄)
  - OSI 레슨: "표에 나온 이름 풀이" 절(HTTP, DNS, SMTP, MIME, XDR, TLS, NetBIOS, SOCKS, TCP, UDP, 포트, IP, 이더넷, MAC, FCS, 데이터 묶음 이름) 두 언어, RFC 11개와 위키백과 대조. 로드맵에 TCP 와 UDP, IP 패킷, 이더넷 프레임, HTTP, 문자 인코딩과 직렬화 레슨 추가
- **검증**: `npm run verify` 통과(Vitest 60건, 훅 31건, build). Docker 갱신 후 e2e 42건 중 40 통과, 2 건너뜀. 매체 단계, OSI 모델 2계층 단계 화면 직접 확인.
- **다음**: 리눅스 디렉터리 구조와 마운트(애니메이션 frames, demo 작성됨, 미커밋) -> 로드맵의 네트워크 이름 레슨들.

## 2026-12-15 - 피드백: 재생기 그림이 작고 글씨가 깨짐 (v0.1.5)

- **피드백**: OSI, 프로세스 상태 재생기의 그림이 너무 작아 글씨가 깨져 보인다. 그림을 키우거나 안의 내용을 키워 달라.
- **원인**: `.stage-svg` 의 높이 상한 240px(배열 합 장면용)이 상태도 장면에도 걸려, 640x330 그림이 약 0.7배로 줄었다. 13px 글자가 화면에서 9px 정도로 그려져 맑은 고딕이 뭉개졌다.
- **수정**: 코드 패널이 없는 장면은 높이 상한을 풀어 무대 폭을 다 쓴다(1440 화면 약 1.3배). 장면을 `.anim__scene` 칸으로 감싸고, 재생기가 680px 미만이면 그림을 640px(1배) 아래로 줄이지 않고 이 칸만 가로 스크롤. DESIGN.md 17.4 갱신. e2e 에 배율 검사(넓은 화면 1.2배 이상, 좁은 화면 1배 이상 + 스크롤) 추가.
- **검증**: `npm run verify` 통과(Vitest 51건, 훅 31건, build). Docker 갱신 후 e2e 38건 중 36 통과, 2 건너뜀. 스크린샷 확인(desktop OSI 재생기 1.3배, mobile 상태도 1배 + 가로 스크롤).
- **다음**: 리눅스 디렉터리 구조와 마운트(출처 읽기 끝: hier(7), FHS 3.0, mount(8), path_resolution(7), proc, sysfs, tmpfs(5)).

## 2026-12-15 - 소챕터: 네트워크 "OSI 7계층과 캡슐화" (v0.1.4)

- **수정**:
  - 애니메이션 `src/animations/osi-layers/`: 보내는 쪽 7 -> 1 캡슐화, 매체, 받는 쪽 1 -> 7 역캡슐화(15단계). 시나리오 "웹 요청 (TCP/IP)"(5, 6계층 헤더 없음, TCP, IP, 이더넷 + FCS)과 "OSI 모델 그대로"(AH ~ DH + DT). 무대의 접근 이름을 언어별로("보내는 쪽 4계층: TCP | ...")
  - 레슨 두 언어: 일곱 계층 표(PDU, 예), SDU 와 PDU, 같은 계층끼리의 프로토콜(EtherType, 프로토콜 번호), TCP/IP 4계층 대응, 장비별 계층, 퀴즈 5문항, 출처 글자 링크
  - domain-contract NET-002(checked), CASE-014. e2e 두 언어 시나리오
- **출처 대조**: 위키백과 OSI 문서(계층 표, PDU, 표현 계층 예 MIME/XDR/TLS, 세션 계층 예 NetBIOS/SOCKS), RFC 1122 1.1.3절, RFC 5737, IANA Protocol Numbers(6,TCP), IANA EtherType(0800 = IPv4), ITU-T X.200 주소 응답 200 확인. 처음 쓴 예("문자 인코딩", "RPC 세션")를 출처 표의 예로 바꿨다.
- **검증**: `npm run verify` 통과(Vitest 51건, 훅 31건, build). Docker 갱신 후 e2e 36건 중 34 통과, 2 건너뜀. 스크린샷 확인(desktop, mobile OSI 재생기 4계층 장면).
- **다음**: 리눅스 디렉터리 구조와 마운트.

## 2026-12-15 - 화면 틀: 여러 단계 목차, 바깥 링크, 목차 폭 끌기 (v0.1.3)

- **피드백**: (1) 레슨 출처가 날것 주소로 보임, 하이퍼링크로 다르게 (2) 목차를 운영체제 > 리눅스 > ... 처럼 여러 단계로 접고 펼치기 (3) 긴 이름이 잘림, 목차를 끌어서 넓히되 본문은 줄지 않게. 운영체제에 리눅스, 윈도우 내용(/, /mnt, /sys 등)을 더해 달라는 요청. 마지막으로 "말한 것만 하지 말고 스스로 더할 것을 찾아 소챕터마다 커밋, 푸시하며 계속 이어 가라".
- **수정**:
  - catalog: 주제 > 묶음(중첩) > 레슨 트리(`GroupEntry`, `lessonTrail`). 주소는 그대로. 기존 레슨을 묶음으로 정리하고 리눅스 디렉터리, 윈도우 경로 레슨을 planned 로 추가
  - 목차: 재귀 `TreeNode`, 묶음마다 펼침 상자, 줄마다 title. 홈 표와 레슨 갈피에 묶음 경로, 검색 맥락에도 경로
  - 바깥 링크: `src/components/mdx/external-link.tsx`(글자 + 사이트 칩 + 아이콘 + 새 탭), MDX `a` 대응, 운영체제 레슨 출처를 글자 링크로
  - 목차 폭: `NavSplitter`(끌기, 화살표, Home/End, 두 번 누르기), `src/lib/nav-width.ts`, 기본 폭 240 -> 288
  - 운영: `docs/plans/0003-content-roadmap.md`(자율 확장 순서와 규칙), CLAUDE.md 협업 규칙, 메모리
- **발견과 수정**: 바깥 링크 안의 `.sr-only`(absolute)가 기준 상자 없이 페이지 기준으로 놓여 운영체제 레슨 문서가 세로로 2274px 늘어났다. 링크를 기준 상자로 고치고, 문서 세로 넘침 검사를 e2e 에 더했다(옛 빌드에서 실패, 새 빌드에서 통과 확인).
- **검증**: `npm run verify` 통과(Vitest 51건, 훅 31건, build). Docker 갱신 후 e2e 32건 중 30 통과, 2 건너뜀(넓은 화면 전용). 스크린샷 확인(출처 링크, 목차 408px 로 넓힌 화면).
- **다음**: 소챕터 OSI 7계층 마무리 -> 리눅스 디렉터리 구조 -> 윈도우 경로 -> 로드맵 순서.

## 2026-12-15 - 챕터 1: 퀴즈 부품 + 운영체제 "프로세스 상태 전이" (v0.1.2)

- **요청**: 챕터마다 커밋, 푸시하며 계속 진행. 중간 질문 "DB 가 없는데 나중에 Vercel 에 올려도 되나" -> 정적 내보내기라 그대로 동작, 404(global-not-found)는 첫 배포 때 미리보기에서 확인, 배포는 한참 뒤(사용자).
- **출처 대조**: OSTEP 4장 원문(PDF 텍스트)에서 Running, Ready, Blocked 와 전이, 처음/마지막 상태, PCB 확인. Java `Thread.State` 문서에서 RUNNABLE 설명 확인. OS-001 을 checked 로.
- **수정**:
  - 퀴즈: `src/lib/quiz.ts`(채점, 데이터 검사), `src/components/quiz/quiz.tsx`, 모든 `*.quiz.ts` 를 모아 검사하는 `src/content/quiz.test.ts`
  - 애니메이션: `src/animations/process-states/`(CPU 1개 이산 시간 스케줄러, 시나리오 입출력 대기, 시간 할당 만료, 섞어서), 상태도 SVG, 프로세스 표 이동
  - 레슨: `src/content/os/process-states.{ko,en}.mdx`, 퀴즈 4문항, catalog published
  - 재생기: 코드 패널 없는 장면은 무대가 전체 폭(`anim__body--single`)
  - 디자인: DESIGN.md 17.4 상태도 규칙, 17.5 퀴즈 신설(이하 번호 하나씩 밀림)
- **발견과 수정**: 스크린샷에서 (1) 고르지 않은 라디오에 검은 네모: 라디오 묶음이 `:indeterminate` 에 걸려 sh-classic 의 체크박스 표시가 그려짐 -> 라디오에서 지움, todo 에 디자인 시스템 결함으로 기록 (2) 정답 보기 글자가 회색: `.sh-check:has(input:disabled)` 가 더 구체적 -> 선택자 보강 (3) catalog 앞뒤 레슨 테스트가 객체 동일성 비교 -> 값 비교 (4) 모바일 무대 사진이 spring 이동 중에 찍힘 -> e2e 사진 전 800ms 대기.
- **검증**: `npm run verify` 통과(Vitest 40건, 훅 31건, build). Docker 갱신 후 e2e 26건 중 24 통과, 2 건너뜀(넓은 화면 전용). 두 뷰포트 스크린샷 확인.
- **다음**: 챕터 2 네트워크 "OSI 7계층과 캡슐화".

## 2026-12-15 - 화면 틀: 목차 검색, 영어 전환, 트리 여백, 본문 가운데 (v0.1.1)

- **요청/피드백**: `feedback/` 스크린샷 4장. 트리 [+]/[-] 가 벽에 붙음, 메뉴바 sh-cs-archive 항목이 홈과 겹침, 본문이 왼쪽에 쏠림(가운데로, 여백은 너무 크지 않게). 기능 요청: 목차 위 검색(챕터와 개념어, 예: OSI7계층), 한국어 기본 + 영어 전환, 미구현 레슨 구현, 커밋과 푸시 자동. 이어서 "다음 단계도 알아서, 챕터마다 커밋 푸시".
- **수정**:
  - 경로: `(ko)`, `(en)/en` 두 루트 레이아웃 + `global-not-found` (ADR-0003). 화면 내용은 `src/components/pages/` 공용 부품
  - 문구: `src/lib/i18n/`(config, messages, locale-context). catalog 제목, 요약, 키워드를 두 언어로. MDX 를 `<slug>.<언어>.mdx` 로, 사용법 레슨 영어판
  - 검색: `src/lib/search.ts`(정규화: 공백, 대소문자, 하이픈 무시), 절 제목은 빌드 때 MDX 에서 추출(`src/content/outline.ts`), h2, h3 앵커 id(`src/lib/heading.ts`)
  - 화면: 메뉴바 사이트 이름 제거, 언어 전환 링크, 트리 왼쪽 여백 20px, 본문 열 70em 가운데, 레슨 끝 이전/다음, 홈 표에 요약 줄, 상태 칩 줄바꿈 방지
  - 재생기 문구와 배열의 합 단계 설명을 언어별로
  - 문서: brief 시나리오 7, 8 추가와 OSI 레슨 M1 편입, DESIGN.md 17.2, 17.3, 17.6, plans/0001 10~12번, 피드백 보관 `docs/feedback-archive/2026-12-15-sidebar-layout/`
- **검증**: `npm run verify` 통과(Vitest 29건, 훅 31건, build). Docker 갱신 후 e2e 20건 통과, 2건 건너뜀(넓은 화면 전용). 스크린샷 확인 중 mobile 홈의 상태 칩 줄바꿈과 영어 상태 줄 "1 lessons" 를 발견해 고쳤다.
- **다음**: 퀴즈 부품 + 운영체제 레슨부터 챕터 단위로 공개.

## 2026-12-15 - GitHub 공개 저장소 생성, 첫 푸시

- **요청**: 저장소를 만들고 커밋, 푸시한 뒤 로컬에서 볼 수 있게 Docker 로 띄우기.
- **수정**: `gh repo create coolmarvel/sh-cs-archive --public` 으로 origin 연결. 공개 전에 oh-my-design 스킬(MIT) 라이선스 원문 `.claude/skills/LICENSE-oh-my-design.txt` 와 README 라이선스 절 추가. 커밋된 파일에 개인 이메일, 로컬 경로가 없는지 검색으로 확인.
- **검증**: `npm run verify:full` 통과(Vitest 16건, 훅 31건, build, Docker 갱신, e2e 12건). http://localhost:8084 응답 200.
- **다음**: 사용자 사이트 확인과 피드백. 씨앗(project-seed) 수정은 범위 확인 후 그 저장소에서. 이 프로젝트는 M1 1번 퀴즈 부품.

## 2026-12-15 - 킥오프 완료: sh-cs-archive v0.1.0

- **요청**: project-seed 위저드. 웹 서비스, algomaster.io 처럼 CS 개념을 단계 애니메이션으로 공부하는 개인 사이트. 참고 사이트의 다른 페이지 동작과 표시 값까지 조사. 스택 Next.js + MDX, 저장·로그인 없음, 디자인 sh-design-system classic 라이트 + 맑은 고딕 + 굵게 없음. 첫 주제 운영체제, 네트워크, 자료구조와 알고리즘, 데이터베이스. 이후 OSI 7계층, L2/L4 장비, 라우터. 도메인 개념은 제외.
- **조사**: 헤드리스 크롬으로 참고 사이트의 애니메이션 5종, 레슨, 강의 목차, 문제 풀이 화면을 직접 조작해 기록 -> `plans/0002-reference-algomaster.md`.
- **수정**:
  - 문서: 브리프(confirmed), ADR-0002(스택, 저장, 디자인), plans 0001/0002, domain-contract 초안, DESIGN.md 17절(프로젝트 규칙), CLAUDE.md·AGENTS.md 킥오프 슬롯
  - 스캐폴드: create-next-app 16.5.1 -> 정적 내보내기 + MDX + 레슨 경로, 레슨 목록 SSOT(`src/content/catalog.ts`), 단계 재생기(`src/lib/player/`, `src/components/player/`), 예제 애니메이션 배열의 합, 화면 틀(메뉴바, 목차 트리, 상태 줄), Shiki 코드 블록
  - 디자인: sh-ds 0.1.3 init(css, tailwind4, classic), 굵게 덮어쓰기, 재생기 트랙바 확장, oh-my-design 스킬 3개만 설치(전체 설치는 settings.json 을 덮어씀)
  - 하네스: 보호 훅 2개를 stdin JSON 입력으로 다시 작성, format 훅 추가, 합성 입력 검사 `npm run test:hooks`, settings.json timeout 을 초 단위로
  - 배포: `deploy/web.Dockerfile`(node:24-slim 빌드, nginx:1.29-alpine), `deploy/nginx.conf`, `docker-compose.yml`(8084)
- **검증**: `npm run verify` 통과(Vitest 16건, 훅 31건 포함). Docker 로 띄운 http://localhost:8084 에서 e2e 12건 통과(desktop, mobile). 두 뷰포트 스크린샷 육안 확인.
- **다음**: M1 1번 퀴즈 부품. 원격 저장소 생성 여부는 사용자 확인.
