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

## 2026-12-15 - 운영체제 레슨 "윈도우 드라이브와 경로" 공개 (v0.4.0, MINOR: 새 레슨)

- **레슨**: 드라이브 문자마다 따로 있는 뿌리(`C:` 는 `\Device\HarddiskVolumeN` 을 가리키는 심볼릭 링크), 경로 모양 6가지, 드라이브별 현재 디렉터리 함정(자바 `getAbsolutePath` 포함), `GetFullPathName` 정규화 다섯 단계, `\\?\` 와 `\\.\`, 자바의 역슬래시 escape 와 `isAbsolute`, 쓸 수 없는 글자와 이름, MAX_PATH, 알려진 폴더 표, System32 와 SysWOW64 리디렉터, 탑재된 폴더(리눅스 마운트와 비교), WSL `/mnt/c`, 직접 해 보기, 퀴즈 6문항, 출처 9개.
- **장면** (`src/animations/windows-paths/`): 위 띠에 경로 전, 후 두 줄(붙인 글자 파랑, 지운 글자 빨강 + 취소선, 종류를 정한 앞부분 테두리, 글자마다 고정 간격), 왼쪽 정규화 다섯 단계 + 볼륨 찾기, 오른쪽 프로세스 현재 디렉터리, 드라이브별 현재 디렉터리, 드라이브 문자와 볼륨 표. 붙인 글자가 온 줄에서 띠까지 꺾인 점선. 시나리오 6개(상대, D:파일, \ 로 시작, UNC, \\?\, 탑재된 폴더).
- **실제 확인**: 윈도우 11 PowerShell 5.1 `[IO.Path]::GetFullPath` 로 8가지 경로의 정규화 결과, 명령 프롬프트에서 드라이브별 현재 디렉터리(`D:report.txt` 가 D: 의 마지막 디렉터리 기준, `C:report.txt` 가 C:\Windows 기준). 개인 경로와 폴더 이름은 쓰지 않음(초안을 사용자 폴더 이름, C: 루트 폴더 이름과 대조해 일반 단어만 겹침을 확인).
- **출처 대조**: .NET 문서의 "letter and a colon isn't relative is obviously not correct" 문장, 명령 프롬프트의 숨은 환경 변수, KNOWNFOLDERID Remarks 표(64비트 윈도우의 32비트 프로그램은 Program Files (x86)), File System Redirector(SysArm32, 돌리지 않는 하위 폴더, GetSystemWow64Directory), Creating Mounted Folders(NTFS 볼륨만, 대상은 NTFS 아니어도 됨, 볼륨 고장) 원문을 다시 받아 확인. 탑재된 폴더 문서의 옛 주소 2개는 404 라 새 주소로.
- **역슬래시 글자**: 맑은 고딕이 U+005C 를 ₩ 모양으로 그려 장면의 단계 결과와 단추에 `C:₩Users`, 고정폭 글자에는 `C:\Users` 가 섞여 나왔다. 이 한 글자만 `sh-backslash` 글꼴 면(unicode-range U+005C)으로 그리고(ADR-0006), 본문에 한국어 글꼴에서 ₩ 로 보이기도 하는 같은 글자라는 안내를 넣었다.
- **병행 작업**: 본문 ko, en 과 퀴즈 초안은 하위 작업이 쓰고, 리드가 사실 대조, 개인 정보 검사, 장면 연결, 안내 문단을 더했다.
- **테스트**: frames.test 16건(정규화 단계, 시나리오, 배치 4건), e2e 윈도우 레슨(드라이브 상대, 상대 경로 끝, \\?\, 탑재된 폴더, 역슬래시 글꼴, 퀴즈), 영어 레슨, 장면 글자 겹침 검사와 줄바꿈 검사에 윈도우 페이지 두 언어.
- **문서**: domain-contract OS-003(checked), CASE-023, DESIGN.md 17.1(역슬래시), 17.4(윈도우 장면), ADR-0006, 로드맵 체크.
- **검증**: 첫 `npm run verify:full` 에서 e2e 4건 실패(글꼴 이름 비교: Chrome 은 `sh-backslash` 를 따옴표 없이 돌려준다, 줄바꿈: 41자 인라인 코드 `TreeMap<>(...)` 가 괄호에서 갈라짐) -> 테스트를 따옴표 무시로, 본문의 그 코드를 두 조각으로, 줄바꿈 검사는 keepText 한도(32단위)를 넘는 조각을 빼도록. 이어 `C:₩Users` 가 ₩ 옆에서 갈라지는 일이 한 번 나와 ₩ 를 묶을 글자에 더함. 마지막 `npm run verify:full`: typecheck, lint, format:check, Vitest 102, 훅 31건, build, Docker 갱신, e2e 54 통과, 2 의도적 건너뜀. 화면 확인: 장면 시나리오 5개 x 단계 4개(1440), e2e 스크린샷 desktop, mobile.
- **남은 것**: 휴대폰에서 시나리오 입력 줄(`cwd = ...; open(...)`)이 재생기 오른쪽 선을 조금 넘는다. 다음 커밋에서 고친다(todo).
- **다음**: 네트워크 > TCP 와 UDP(사용자 요청: 세그먼트, 데이터그램 이름 설명 부족).

## 2026-12-15 - 피드백: 단어가 갈라지는 줄바꿈, 코드 블록과 표 여백, 화살표 정렬 (v0.3.1, PATCH: 공개 화면 다듬기)

- **피드백**: 표에서 SMTP, NetBIOS 가 가운데서 갈라짐(재발 방지까지), 리눅스 레슨 명령 출력 블록이 왼쪽 선에 붙음(그 밖에 여백 필요한 곳도), 상태 전이 표 화살표를 세로 한 줄로. 스크린샷은 `feedback-archive/2026-12-15-line-breaks/`.
- **원인**: sh-classic `.sh-root` 의 `overflow-wrap: anywhere` 가 표 칸 최소 폭을 글자 한 자로 줄인다. 또 하이픈, 슬래시, 괄호 앞뒤에서 줄이 바뀐다. 언어 표시 없는 코드 블록은 `pre.code-block--plain` 하나라 `.code-block pre` 여백 규칙이 걸리지 않았다.
- **수정**:
  - CSS: `overflow-wrap: break-word` 로 덮음, `.nobr`, 제목과 요약 `text-wrap: balance`, 문단과 표 칸 `pretty`, 본문 표 칸 좌우 8px 위아래 4px, `code-block--plain` 여백 8px 12px
  - `src/lib/keep-words.tsx`: 하이픈, 슬래시, 괄호가 든 32단위 이하 조각을 `span.nobr` 로. MDX p, li, td, th, a, strong, em, code, h2, h3 와 퀴즈, 재생기 단계 설명, 레슨 요약, 주제 요약, 표 요약에 연결
  - `src/components/mdx/lesson-table.tsx`: 몸통 줄이 모두 `A -> B` 인 열을 출발 | -> | 도착 세 칸으로(머리 colspan 3, 사이 선 감춤, 글자 폭만큼)
  - Vitest 가 `*.test.tsx` 도 돈다. `keep-words.test.tsx`(CASE-025), `lesson-table.test.tsx`(CASE-026)
  - e2e: 모든 페이지를 1440, 1024, 820, 휴대폰에서 열어 갈라진 조각 0개(CASE-025), 전이 표 화살표 x 가 모두 같음(CASE-026)
  - 문서: ADR-0005, DESIGN.md 17.3, 17.9(새 절, 옛 17.9 는 17.10), domain-contract UI-008, CASE-025, CASE-026, CLAUDE.md 함정 2줄과 코드 지도
- **측정**: 같은 스크립트(페이지 14개 x 창 폭 1920 ~ 360 10가지)로 갈라진 단어 220곳 -> 0곳. 화면 확인: 전이 표(1440, 412 영어), 명령 출력 블록, OSI 표(900, 412 한국어, 412 영어는 표 안 가로 스크롤), 퀴즈(1440, 412), 재생기, 인용, 이전/다음, 묶음 페이지.
- **검증**: e2e 전체 50 통과, 2 의도적 건너뜀(Docker 갱신 후). `npm run verify`(typecheck, lint, format:check, Vitest 98, 훅 31건, build) 통과. verify 는 윈도우 레슨 초안 3파일(카탈로그 planned)을 잠시 치우고 실행해 커밋 내용과 같은 상태로 검사했다.
- **병행**: 윈도우 레슨 본문(ko, en)과 퀴즈 6문항 초안을 하위 작업으로 작성(미커밋, 다음 단계에서 검토 후 공개).
- **다음**: 윈도우 드라이브와 경로 레슨 공개(v0.4.0).

## 2026-12-15 - 피드백: 갈피를 왼쪽으로, 주제와 단원 페이지, 본문 폭, 글자 크기 (v0.3.0, MINOR: 새 화면 기능 주제, 묶음 페이지)

- **피드백**: 갈피를 본문 칸 왼쪽으로, 본문을 더 넓게(여백이 너무 큼), 갈피의 리눅스를 누르면 홈처럼 그 아래 표를 보고 다시 눌러 들어가기, 목차의 리눅스도 눌러지게, 글씨를 조금 키우기. 스크린샷은 `feedback-archive/2026-12-15-crumbs-width/`.
- **수정**:
  - 주소: 주제 `/learn/<주제>/`, 묶음 `/learn/<주제>/<묶음>/.../`. 레슨 route `[topic]/[lesson]` 을 `[topic]/[...path]` 로 바꾸고 `learn-page.tsx` 가 레슨인지 묶음인지 해석. 레슨 주소는 그대로. 첫 단계 묶음 id 와 레슨 slug 겹침 검사 추가(ADR-0004)
  - catalog: `SectionRef`, `sectionHref`, `allSections`, `findSection`, `sectionLessons`, `sectionCrumbs`
  - 부품: `Crumbs`(본문 칸 왼쪽 위, 링크 + 지금 페이지), `CatalogTable`(홈 표를 공용으로: 깊이별 단원, 주제와 단원 이름 링크), `SectionPage`(제목, 레슨 수, 표). `home-table.ts` 에 깊이 인자
  - 목차: 주제와 묶음 이름이 그 페이지 링크(지금 페이지 강조), 펼침 상자는 그대로
  - CSS: 글자 토큰 한 칸씩(12/13/14/15/18), 본문 열 `clamp(840px, 100vw - 533px, 1200px)`, 갈피와 레슨 수 줄
  - 문서: ADR-0004, DESIGN.md 17.1-17.3, domain-contract UI-007, CASE-024, CLAUDE.md 코드 지도
  - 테스트: catalog 2건, home-table 1건, e2e 갈피 시나리오(갈피 위치, 리눅스, 파일 시스템, 주제 페이지, 목차 윈도우), 넘침 검사 페이지 목록에 주제, 묶음 페이지 두 언어. 옛 갈피 글자를 찾던 테스트 2곳을 새 갈피로
- **검증**: `npm run verify:full` 에서 typecheck, lint, format:check, Vitest, 훅 31건, build, Docker 갱신 통과, e2e 는 옛 갈피 글자(네트워크 > 계층 모델)를 찾는 테스트 2건(desktop, mobile) 실패. 테스트 수정 후 e2e 전체 다시: 46 통과, 2 의도적 건너뜀. lint, format:check 다시 통과. 1920, 1440(레슨, 리눅스, 운영체제), 휴대폰(리눅스) 화면과 e2e 스크린샷(홈, 묶음, 리눅스 재생기) 직접 확인.
- **진행 중(미커밋)**: 윈도우 경로 정규화 애니메이션 `src/animations/windows-paths/frames.ts` 와 테스트 12건(CASE-023). 장면과 레슨은 다음 단계.
- **다음**: 윈도우 드라이브와 경로 레슨(장면, 본문, 퀴즈) -> v0.4.0.

## 2026-12-15 - 피드백: 홈 표 상태 칩 여백, 주제 칸 합치기, 단원 칸 (v0.2.1, PATCH: 공개한 화면 다듬기)

- **피드백**: (1) 상태 칩이 칸 위에 딱 붙어 보기 좋지 않다. (2) 주제마다 레슨이 늘어날 테니 주제 칸을 하나로 합치자. (3) 목차처럼 주제와 레슨 사이에 구별할 칸을 하나 더 두자. 스크린샷 3장은 `feedback-archive/2026-12-15-home-table/`.
- **원인**: sh-table 칸은 한 줄 높이에 위아래 여백 0 이라 여러 줄 칸에서 칩과 글자가 선에 붙었다. 홈 표는 주제 첫 줄에만 이름을 쓰고 나머지는 빈 칸이었고, 묶음은 레슨 위 작은 글자에만 있었다.
- **수정**:
  - `src/lib/home-table.ts`(새 파일): 주제 칸, 단원 칸을 몇 줄 합칠지 계산하는 순수 함수 `homeRows`, 주제별 tbody 묶음 `topicGroups`. 단원 = 주제 바로 아래 묶음
  - `home-page.tsx`: 주제 | 단원 | 레슨 | 상태. 주제마다 tbody, 주제 칸은 `th scope="rowgroup"` + rowspan, 단원 칸 rowspan. 단원 아래 묶음은 레슨 위 갈피
  - CSS: 칸 위아래 6px, 상태 칩 가운데, 합친 칸은 hover 색 없음, 768px 미만은 단원 칸을 숨기고 갈피를 단원부터. 주제 머리글이 nowrap 을 물려받아 휴대폰에서 레슨 칸을 좁히던 것을 줄바꿈 허용으로
  - 문구 `단원` / `Unit`. DESIGN.md 17.2 홈 표, domain-contract UI-006(confirmed, 사용자 피드백), CASE-022
  - 테스트: `home-table.test.ts` 4건, e2e 홈 시나리오(행 머리글, rowspan, 칩 세로 가운데 2px 이내, 넓은 화면과 좁은 화면 단원 표시). 숨긴 글자까지 읽는 `toHaveText` 기본값 때문에 한 번 실패해 `useInnerText` 로 비교
- **검증**: `npm run verify:full` 에서 typecheck, lint, format:check, Vitest 75건, 훅 31건, build, Docker 갱신 통과, e2e 는 위 테스트 1건 실패. 테스트를 고친 뒤 typecheck, lint, format:check 와 e2e 전체 다시 실행: 44건 통과, 2건 의도적 건너뜀. 홈 desktop(한, 영), mobile 스크린샷 직접 확인.
- **다음**: 윈도우 드라이브와 경로 레슨.

## 2026-12-15 - 운영체제 레슨 "리눅스 디렉터리 구조와 마운트" 공개 (v0.2.0, MINOR: 새 레슨 공개)

- **요청**: 작업이 멈춘 것 같으니 계속 이어서 할 것. 버전(PATCH, MINOR, MAJOR)도 에이전트가 판단해 올릴 것. algomaster.io 를 같이 보면서 만들면 좋겠다.
- **버전 정책**: CLAUDE.md "버전 정책"과 AGENTS.md 7번을 바꿨다. 수정은 PATCH, 새 레슨과 새 화면 기능은 MINOR, v1.0 기준 달성은 MAJOR(confirmed 는 사용자 확인). 이번은 새 레슨 공개라 0.1.8 -> 0.2.0.
- **algomaster 관찰**: 운영체제 강의 파일 시스템 장을 다시 봤다(경로 챕터는 유료라 도입만, 무료 File Descriptors 챕터 전체). 구체적 상황으로 시작하는 도입, 경로 조각 사슬, 실제 값이 빽빽한 그림, /proc 로 관찰하기 절을 패턴으로만 가져왔다. 기록은 `plans/0002-reference-algomaster.md` 끝 절.
- **수정**:
  - 애니메이션 `src/animations/linux-paths/`: 예시 시스템 나무와 마운트 표. 경로 해석 시나리오 4개(USB, /proc/self, 상대 경로, 없는 이름)는 path_resolution(7) 절차를 실제로 돌리며 단계 생성. 마운트 시나리오 5단계(ls, lsblk, mount, ls, umount). 위 띠에 경로 조각 사슬(링크 내용 4242 가 남은 조각 앞에 끼워짐) 또는 친 명령, tree 명령 같은 가지선(지나온 길 강조), 지금 파일 시스템의 마운트 지점과 마운트 표 줄을 잇는 꺾인 점선, 오른쪽에 찾는 곳, 지금 항목(종류), 파일 시스템(짧은 설명)
  - 레슨 두 언어: 하나의 나무(자바 `File.listRoots`), 주요 디렉터리 표와 자바 서버가 쓰는 자리, 디스크가 아닌 곳(이 컴퓨터 findmnt 관찰), /proc, /sys, /dev, /run, /tmp, /var/tmp, 마운트(가려짐, 자바 Map 비유), 경로 해석 절차와 오류 이름, `Path.normalize` 와 `toRealPath`, 직접 해 보기, 퀴즈 6문항, 출처 9개(링크 응답 200 확인)
  - 본문 초안의 확인 안 된 문장 둘을 원문에 맞춤: `java.io.tmpdir` 은 자바 문서상 유닉스에서 보통 /tmp 또는 /var/tmp, /boot 예 `vmlinuz` 삭제
  - catalog 공개, domain-contract OS-002(checked), CASE-020(경로 해석), CASE-021(마운트). 사례 번호 018, 019 는 이미 쓰고 있어 테스트 이름을 020, 021 로
  - DESIGN.md 17.4 리눅스 경로 장면 규칙, 로드맵 체크
  - 테스트: frames 11건(배치 검사 3건 추가: 사슬 순서와 폭, 나무 글자와 가지선, 오른쪽 칸 글자 폭). e2e 리눅스 레슨 두 언어, 장면 배율과 두 언어 글자 겹침 검사에 리눅스 페이지, 칸 안 검사에 사슬과 명령 글자
- **검증**: `npm run verify:full` 통과(Vitest 71건, 훅 31건, build, Docker 갱신, e2e 마지막 실행 passed, 실패 0). 마운트 2단계, USB, /proc/self 2단계, 없는 이름 3단계 화면과 desktop, mobile 스크린샷 직접 확인. 휴대폰에서는 장면이 1배 + 가로 스크롤(todo P2 그대로).
- **다음**: 홈 표 피드백(상태 칩 여백, 주제 칸 합치기, 주제와 레슨 사이 단원 칸) -> 윈도우 드라이브와 경로.

## 2026-12-15 - 피드백: OSI 바이트 표시, TCP/IP 4계층 묶음, 헤더 값 말풍선 (v0.1.8)

- **피드백**: (1) 6계층에서 "글자를 바이트로 바꾼다"는데 바이트가 Hello World 인가? (2) algomaster.io OSI 장면 캡처: OSI 와 TCP/IP 대응, 계층별 대표 프로토콜이 잘 보인다. 우리 것은 어디가 응용, 인터넷, 네트워크인지 분명하지 않다. 더 잘 만들고 디테일해야 차별점이 있다.
- **답과 원인**: 바이트는 `48 65 6C 6C 6F 20 57 6F 72 6C 64`(UTF-8. 영문자와 공백은 ASCII 와 같은 값, RFC 3629 원문 대조). 그림이 6계층 아래에서도 글자를 그대로 보여 오해를 불렀다. TCP/IP 4계층과 OSI 의 짝은 레슨 표에만 있고 그림에는 없었다.
- **수정**:
  - frames: 상태에 `view`(7계층 글자, 6계층부터 바이트)와 `detail`(이 계층이 보는 값) 추가. `utf8Hex`, `byteLines`, `LAYER_EXAMPLES`, `TCPIP_LAYERS`(RFC 1122 짝). 구성 한 줄을 바이트 기준으로(= TCP 헤더 + 데이터 11바이트). 6계층, 1계층 설명에 바이트 값
  - layout: 그림 688 x 476(넓은 화면 1.2배 기준 안). TCP/IP 묶음 틀 안에 OSI 칸(이름 + 대표 예 두 줄), `placePdu`(PDU 를 자기 칸에 걸치게 두되 말풍선과 아래 두 줄이 더미 위쪽과 매체 선 사이에 들어가게 밀어 넣음), 말풍선 폭과 위치 계산
  - 장면: 묶음 틀(틀 색 = 그 계층 헤더 색, 이름 글자는 대비 때문에 무채색), 헤더 값 말풍선과 지시선(TCP 포트, IP 주소와 프로토콜 번호, 문서용 MAC 00:00:5E:00:53:02 와 EtherType), 6계층 글자 -> UTF-8 바이트 표(공백은 받침 모양 선), 데이터 칸 바이트 두 줄. 이미지 이름에도 바이트와 말풍선 문구
  - 레슨: 애니메이션 설명을 새 그림에 맞추고 "상자 안에 든 것은 글자가 아니라 바이트" 절(자바 `getBytes(StandardCharsets.UTF_8)` 비유), 출처에 RFC 3629, RFC 9542 2.1.4절, 퀴즈 6번(프레임 안 데이터는 UTF-8 11바이트)
  - 테스트: 바이트 값, 1계층 비트가 48 65 6C 의 비트인지, 말풍선 값, TCP/IP 짝, 모든 단계 두 언어에서 PDU, 말풍선, 구성 한 줄이 더미 사이와 매체 선 위에 들어가는지. e2e 는 말풍선과 바이트 표 글자가 자기 칸 안인지, 6계층 바이트 표와 묶음 이름, 퀴즈 6문항
  - algomaster 캡처는 남의 저작물이라 `.gitignore` 로 공개 저장소에서 빼고 보관 README 에 설명만 남김
- **검증**: `npm run verify:full` 통과(Vitest 68건, 훅 31건, build, Docker 갱신, e2e 42건 중 40 통과, 2 건너뜀. 넓은 화면 1.2배 검사와 두 언어 장면 배치 검사 포함). 단계 1(바이트 표), 3, 5, OSI 모델 5, 영어 6, 7 화면과 desktop, mobile 스크린샷 직접 확인.
- **다음**: 리눅스 디렉터리 구조와 마운트 레슨.

## 2026-12-15 - 피드백: OSI 장면을 상자 안의 상자로 (v0.1.7)

- **피드백**: ETH 의 흰 테두리 오른쪽이 잘림. 프레임일 때도 Hello World 가 맞는지, 캡슐화 표시가 전혀 없다. 영상에 성의를 더 넣어 달라.
- **원인**: 조각을 한 줄로 이어 붙이고 강조 테두리를 조각마다 그려, 뒤에 그린 이웃 조각이 테두리 절반을 덮었다. 감싸는 관계가 그림에 없어 "프레임 안에 데이터가 들어 있다"가 보이지 않았다.
- **수정**:
  - `layout.ts` 의 `nestLayout`: 조각 목록을 상자 안의 상자 배치로(Composite 크기 계산). 헤더가 있는 계층마다 감싸는 상자, 헤더는 왼쪽, 트레일러는 오른쪽
  - 장면: 상자의 위치와 크기를 Motion 으로 옮겨 새 상자가 바깥에 생기는 모습이 보이게. 강조 테두리는 맨 위 층. PDU 아래 구성 한 줄(frames 의 `formula`), 반대편 같은 계층 점선 칸과 연결선, 매체 단계 신호 흐름(움직임 줄이기면 정지), 범례 세 줄, 더미 제목을 바깥쪽 끝에 맞춤
  - 영어 화면 점검에서 영어 구성 문구가 더미와 겹치고 더미 제목이 그림 밖으로 나가는 것을 발견해 고치고, 장면 배치 e2e 를 두 언어로 넓혔다
  - 레슨 글의 애니메이션 설명을 새 그림에 맞춤
  - 테스트: 감싸는 상자 포함 관계, 같은 상자 안 칸 겹침 없음, 구성 한 줄 값(두 언어)
- **검증**: `npm run verify` 통과(Vitest 63건, 훅 31건, build). Docker 갱신 후 e2e 42건 중 40 통과, 2 건너뜀. 단계 0, 3, 4, 5, 7, 8, 10, 11, 12(영어)와 OSI 모델 2계층 화면 직접 확인.
- **다음**: 리눅스 디렉터리 구조와 마운트 레슨(애니메이션은 미커밋 상태로 준비됨).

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
