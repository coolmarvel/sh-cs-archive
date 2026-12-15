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

## 2026-12-16 - 묶음 페이지 요약 한 줄 (v0.37.1, PATCH: 공개한 화면 다듬기)

- **요청/피드백**: todo P2 "묶음 요약 문구". 두 레슨 포크(세마포어, IP 조각화)가 스크래치에서 도는 동안 저장소에서 한 일.
- **변경**: `GroupEntry.summary`(필수, 두 언어)와 `group(id, title, summary, children)`. 묶음 21개에 지금 레슨과 주제를 함께 담은 한 줄을 씀(예: 리눅스 "리눅스의 파일 시스템, 입출력, 프로세스, 서비스와 예약 작업"). `SectionPage` 는 맨 안쪽 묶음의 요약, 주제 페이지는 주제 요약을 같은 `page__lead` 자리에.
- **테스트**: catalog 시험 "묶음 id ... 두 언어 요약이 있다"(비지 않고 제목과 다름), e2e CASE-024 에 리눅스 묶음 페이지의 요약 글자. CASE-025 줄바꿈 검사가 모든 쪽, 세 폭에서 통과.
- **확인**: mobile-section 스크린샷(제목, 요약 두 줄, 레슨 6개).
- **검증**: `npm run verify:full` 통과: Vitest 58 파일 587 시험, Playwright 326 통과 4 건너뜀(7.5분).

## 2026-12-16 - 화면 기능 "애니메이션 단계 주소" (v0.37.0, MINOR: 새 화면 기능 완성)

- **요청/피드백**: 로드맵 "다음 차례" 4번(화면 > 애니메이션 단계 주소 공유), todo P4 의 같은 항목. v0.36.0 블록의 설계대로.
- **주소 꼴** (ADR-0010): `?s=<radiogroup 마다 고른 칸, - 로 이음>&step=<진행 막대 값>#anim-<쪽 안 재생기 차례, 1부터>`. 해석과 조립은 순수 함수 `src/lib/player/step-link.ts`(시험 6: 읽기, 이상한 값은 그 값만 버림, 조립과 되읽기).
- **적용** `src/components/player/step-link-dom.ts`: 재생기가 마운트될 때 seek 를 등록하고 figure 에 `anim-<k>` id 를 단 뒤 `applyStepLink`. 옵션 줄의 radio 단추를 묶음 차례로 눌러 시나리오를 맞추고(누를 때마다 figure 를 다시 찾아 key 로 다시 마운트되는 장면을 견딤), seek, scrollIntoView, 초점. 레슨 글(article)마다 적용한 주소를 WeakMap 에 기억해 시나리오를 바꿔도 다시 적용하지 않음. 장면 부품은 하나도 고치지 않았다.
- **복사 단추**: 조작 줄 끝 `.sh-tool`(16px 고리 아이콘 `IconLink`). `history.replaceState(null, "", 경로 + 꼴)` 뒤 `markApplied`, 클립보드 쓰기. 결과는 그 단계에 머무는 동안만 상태 칸에: "주소 복사함" 또는 클립보드를 못 쓰면 "주소 표시줄에 넣음"(헤드리스 브라우저는 권한이 없어 이쪽). 상태 칸에 `aria-live="polite"`.
- **문서**: ADR-0010(대안: 장면마다 시작 시나리오 속성, 모두 hash 에, useSearchParams), DESIGN 17.4 조작 줄과 17절 터치 줄, 사용법 레슨 조작 표(두 언어), CLAUDE.md ADR 목록과 코드 지도, 로드맵([x], 다음 차례 끝에 레슨 글 안 단계 주소 링크), changelog, current-state.
- **e2e**: "단계 주소: 시나리오와 단계를 주소로 열고, 복사 단추가 지금 단계 주소를 만든다 (ADR-0010)": cron 둘째 시나리오 3단계(초점, 화면 안, 시나리오를 바꿔도 다시 적용 안 함), 격리 수준 묶음 둘, 리눅스 디렉터리의 둘째 재생기만, 교착 상태 복사 단추와 다시 불러오기.
- **확인**: 1440 과 Pixel 7 에서 조작 줄(속도 선택 오른쪽 고리 단추, 터치에서 44px)과 상태 칸 글자.
- **검증**: `npm run verify:full` 통과: Vitest 58 파일 587 시험, Playwright 326 통과 4 건너뜀(7.6분). /omd:feel 의 Targets, States 축으로 단추를 직접 점검: 터치 44px(ADR-0009 토큰), 초점 테두리, 움직임 없음, 결과 글자는 상태 칸.

## 2026-12-16 - 운영체제 레슨 "교착 상태와 잠금 순서" (v0.36.0, MINOR: 새 레슨 공개)

- **요청/피드백**: 로드맵 "다음 차례" 1번. 포크가 Temurin OpenJDK 21.0.13.1 컨테이너(`--network none`)에서 실험하고 본문, 퀴즈, 프레임 엔진(반대 순서 6, 같은 순서 11, tryLock 17 단계)을 스크래치에 썼다. 실험: `synchronized` 판은 BLOCKED 와 waiting to lock, `ReentrantLock` 판은 WAITING (parking) 과 waiting for ownable synchronizer, 쥔 잠금은 `-l` 에서만, `findMonitorDeadlockedThreads` 는 `ReentrantLock` 판에서 null, 인터럽트는 `lockInterruptibly()` 만 풀어 줌, 출금 계좌 먼저 잠그기는 세 번 모두 멈추고 계좌 번호 순서는 100만 번씩 끝남, tryLock 물러서기는 고정 10ms 보다 무작위가 시한 넘김이 적음, OSTEP 의 Vector.addAll 예는 JDK 21 에서 재현되지 않음(`c.toArray()` 를 잠금 밖에서 부름).
- **주장 재대조**: web-fetch 셋. 오라클 문서와 소스 33건 가운데 31건 그대로, 2건은 주장 목록의 인용이 틀려 고침(Lock 문서 괄호, jcmd 를 권하는 문장의 판). OSTEP PDF 는 web-fetch 가 본문을 못 읽어 받은 PDF 를 `pdftotext` 로 뽑아 21건 대조: 모두 같음(18번은 작은 대문자 제목). 레슨 문장은 고칠 것 없음.
- **장면** `src/animations/deadlock/`: `layout.ts`(시나리오마다 높이: 넓은 640 x 256 또는 346, 좁은 400 x 460 또는 550), `deadlock-demo.tsx`(두 스레드 칸, 잠금 상자, 기다림 그래프와 칩 열), `globals.css` 의 `stage-dl-*`. tryLock 의 긴 줄이 칸 폭을 넘어 들여쓰기를 두 칸으로 줄이고 넓은 배치 칸을 244 로 넓힘. 다음 줄 막대를 글자 뒤에 그려 칸 안 검사(e2e)가 실행한 줄 바탕만 보게 함.
- **테스트**: 배치 시험 27(두 배치마다 칸 겹침, 코드 줄과 아래 줄, 칸 머리, 잠금 상자, 그래프 칩과 화살표 이름표, 크기) + 엔진과 퀴즈 시험(포크). e2e 한국어(세 시나리오의 요약 글자, 칩 글자, 고리 노드, 점선 화살표, 퀴즈 1번)와 영어, 장면 겹침 목록, 두 배치 목록, 칸 안 검사에 `stage-dl-code`. catalog 시험의 운영체제 레슨 수 13.
- **문서**: domain-contract OS-013(checked, 재대조 결과, 괄호 뒤 조사 둘 고쳐 씀), CASE-114 ~ 116, DESIGN 17.4 교착 상태 장면, 로드맵(교착 상태 [x], 다음 차례 끝에 포트와 소켓), todo P3, changelog, current-state.
- **단계 주소 공유 설계(다음 차례 4번, 코드 아직 없음)**: 주소 `?s=<radiogroup 마다 고른 칸 번호를 - 로 이음>&step=<단계>#anim-<쪽 안 재생기 번호, 1부터>`. 장면 35개가 모두 시나리오를 `useState(0)` 과 `role="radio"` 단추로 다루므로 장면은 고치지 않고 `StepPlayer` 가 처리: 마운트 때 자기 그림 번호를 세어 `id` 를 달고, 주소가 자기를 가리키면 옵션 줄의 radio 를 차례로 눌러 맞춘 뒤(장면이 `key` 로 다시 마운트되므로 모듈 수준 표로 이어 감) 단계로 옮기고 스크롤. 조작 줄 끝에 "이 단계 주소 복사" 단추(`history.replaceState` 후 클립보드, Next 는 replaceState 를 라우터와 맞춤).
- **확인**: 1440 반대 순서 4, 5 단계, tryLock 4, 5 단계, 412 반대 순서 5 단계, tryLock 4 단계(시나리오 단추 셋이 한 줄에 들어감).
- **검증**: `npm run verify:full` 통과: Vitest 57 파일 581 시험, Playwright 324 통과 4 건너뜀(7.7분). e2e 스크린샷 desktop, mobile deadlock-player 확인. 장면 부품은 기존 장면과 같은 칩, 칸 규칙이라 /omd:slop-audit, /omd:feel 은 다시 돌리지 않았다.

## 2026-12-16 - 운영체제 레슨 "cron 과 systemd timer" (v0.35.0, MINOR: 새 레슨 공개)

- **요청/피드백**: 로드맵 "다음 차례" 1번. 포크가 Ubuntu 26.04.1 컨테이너(systemd 259.9, cron 3.0pl1-200ubuntu1, faketime, OpenJDK 21, 스프링 7.1.0)에서 실험하고 본문, 퀴즈, 프레임 엔진(다음 실행 8, 날짜 두 칸 7, 꺼진 동안 8 단계)을 스크래치에 썼다.
- **주장 재대조**: web-fetch 넷으로 82개 모두 원문과 같음. 1번은 원문 뒤 "(see "Note" below)" 를 뺀 인용, 81번은 이어진 두 문단. 데비안 crontab(5) 칸 표의 일 0-31, 월 0-12 는 같은 쪽 예시 주석(1 - 31, 1 - 12)과 실험(일 0 거절)에 맞춰 레슨에서 1 ~ 31, 1 ~ 12 로 쓴다. 설명서와 관찰이 다른 곳(이름의 범위와 목록, SHELL 값)은 둘 다 적었다.
- **다듬기**: 한국어 단계 설명 다섯 개를 줄임(가장 긴 것 242자에서 179자로, 장면에 이미 보이는 식은 설명에서 뺌), 본문의 "잠자기(suspend) 는" 을 괄호 뒤 조사 없이 고쳐 씀, 파이프 레슨 링크 글자를 catalog 제목 "리눅스 파일 서술자와 파이프" 로 맞춤, 장면 단락을 새 장면에 맞게 다시 씀.
- **장면** `src/animations/cron/`: `layout.ts`(WIDE 640 x 250, NARROW 400 x 344, 높이는 세 그림 가운데 가장 긴 것), `cron-demo.tsx`(머리 줄 식 칩과 보조 글자 또는 전원 칩, 시나리오마다 다른 그림), `globals.css` 의 `stage-cron-*`. 처음 찍은 화면에서 셋을 고쳤다: 고정폭 칩의 O 가 0 처럼 보여 "맞음, 아님"(영어 ok, no) 낱말로, "*/15" 에도 "모두" 가 붙어 원문이 `*` 하나일 때만, 시간 축의 세로 선과 꺼진 구간이 줄 이름과 설정 글자를 가로질러 트랙 위아래 10 안에만 긋기.
- **테스트**: 배치 시험 19(두 배치마다 그림 높이, 머리 줄, 다음 실행 띠와 결과 줄, 달력과 범례, 시간 축 글자, 세로 표시와 글자 사이, 크기) + 엔진 시험(포크). e2e 한국어(세 시나리오의 요약 글자, 확인 칩, 찾은 실행, 도는 날 칸 수, stamp, 퀴즈 1번), 영어, 장면 겹침 목록 둘, 두 배치 목록, 칸 안 검사에 `stage-cron-expr-text`, `stage-cron-day`, `stage-cron-weekday`. catalog 시험의 리눅스 시스템 묶음 레슨 목록과 운영체제 레슨 수 12, 홈 표 시험의 리눅스 단원 줄(시스템 단원 두 줄).
- **문서**: domain-contract OS-012(checked, 재대조 결과), CASE-111 ~ 113(괄호 뒤 조사 고쳐 씀), DESIGN 17.4 cron 장면, 로드맵(cron [x], 화면 항목 중 이미 끝난 쪽 목차, 터치 크기, 검색 키보드 이동을 [x] 로, 다음 차례에 단계 주소 공유와 페이징 더함), todo P3(레슨 길이), changelog, current-state(NET-011 도 checked 목록에 더함).
- **고친 것(줄바꿈)**: 첫 `verify:full` 에서 줄바꿈 e2e(CASE-025)가 820px 의 "시:분:초" 갈라짐을 잡았다. 쌍점이 글자 사이에 끼면 Chromium 이 그 뒤에서 줄을 바꾼다. 글을 고치지 않고 `keepText` 가 조각 가운데 쌍점도 묶게 했다(`INNER_COLON`, 단위 시험 두 줄, ADR-0005 추가 결정, DESIGN 17.9). 홈 표 단위 시험도 시스템 단원 두 줄로 맞춤.
- **확인**: 1440 다음 실행 1, 7 단계, 날짜 두 칸 3, 6 단계, 꺼진 동안 5, 7 단계, 412 다음 실행 1, 7 단계, 날짜 두 칸 3 단계, 꺼진 동안 5, 7 단계 스크린샷.
- **검증**: `npm run verify:full` 통과: Vitest 55 파일 535 건, Playwright desktop, mobile 316 통과, 4 건 건너뜀(7.2m). 앞 두 판은 홈 표 단위 시험 1건과 줄바꿈 e2e 1건(820px 시:분:초)으로 실패해 고친 뒤 다시 돌림. 장면 스크린샷 1440, 412 의 세 시나리오와 e2e 의 mobile cron-player 를 직접 확인

## 2026-12-16 - 네트워크 레슨 "HTTPS 와 TLS 핸드셰이크" (v0.34.0, MINOR: 새 레슨 공개)

- **요청/피드백**: 로드맵 "다음 차례" 의 HTTPS 와 TLS. 포크가 도커 실험(nginx 1.29.8 과 OpenSSL 3.5.6 서버, OpenSSL 3.0.13 `s_client`, curl 8.17.0, OpenJDK 21.0.13.1, tcpdump)으로 본문, 퀴즈 6문항, 엔진(`frames.ts`: 시나리오 셋, 11, 8, 10단계, 레코드 길이를 메시지 길이에서 계산), 엔진 시험, 계약 행, 주장 목록 48개를 썼고 리드가 장면과 통합을 맡았다.
- **주장 재대조**: web-fetch 셋(RFC, OpenSSL 과 curl 문서, 자바 문서)과 후속 질의로 48개 모두 원문과 같음. 고친 것은 하나: RFC 8446 부록 D.4 의 클라이언트 change_cipher_spec 문장에는 "If not offering early data" 조건이 붙어 두 언어 본문에 서버와 클라이언트가 이 레코드를 넣는 자리를 조건과 함께 적었다.
- **본문과 단계 설명 다듬기**: 한국어 단계 설명에서 닫는 괄호 바로 뒤에 붙은 조사를 모두 고쳐 쓰고(예: "ClientHello(324바이트) 를"), 바뀌는 값 뒤의 받침 따라 바뀌는 조사를 피함(평균 117자에서 113자). 엔진 시험에 괄호 뒤 조사 검사를 더함. 본문 다섯 곳의 같은 문제를 고치고 장면 설명 문단을 실제 장면에 맞춤. 영어 신뢰 저장소 표시 이름을 "the OS default roots" 로 줄임(좁은 배치 제목 줄에 들어가게).
- **장면** `src/animations/https/`: `layout.ts`(WIDE 640 x 480: 왼쪽 열 클라이언트 카드와 검사 칸, 가운데 사다리, 오른쪽 열 서버 카드와 사슬 칸, 아래 띠. NARROW 400 x 752: 사다리 전체 폭, 카드 둘 나란히, 검사 칸과 사슬 칸은 전체 폭 가로 배치로 바꿔 800 에서 줄임. 장면 글자 표, 칩 폭, 사다리 이름표, 왕복 경계 자리, 범례 자리, 칩 흘려 넣기), `https-demo.tsx`(사다리, 끝점 카드, 검사 칸, 사슬 칸, 엿보는 쪽 띠, 두 배치). 색 글자는 쓰지 않고 칩으로(DESIGN 17.4). CSS `stage-https-*`.
- **고친 것(e2e)**: 왕복 경계 이름 "왕복 1" 이 경계 뒤 ChangeCipherSpec 이름과 겹침: 경계 간격 12 를 16 으로, 이름을 사다리 오른쪽 4분의 1 자리로.
- **테스트**: 엔진 시험(포크, 괄호 뒤 조사 검사 더함) + 배치 시험 24(두 배치마다 칸 겹침, 사다리 줄 이름과 끝 글자, 왕복 경계, 범례, 카드, 검사 칸, 사슬 칸, 띠 칩 줄 수, 크기). e2e: 한국어 시나리오 셋(CASE-108 ~ 110) + 퀴즈, 영어 믿을 수 없는 인증서 6단계, 장면 목록과 두 배치 목록, 칩 글자 상자 검사 클래스.
- **문서**: domain-contract NET-011(checked, 재대조 결과), CASE-108 ~ 110, DESIGN 17.4 HTTPS 장면, 로드맵(HTTPS [x]), changelog, current-state.
- **확인**: 1440 TLS 1.3 10단계(왕복 1, 엿보는 쪽 칩 7개), 1440 믿을 수 없는 인증서 6단계(읽지 않음 두 줄, 경고 칩, 사슬 실패와 끊긴 곳), 412 TLS 1.2 9단계(왕복 둘, 세션 키 범례, 인증서 이름 칩).
- **검증**: `npm run verify:full` 통과: Vitest 53 파일 493 건, Playwright desktop, mobile 308 통과, 4 건 건너뜀(7.3m). 장면 스크린샷 1440 의 TLS 1.3 10 단계, 믿을 수 없는 인증서 6 단계, 412 의 TLS 1.2 9 단계와 e2e 의 mobile https-player 를 직접 확인

## 2026-12-16 - 단계 설명과 퀴즈 해설의 줄바꿈 검사, 재생기 키 안내 (v0.33.2, PATCH: 공개한 화면 다듬기와 결함 고침)

- **요청/피드백**: todo P3 둘. "줄바꿈 e2e(CASE-025)는 재생기의 첫 단계 설명과 답하기 전 퀴즈만 본다", "재생기 키보드 조작을 화면에 안내 (지금은 버튼 툴팁만)". 사용자 피드백(SMTP 가 SMT / P 로 갈림) 뒤 세운 줄바꿈 검사를 단계마다 바뀌는 글까지 넓힘.
- **검사 넓힘** `e2e/smoke.spec.ts`: `findBrokenWords` 에 `{ root }` 와 `{ player }` 선택지. `player` 는 페이지 안에서 진행 막대 값을 바꾸고 `aria-valuetext` 가 바뀔 때까지 기다리며 모든 단계 설명을 본다(단계마다 Playwright 왕복이면 10분이 넘어 첫 판을 멈추고 고침). 새 시험이 모든 레슨, 모든 시나리오(옵션 단추는 다시 센다: MVCC 장면은 단추 묶음이 둘), 1440, 820, 휴대폰에서 단계 설명과, 문항마다 답한 뒤의 퀴즈 칸을 본다. 두 프로젝트 4.0분.
- **찾은 결함과 고침**: 영어 다익스트라 퀴즈에서 틀렸을 때의 "Wrong. The answer is ..." 문구가 정답 보기 글을 `keepText` 없이 담아 `A->C->B` 가 1440 에서 두 줄로 갈림. `quiz.tsx` 가 그 문구도 `keepText` 로 그린다. 단계 설명에서는 갈린 낱말이 없었다.
- **키 안내** `step-player.tsx`: 상태 줄의 상태 칸과 단계 칸 사이에 `.anim__keys`(`aria-hidden`, 단추 이름에 키가 이미 있다), `globals.css` 에서 `.anim:focus-within` 일 때만 보이고 `(pointer: coarse)` 에서는 숨김. 문구는 `messages.ts` 두 언어. 사용법 레슨 조작 표의 재생 줄에 스페이스바, 표 아래에 초점 설명. DESIGN 17.4 키보드 줄.
- **테스트**: e2e 둘(모든 단계 줄바꿈, 키 안내: 넓은 화면은 무대를 누르면 보이고 한 줄에 다 들어가며 제목을 누르면 사라짐, 휴대폰은 보이지 않음). domain-contract CASE-025 에 넓힌 범위.
- **확인**: 1440 OSI 재생기 상태 줄 스크린샷(정지 | 스페이스바 재생, 좌우 화살표 한 단계, Home 처음 | 단계 0 / 14).
- **검증**: `npm run verify:full` 통과(Vitest 443, e2e 300 passed, 4 skipped, 7.0분). 첫 판에서 예전 줄바꿈 시험(모든 페이지 x 세 폭)이 새 모든 단계 시험과 함께 돌며 2분 제한을 넘어 제한을 5분으로 늘렸다(혼자 47초).

## 2026-12-16 - 검색 결과 키보드 이동 (v0.33.1, PATCH: 공개한 화면 기능 다듬기)

- **요청/피드백**: todo P3 "검색 결과 키보드 이동(위아래 화살표). 지금은 Tab 으로만 이동". 다음 레슨 둘(HTTPS 와 TLS, cron 과 systemd timer)은 포크가 초안을 쓰는 동안 리드가 처리.
- **수정** `src/components/shell/site-nav.tsx`: 검색칸에서 아래 화살표는 첫 결과 링크로, Enter 는 첫 결과 열기. 결과 목록의 키 처리 하나가 위아래 화살표, Home, End 로 이웃 링크에 초점을 옮기고(준비 중 결과는 링크가 아니라 건너뜀), 첫 결과의 위 화살표와 결과의 Esc 는 검색칸으로. 검색칸 툴팁 문구(`messages.ts` 두 언어)와 사용법 레슨의 조작 표에 위아래 화살표, Enter, Esc 줄.
- **테스트**: e2e "검색 결과는 위아래 화살표로 옮겨 다니고 검색칸의 Enter 는 첫 결과를 연다"(넓은 화면, "리눅스" 결과에서 아래, 아래, End, Home, 위로 검색칸, Esc 로 검색칸 그대로 검색어 유지, Enter 로 `/learn/os/linux/`).
- **문서**: todo P3 항목 지움, changelog.
- **확인**: 412 사용법 조작 표 스크린샷("아래, 위 화살표" 가 두 줄로 갈려 "위아래 화살표" 로 고침).
- **검증**: `npm run verify:full` 통과(Vitest 443, e2e 296 통과 4 건너뜀: 새 키보드 시험은 휴대폰에서 건너뜀).

## 2026-12-16 - 데이터베이스 레슨 "잠금과 교착 상태" (v0.33.0, MINOR: 새 레슨 공개)

- **요청/피드백**: 로드맵 "다음 차례" 의 잠금과 교착 상태. 포크가 PostgreSQL 17.12, MySQL 8.4.13 도커와 자바(JDBC, 스프링 7.1.0, Hibernate 6.6.59 와 7.4.18) 실험으로 본문, 퀴즈 6문항, 엔진(`frames.ts`, 시나리오 셋, 10단계씩), 엔진 시험, 계약 행, 주장 목록을 썼고 리드가 장면과 통합을 맡음.
- **주장 재대조**: web-fetch 로 문서 주장 52개(PostgreSQL 문서와 소스, JLS, ThreadMXBean, 스프링, Jakarta, Hibernate)가 원문과 같음을 확인. MySQL 8건은 문서 다섯 쪽으로 대조해 일치(오류 `3572` 문구만 관찰). 본문 고침: "`tuple` 잠금은 줄의 맨 앞" 을 관찰에서 나온 풀이로 낮춤, "MySQL 문서와 대조하지 못했다" 를 지우고 MySQL 문서 출처를 더함, 장면 설명 문단을 실제 장면에 맞춤(시작 전 상태, 칸 아래 기다림 칩, 답의 `ERROR 40P01`, 시각이 실험 표와 같은 것은 교착 상태 시나리오뿐).
- **장면** `src/animations/locks/`: `layout.ts`(WIDE 640 x 390 세 칸, NARROW 400 x 502, 오류 줄 접기 `wrapLine`, `errorRows`: psql 처럼 DETAIL 둘째 줄은 맨 앞부터), `locks-demo.tsx`(시각 칩, 트랜잭션 칸, 행 카드, 대기 그래프 곡선과 화살촉, 검사 결과 칩, 오류 상자). 장면 바탕 위 `danger`, `success`, `warning` 글자는 대비가 1.8 ~ 2.2 : 1 이라 기다림, 고리, 검사 결과를 색 면 위 흰 글자 칩으로 바꿈.
- **테스트**: 엔진 시험(포크) + 배치 시험 7(줄 접기 둘, 두 배치마다 칸 겹침, 트랜잭션 칸 글자와 칩, 행 카드, 그래프, 오류 상자 줄 수). e2e: 한국어 시나리오 셋(CASE-105 ~ 107) + 퀴즈, 영어 교착 상태 7단계, 장면 목록과 두 배치 목록, 상자 안 글자 검사에 시각 칩.
- **문서**: domain-contract DB-006(checked, 재대조 결과와 관찰만인 두 가지 적음), CASE-105 ~ 107, DESIGN 17.4 잠금 장면, 로드맵(잠금 [x], 다음 차례 끝에 WAL 과 장애 복구), todo P3(관찰만인 두 가지, 좁은 오류 상자 빈자리).
- **확인**: 1440 교착 상태 7단계(오류 상자 세 줄), 412 교착 상태 6단계(고리), 영어 기다리기 6단계(고리 없음), e2e `locks-player` 두 뷰포트 스크린샷.
- **검증**: `npm run verify:full` 통과(Vitest 443, e2e 295 통과 3 건너뜀). mobile `locks-player` 스크린샷 확인.

## 2026-12-16 - 네트워크 레슨 "ICMP 와 ping, traceroute" (v0.32.0, MINOR: 새 레슨 공개)

- **요청/피드백**: 로드맵 "다음 차례" 의 ICMP. 포크가 도커 실험 망(A, R1, R2, B, 가운데 링크 MTU 1400)에서 관찰하며 본문, 퀴즈, 엔진, 엔진 시험, 계약 행, 주장 목록 62개를 썼고 리드가 장면과 통합을 맡았다.
- **주장 재대조**: web-fetch 넷(RFC 792 와 1122, RFC 1812 와 나머지 RFC, 매뉴얼과 마이크로소프트 문서, 커널 소스와 자바)으로 62개를 원문과 다시 맞춤. 55개 같음, 7개 고침: 브로드캐스트 폭풍(본문은 이미 "될 수 있다", 목록만 틀림), Echo 데이터를 전부 돌려주되 조각내기 없이 못 보낼 때만 잘라 냄(RFC 1122 3.2.2.6), 576바이트 담기에서 Parameter Problem 이 바꾼 칸을 가리키면 되돌림(RFC 1812 4.3.3.5), 우선순위 6 또는 7 은 네 유형에 SHOULD(4.3.2.5), 새 상대는 토큰 0 에 마지막 시각을 60초 앞당겨 첫 계산에서 가득 참(`inet_getpeer`), 자바는 원시 소켓을 만들지 못할 때만 TCP 포트 7(`isReachable0`), RFC 1191 의 10분 권장은 3절. 도커 문서로 확인하지 않은 "도커가 정한 `ping_group_range`" 는 "기본값과 달리" 로 낮춤.
- **장면** `src/animations/icmp/`: `layout.ts`(WIDE 640 x 374, NARROW 400 x 480, 칩 위치, 터미널 줄 접기 `wrapTerm`: 쉼표 뒤를 먼저, "=" 양옆은 붙임), `icmp-demo.tsx`(망 줄과 링크 MTU, 지나는 링크 가운데의 패킷 칩과 화살촉, 지금 패킷 상자 세 칸, 버림 꼬리표, A 의 터미널과 홉 꼬리말, 경로 MTU 기억). 라우터 주소 정렬은 IP 헤더 장면의 `.stage-node-addr`(가운데 정렬)가 파일 뒤쪽에 있어 처음에 지고 상자 밖으로 나갔다: 선택자를 `.stage-node-addr.stage-icmp-addr--start` 로 올림. 포크의 한국어 단계 설명은 "~다" 체였는데 최근 장면(systemd, 경쟁 상태)처럼 "~니다" 로 바꿈. 본문의 애니메이션 문단을 장면에 맞게 다시 씀.
- **테스트**: 엔진 시험(포크, 12) + 배치 시험 13(줄 접기 셋, 두 배치마다 망 줄, 세로 순서, 칩, 상자 칸 글자, 터미널 줄 수와 꼬리말). e2e: 한국어 시나리오 셋(CASE-102 ~ 104) + 퀴즈, 영어 경로 MTU 끝, SCENE_PAGES 두 언어, 두 배치 배율 목록, 상자 넘침 검사에 버림 꼬리표.
- **문서**: domain-contract NET-010(checked, 재대조 결과 적음), CASE-102 ~ 104, DESIGN 17.4 ICMP 장면, 로드맵(ICMP [x], 다음 차례에 IP 조각화와 MTU), todo P3(윈도우 명령, ICMPv6, `traceroute -T` 관찰 안 함).
- **확인**: 1440 traceroute 4, 10단계와 경로 MTU 3단계, 412 traceroute 2(버림 꼬리표, 담긴 TTL 1), 10, 15단계와 영어 경로 MTU 6단계 스크린샷.
- **검증**: `npm run verify:full` 통과(Vitest 404, e2e 287 통과 3 건너뜀). mobile `icmp-player` 스크린샷 확인.

## 2026-12-16 - 코드 패널의 접힌 줄 내어쓰기 (v0.31.2, PATCH: 재생기 다듬기)

- **요청/피드백**: todo P3. 넓은 화면의 왼쪽 코드 칸(약 41자)에서 BFS 1, 2번 줄처럼 긴 줄이 접히면 다음 줄이 들여쓰기 없이 맨 앞에서 시작하고, 줄 번호는 두 줄 가운데에 떠 있었다.
- **수정**: `code-panel.tsx` 가 줄마다 앞 공백 수를 `--indent` 로 넘기고, `globals.css` 의 `.code-lines__text` 가 `padding-inline-start: indent + 4ch`, `text-indent: -(indent + 4ch)` 로 내어쓴다(첫 줄은 제 공백으로 들여쓰고 접힌 줄은 들여쓰기 + 4칸, 자바의 이어 쓰기 들여쓰기처럼). 행은 `align-items: first baseline`, 번호와 글자의 줄 높이를 행 높이(22px)로 두어 번호가 첫 줄 옆에 온다. 한 줄짜리 행 높이는 그대로 22px.
- **문서**: DESIGN 17 코드 패널 줄, todo P3 항목 지움.
- **확인**: 1440 BFS 코드 패널 스크린샷(1번 줄 `s) {` 가 4칸, 2번 줄 `ArrayDeque<>();` 가 6칸에서 시작, 번호는 첫 줄 옆).
- **검증**: `npm run verify:full` 통과(Vitest 379, e2e 279 통과 3 건너뜀).

## 2026-12-16 - OSI 장면의 좁은 배치 (v0.31.1, PATCH: 공개한 장면 다듬기)

- **요청/피드백**: todo P2(ADR-0008)의 마지막 남은 코드 패널 없는 장면. 688 단위라 휴대폰에서 1배 + 가로 스크롤이었고, 두 더미 사이 PDU 가 392 까지 넓어져 좁은 배치가 가장 까다로웠다.
- **수정** `src/animations/osi-layers/`: `layout.ts` 에 `OsiLayout` 과 WIDE(기존 값 그대로), NARROW(400 x 626). 좁은 배치는 두 더미(칸 폭 176)를 위에 나란히, 매체 선을 그 아래, PDU 를 그 아래 전체 폭 띠에 고정 높이로 둔다(지금 계층은 더미의 칸 색으로). `placePdu`, `calloutLeft` 는 배치를 받고 기본값은 WIDE 라 기존 시험과 호출이 그대로. 장면 부품은 `Stack`, `Callout`, `ByteStrip`, `Legend`, `OsiStage` 가 배치를 받아 두 번 그린다. 영어 말풍선 하나("DH, DT: read what the sender's layer 2 added, then remove", 388)가 띠 폭 384 를 넘어 "read and remove what the sender's layer 2 added" 로(375). 계층 칸 글자 기준선을 이름 14 -> 13, 예 28 -> 29 로: 휴대폰 e2e 의 겹침 검사가 두 글자 상자를 2.5px 겹침으로 잡음(넓은 배치도 1.6px 로 경계에 붙어 있었음).
- **테스트**: 배치 시험에 좁은 배치 하나(두 더미와 묶음 틀이 그림 안에서 겹치지 않음, 칸 글자 폭, 매체 선과 띠와 범례 순서, 모든 단계의 PDU, 말풍선, 구성 줄, 바이트 표 폭). e2e: OSI 레슨의 묶음 틀 이름, 말풍선, 바이트 표 찾기에 `:visible`, 두 배치 배율 목록에 OSI, 한 배치 장면 검사는 남은 장면이 없어 "688 넓은 배치는 넓은 화면 1.2배 이상" 검사로 바꿈. 스페이스바 시험은 진행 막대에 초점을 줄 때 브라우저가 막대까지 내려 주는 것(휴대폰의 긴 좁은 배치)을 Space 의 스크롤로 잡아, 초점을 준 뒤 위치를 기준으로 재게 고침.
- **문서**: DESIGN 17.4 OSI 좁은 배치와 일반 규칙(코드 패널 없는 장면은 모두 두 배치), ADR-0008 결정 5 에 완료 표시, todo P2 의 "좁은 배치로 옮기기" 지움.
- **확인**: 412 한국어 TCP/IP 3단계(4계층 세그먼트), 1단계(6계층 바이트 표), 7단계(매체), 영어 OSI 그대로 9단계(가장 넓은 프레임 384), 1440 3단계(넓은 배치 그대로) 스크린샷.
- **검증**: `npm run verify:full` 통과(Vitest 379, e2e 279 통과 3 건너뜀). mobile `osi-player` 스크린샷 확인.

## 2026-12-15 - 운영체제 레슨 "경쟁 상태와 뮤텍스" (v0.31.0, MINOR: 새 레슨 공개)

- **초안**: 포크가 저장소 밖에서 쓴 MDX 두 언어, 퀴즈 6문항, 프레임 생성(`RaceMachine`: 스레드 둘, count 하나, 잠금, 순서표대로 한 명령씩)과 시험 16개, 규칙 줄과 사례 줄, 장면 명세를 받음. 포크는 JLS 17장, 14.19, 8.3.1.4, JVMS 6장, 자바 21 API 문서, 자바 튜토리얼, POSIX pthread_mutex_lock, futex(7), futex(2) 원문을 받아 읽고, 일회용 컨테이너(eclipse-temurin:21-jdk, OpenJDK 21.0.13.1, 네트워크 없음)에서 `javap -c`, 두 스레드 백만 번 증가(그냥 int, volatile, synchronized, ReentrantLock, AtomicInteger, 서로 다른 객체의 synchronized, `-Xint`, CPU 하나, CAS 실패 횟수)를 돌림.
- **web-fetch 재대조**: 주장 57개를 두 묶음(JLS, JVMS, 튜토리얼 25개 / API, POSIX, man7 32개)으로 나눠 다시 받아 대조. 모두 원문과 같음. 48번(뮤텍스 종류 표)은 RECURSIVE 다시 잠그기 칸이 "recursive (see below)" 인 것만 다름(뜻 같음). 42번의 `merge` 쪽은 web-fetch 가 잘려 읽지 못해 포크가 받아 둔 ConcurrentHashMap 문서 원문에서 "The entire method invocation is performed atomically." 를 직접 확인. 리드가 고친 것: JIT 문단의 "레지스터에 두는" 은 문서에 없는 말이라 "필드를 덜 자주 읽고 쓰는 최적화도 가능" 으로 줄이고 이 실험에서 어떤 최적화였는지 확인하지 않았다고 적음.
- **장면** `src/animations/race/`: 명세의 "스레드 칸마다 코드 줄 목록" 은 가장 긴 CAS 줄(41자)이 칸 폭을 넘어, 코드를 한 벌만 두고 스레드마다 다음 줄 칩(T1 왼쪽, T2 오른쪽, 자바로 치면 스레드마다 가진 프로그램 카운터)을 붙이는 모양으로 바꿈. `layout.ts` WIDE 640(T1 | count | T2 한 줄, 가로 화살표) / NARROW 400(코드 12px, T1 / count / T2 위아래, 세로 화살표), 높이는 시나리오마다. `race-demo.tsx`: 방금 실행한 줄 테두리, 칩은 줄을 옮길 때 스프링, 상태 색(준비 stage-viewer, 실행 accent, 멈춤 warning, 끝 success), 읽기와 쓰기 화살표(실패한 CAS 는 danger 점선), 잠금 상자(주인, 기다리는 줄), CAS 결과 상자. `frames.ts` 에 줄의 명령을 돌려주는 `opAt` 를 더함. CSS `stage-race-*`.
- **테스트**: 포크 시험 16개 + 배치 시험 18개(두 배치: 코드와 칩이 폭 안, 칸 안 글자, 칸 순서와 겹침, 끝난 증가 글자, 화살표 이름표가 칸 사이, 칩 줄, 잠금과 CAS 상자 글자). e2e 한국어(끼어들기 2단계와 끝의 잃은 증가 1, 뮤텍스 3, 6단계와 끝, CAS 4단계 실패, 퀴즈 1번), 영어(CAS 끝), SCENE_PAGES, 두 배치 배율 목록, 상자 검사 목록에 세 클래스. catalog 시험의 운영체제 레슨 수 11.
- **문서**: domain-contract OS-011(checked), CASE-099 ~ 101. DESIGN 17.4 경쟁 상태 장면. 카탈로그 운영체제에 `sync`(동기화) 묶음을 프로세스 다음에. 로드맵 경쟁 상태 [x], ICMP [~](포크 초안 작성 중), 다음 차례에 교착 상태와 잠금 순서, 세마포어와 생산자 소비자. 레슨의 애니메이션 문단을 실제 장면(코드 한 벌과 칩, 화살표)에 맞춤.
- **확인**: 1440 뮤텍스 3단계, CAS 4단계, 412 한국어 뮤텍스 3단계, 영어 끼어들기 끝 스크린샷.
- **검증**: `npm run verify:full` 첫 실행에 통과(Vitest 378, e2e 279 통과 3 건너뜀). mobile `race-player` 스크린샷 확인. 그 뒤 포크 시험의 금지 글자 정규식을 \u 표기로만 바꾸고(같은 뜻) 경쟁 상태 시험 34개, prettier, eslint 다시 통과.

## 2026-12-15 - 리눅스 경로와 권한 장면의 좁은 배치 (v0.30.1, PATCH: 공개한 장면 다듬기)

- **요청/피드백**: todo P2(ADR-0008)의 남은 코드 패널 없는 장면 셋 가운데 리눅스 경로와 권한. 휴대폰에서 1배 + 가로 스크롤이라 장면 오른쪽(마운트 표, 상태 글자)을 밀어야 보였다.
- **수정** `src/animations/linux-paths/`: `layout.ts` 를 `PathsLayout` 의 WIDE(640 x 384)와 NARROW(400 x 672) 두 값으로. 좁은 배치는 나무를 전체 폭으로, 마운트 표는 나무 아래(제목 y 404), 지금 상태 셋은 이름표와 값을 한 줄에(값 x 124) 설명은 아래 줄. `mountLink(l, ...)` 는 골(gutterX)을 따라 내려가고 넓은 배치만 표 쪽으로 한 번 더 꺾는다. 장면 부품은 두 배치를 함께 그린다.
- **수정** `src/animations/linux-permissions/`: 접근 검사 `AccessLayout` WIDE(640 x 254)와 NARROW(400 x 416): 프로세스와 연 경로 두 줄, 경로 칸마다 두 줄 카드(1줄 경로와 소유자:그룹, 2줄 모드 칸과 상태), 판단 세 칸은 세로로. 숫자 모드 `ModeLayout` WIDE(520)와 NARROW(400): 줄 이름표를 비트 칸 위 줄로, 줄 높이 48. 높이 공식은 두 배치 모두 `rowY + rows * rowH + 4`.
- **테스트**: 경로 장면 배치 시험을 두 배치로(나무 글자와 강조 막대가 골 왼쪽, 마운트 표 열이 서로와 그림 끝 안, 지금 상태 설명 줄이 그림 안, 좁은 배치는 표가 나무 아래이고 지금 상태가 표 아래). 권한 장면도 두 배치(카드 안 테두리, 상태 글자 두 언어, 판단 칸 세로 쌓기, 좁은 배치 이름표가 비트 칸 위). e2e 는 보이는 쪽만 찾도록 `:visible`, 두 페이지를 두 배치 배율 목록으로(리눅스 경로는 한 배치 목록에서 뺌).
- **문서**: DESIGN 17.4 두 장면의 좁은 배치, todo P2(남은 것은 OSI 688 하나).
- **확인**: 412 한국어 USB 끝 단계, 412 영어 마운트 2단계, 1440 /proc/self 3단계(넓은 배치 그대로), 412 권한 소유자 묶음만 4단계, 412 영어 umask 033 끝, 1440 권한 길목에서 막힘 3단계 스크린샷.
- **검증**: 첫 `npm run verify:full` 은 Vitest 344 통과, e2e 1건 실패(OSI 영어 테스트가 React 가 붙기 전에 막대를 옮겨 장면이 그대로, 이번 변경과 무관한 경쟁). 리눅스 영어 테스트처럼 `toPass` 로 다시 옮기게 고치고 같은 빌드에서 `npm run e2e` 다시 실행: 271 통과 3 건너뜀. mobile `umask-player` 스크린샷 확인.

## 2026-12-15 - 운영체제 레슨 "systemd 와 유닛" (v0.30.0, MINOR: 새 레슨 공개)

- **초안**: 포크가 저장소 밖에서 쓴 MDX 두 언어, 퀴즈 6문항, 규칙 줄과 사례 줄, 장면 명세를 받음. 포크는 freedesktop.org 매뉴얼(systemd 262)과 cgroups(7), 스프링 부트 문서를 받아 읽고, 일회용 컨테이너(Ubuntu 26.04.1, systemd 259.9, OpenJDK 21.0.13.1, 네트워크 없음)에서 시작 순서, 다시 시작과 시작 횟수 제한, KillMode, TimeoutStopSec 초과, JVM 의 143 과 SuccessExitStatus=143 을 관찰. 초안의 자바 버전 "21.0.13" 을 21.0.13.1 로.
- **web-fetch 재대조**: 주장 27개. 고친 것: 유닛 종류 열한 가지를 세는 문서는 systemd.unit(5) 가 아니라 systemd(1), 적재 경로 표는 "셋 사이의 우선"(전체 목록에는 생성기, 임시 유닛, /usr/local/lib 경로가 더 있음), `Type=simple` 이 기본값인 조건에 `BusName=` 과 자격 증명, `After=` 가 기다리는 시작 완료는 "시작 명령이 모두 실패하거나 성공을 알린 때"(실패해도 기다림이 끝나므로 `Requires=` 가 필요), network-online.target 은 "네트워크 연결이 꼭 있어야 하는 유닛" 에 권하는 문장으로. web-fetch 요약으로만 확인된 주장(드롭인으로 의존은 더하기만, daemon-reload 가 의존 나무를 다시 만듦, 커널 명령줄 3, 5, ACTIVE 상태 여덟 가지, fork 의 cgroup 상속)은 포크가 받아 둔 매뉴얼 원문 텍스트에서 직접 확인.
- **장면** `src/animations/systemd/`: `frames.ts` 는 포크가 이어서 쓴 작은 엔진(After= 순서로 작업을 풀고 target 은 Wants= 에 After= 를 더함, Restart=on-failure 와 StartLimit 계산, 멈춤의 SIGTERM, TimeoutStopSec, SIGKILL, SuccessExitStatus 판정)과 시험 22개. 리드가 `layout.ts`(WIDE 640: 머리글 있는 표 한 줄씩 / NARROW 400: 유닛 두 줄 카드, 칸 앞 흐린 이름표, SUB 는 systemctl status 처럼 괄호, failed 는 Result), `systemd-demo.tsx`(명령 줄, ACTIVE 칩 색, 바뀐 칸 hover-edge, 의존 칩, 10초 시작 띠와 거절 X, cgroup 상자와 훅 칸, 기다림 막대, 접는 저널), CSS `stage-sd-*` 를 씀. 그림 높이는 시나리오마다(바꾸면 재생기를 새로 그림) 저널 아래까지로 해 빈 자리를 줄임. 설정 이름 "훅 10초 + TimeoutStopSec=3s" 는 휴대폰에서 고르기 칸이 두 줄로 갈라져 "TimeoutStopSec=3s" 로 줄이고 레슨 문장에 세 이름을 적음.
- **테스트**: 배치 시험 21개(줄 칸 폭, 머리글, 칸과 칩 글자, 명령 줄, 의존 칩, 띠 틱 간격, cgroup 상자 안, 기다림 막대 글자, 저널 줄과 접은 줄 수, 세로). 처음에 둘을 잡음: 넓은 배치의 기다림 막대 이름표와 값이 겹침(cgroup 상자 300 -> 280), 빈 cgroup 글자와 영어 훅 글자가 칸을 넘음("(비어 있음)", 훅 칸 172). e2e 한국어(시작 순서 3, 6단계, 죽으면 다시 12단계, 멈추기 TimeoutStopSec=3s 와 없음의 끝, 퀴즈 1번), 영어(죽으면 다시 끝), SCENE_PAGES, 두 배치 배율 목록, 상자 검사 목록에 세 클래스. catalog 시험의 리눅스 레슨 목록과 운영체제 레슨 수(10).
- **문서**: domain-contract OS-010(checked), CASE-096 ~ 098. DESIGN 17.4 systemd 장면. 카탈로그 리눅스에 `system` 묶음(윈도우와 같은 이름) 새로. 코드 블록 LANGS 에 ini. 로드맵 systemd [x], 다음 차례 경쟁 상태, 잠금, ICMP, HTTPS, cron 과 systemd timer. 리눅스 시그널, 윈도우 서비스 레슨에서 잇는 문장.
- **확인**: 1440 시작 순서 3단계, 죽으면 다시 12단계, 멈추기 TimeoutStopSec=3s 끝, 412 한국어 시작 순서 6단계, 영어 죽으면 다시 12단계, 한국어 멈추기 1단계 스크린샷.
- **검증**: 첫 verify:full 은 Vitest 1건 실패(`home-table.test.ts` 가 리눅스 묶음 4개를 기대, 시스템 묶음 더해 5개로 고침). 둘째 `npm run verify:full` 통과(Vitest 340, e2e 271 통과 3 건너뜀). mobile `systemd-player` 스크린샷 확인. 포크 시험의 금지 글자 정규식을 \u 표기로 바꿈.

## 2026-12-15 - 네트워크 레슨 "HTTP 요청과 응답" (v0.29.0, MINOR: 새 레슨 공개)

- **초안**: 포크가 저장소 밖에서 쓴 MDX 두 언어, 퀴즈 6문항, 프레임 생성과 시험(5개), 규칙 줄과 사례 줄, 장면 명세를 받아 리드가 장면과 통합을 맡음. 포크는 원문(RFC 9110, 9111, 9112, 9113, 9114, 5789, 6265, 6585, 6838, 8259, 3986, 자바 21 문서, nginx 문서와 소스, curl 매뉴얼)을 받아 읽고 nginx 1.29.8 컨테이너에 curl, bash `/dev/tcp`, busybox nc 로 보내 응답 바이트를 관찰, 자바 코드는 OpenJDK 21.0.13.1 에서 실행.
- **web-fetch 재대조**: 주장 26개. 고친 것: 501 과 405 는 SHOULD(9.1절)이고 405 의 `Allow` 만 MUST(10.2.1절), 리다이렉트를 따라갈 때 구현이 만든 `Host` 같은 헤더는 바꾸고 호출한 쪽이 붙인 `Authorization`, `Cookie` 는 빼는 것을 "고려"(15.4절의 3단계), obs-fold 금지에는 `message/http` 예외. web-fetch 가 15.5절에서 잘려 읽지 못한 15.5.2(401 의 WWW-Authenticate MUST), 15.5.5(404 는 있음을 밝히지 않을 때도), 15.5.6(405 의 Allow MUST)은 포크가 rfc-editor 에서 받아 둔 원문 텍스트에서 직접 확인. 초안의 자바 버전 "21.0.13" 을 21.0.13.1 로.
- **장면** `src/animations/http/`: `frames.ts` 는 포크의 것(받은 바이트를 실제로 잘라 파싱, 6.3절 규칙 1, 4, 6). 리드가 `layout.ts`(WIDE 640 x 316: 왼쪽 받은 바이트 열, 오른쪽 파서 상태 240 / NARROW 400 x 532: 요청 칩 두 줄, 받은 바이트 전체 폭, 파서 상태 아래), `http-demo.tsx`(줄 끝 칩, 지금 줄 테두리, 둘째 응답 앞 "응답 2" 칸, 단계 칸 넷, 상태 줄 세 칸과 종류, 헤더 표 세 줄, 규칙, 본문, 연결, 읽은 본문 한 줄), CSS `stage-http-*` 를 씀.
- **테스트**: 포크 시험 5개 + 장면 글자와 배치 13개(응답 2 칸, 규칙과 본문 글자, 장면 요약, 두 배치: 요청 칩, 줄 칸 수, 글자와 줄 끝 칩과 바이트 수, 머리글, 파서 칸 글자, 세로 순서). 배치 시험이 처음에 넷을 잡음: 머리글 "줄 끝" 과 "바이트" 1px 겹침(줄 끝 칩을 2 안쪽으로), 영어 "Headers" 가 단계 칸에 1.4px 넘침(칸 사이 4 -> 2), 좁은 배치 "보낸 요청" 이 칩에 닿음(칩 x 64 -> 70). e2e 한국어(Content-Length 5, 6단계, 본문 없는 응답 4, 5단계, 퀴즈 1번), 영어(chunked 5단계와 끝), SCENE_PAGES, 두 배치 배율 목록, 상자 검사 목록에 네 클래스.
- **문서**: domain-contract NET-009(checked), CASE-093 ~ 095. DESIGN 17.4 HTTP 장면. 로드맵 HTTP [x], 다음 차례 systemd, 경쟁 상태, 잠금, ICMP, HTTPS. OSI 레슨 응용 계층 표 아래에 HTTP, DNS 레슨 링크.
- **확인**: 1440 chunked 7단계, 412 한국어 본문 없는 응답 4단계, 412 영어 chunked 끝 스크린샷.
- **검증**: `npm run verify:full` 통과(Vitest 297, e2e 263 통과 3 건너뜀). mobile `http-player` 스크린샷 확인.

## 2026-12-15 - 네트워크 레슨 "NAT 와 사설 주소" (v0.28.0, MINOR: 새 레슨 공개)

- **초안**: 포크가 저장소 밖에서 쓴 MDX 두 언어, 퀴즈 6문항, 규칙 줄과 사례 줄, 프레임 표를 받아 리드가 통합. 포크는 원문(RFC 1918, 1631, 2663, 3022, 1624, 4787, 5382, 1122, 6598, 6888, iptables-extensions(8), conntrack(8), 커널 conntrack sysctl 문서, 마이크로소프트 WSL, 도커 port publishing, 자바 21)을 직접 받아 읽고, 도커 안 리눅스 네트워크 이름 공간 실험(A 는 50000 유지, B 는 매번 다른 바깥 포트, 규칙 없는 SYN 에 RST, DNAT 뒤 B 가 C 주소를 봄, NAT 없으면 SYN-ACK 없음, tcpdump 헥스의 체크섬)과 자바 코드 셋(OpenJDK 21.0.13.1)을 돌렸다.
- **web-fetch 재대조**: 주장 19개. 고친 것 셋: 체크섬 0 인 UDP 는 "고치지 않음" 이 아니라 "고치지 않는 것이 권장(should not)", RFC 3022 2.2절의 NAPT 는 "TCP 와 UDP 세션만" 이 아니라 "안쪽에서 시작한 세션만"(같은 절이 ICMP 질의도 다룸), RFC 5382 REQ-4 의 목적은 동시 열기와 함께 "오류를 빨리 알리기". RFC 4787 REQ-9, 9a(헤어핀, 바깥 주소와 포트로 보이기)는 두 번째 읽기에서 원문으로 확인. 규칙 줄 NET-008 의 UDP 타이머 표현도 "기본값 5분 이상 권장" 으로.
- **장면** `src/animations/nat/`: `frames.ts` 는 작은 NAPT 엔진(`Napt.outgoing`, `incoming`)을 실제로 돌려 프레임을 만든다. 나갈 때 (안쪽, 상대)로 줄을 찾고 없으면 바깥 포트를 고른다(될 수 있으면 출발 포트 그대로, 답장 흐름이 겹치면 실험 값 3732). 들어올 때 (바깥, 상대)로 찾고, 없으면 포트 포워딩 규칙, 그것도 없으면 막는다. 캡션은 포크의 프레임 표 문장(값이 모두 상수라 조사를 손으로 맞춤), 표 줄 번호는 화면과 같게 1부터. `layout.ts` WIDE 640 x 318(세 열과 가로 선), NARROW 400 x 500(세 줄과 세로 선, 패킷 두 줄, 표 줄마다 상대를 아래 칸). `nat-demo.tsx` 는 두 배치를 함께 그린다. CSS `stage-nat-*`.
- **테스트**: 프레임 8개(단계 수 7, 8, 9, CASE-090 ~ 092 값, 두 줄의 (바깥, 상대)가 같지 않음, 안으로 넘기기 전에 줄을 찾음, 캡션 글리프, 장면 요약)와 배치 12개(두 배치: 호스트가 제 영역 안, 글자가 상자 안, 링크가 가장자리를 이음, 패킷 줄과 체크섬, 규칙 줄, 표 열 폭). e2e 한국어(나가는 연결 3단계의 요약과 바뀐 칸 하나, 두 PC 마지막 단계의 두 줄, 들어오는 연결의 막힘, 퀴즈 1번)와 영어(들어오는 연결 끝 단계), SCENE_PAGES, 두 배치 배율 목록, 상자 검사 목록에 `.stage-nat-chip-label`, `.stage-nat-field-label`.
- **자리**: 인터넷 계층 묶음의 서브넷 다음(포크 제안). 본문이 포트와 SYN 을 쓰지만 NAT 는 IP 장비의 일이라(RFC 3022) 자리를 지키고, 도입 문단이 TCP 와 UDP, 핸드셰이크 레슨으로 잇는다. 서브넷 레슨의 사설 주소 절 끝에 이 레슨으로 가는 문장을 더함.
- **문서**: domain-contract NET-008(checked), CASE-090 ~ 092. DESIGN 17.4 NAT 장면. 로드맵 NAT [x], 다음 차례 HTTP, systemd, 경쟁 상태, 잠금, ICMP. todo P4 UDP 타이머 시나리오.
- **확인**: 1440 두 PC 마지막 단계, 412 한국어 들어오는 연결 막힘, 412 영어 나가는 연결 3단계 스크린샷.
- **e2e 가 잡은 것**: 바쁜 링크를 `.stage-nat-link--busy:visible` 로 셌더니 0개. 가로 `line` 은 높이가 0 이라 Playwright 의 보임 판정에서 빠진다. 화살촉 `polygon` 으로 센다. 줄바꿈 검사(CASE-025)가 장면 설명의 "주소:포트로" 가 쌍점에서 갈라지는 것을 잡아 "주소와 포트" 로 고침(영어도 같이).
- **검증**: `npm run verify:full` 1차는 verify 단계(Vitest 279) 통과, e2e 252 통과 3 실패(위 "e2e 가 잡은 것" 둘, 두 뷰포트). 고친 뒤 2차 `verify:full` 통과(Vitest 279, e2e 255 통과 3 건너뜀). mobile `nat-player` 스크린샷 확인.

## 2026-12-15 - 윈도우 실행 파일 찾기 장면의 좁은 배치 (v0.27.3, PATCH: 공개 장면 다듬기)

- **배치** `src/animations/windows-path-search/layout.ts`: 상수를 `PsLayout` 객체 둘로(WIDE 660 은 값 그대로, NARROW 400). 넓은 배치의 한 줄(순서, 역할, 폴더, 이름 칩 넷, tool 파일)이 400 에 안 들어가 좁은 배치는 찾는 곳마다 두 줄(높이 48): 윗줄에 순서, 역할, 폴더(x 150), 아랫줄에 이름 칩(x 38, 넷이면 x 216 까지)과 tool 파일(x 234, 가장 긴 `tool.bat tool.cmd` 가 x 356 까지). PATH 와 PATHEXT 환경 줄, 열 머리도 두 줄. 칩 위쪽은 `chipTop`(글자 줄 기준선 - 14)으로 두 배치가 함께 쓴다(넓은 배치는 이전과 같은 y + 4).
- **장면**: `SearchStage` 가 배치를 받고 두 배치를 함께 그린다. 넓은 배치의 환경 줄은 그대로 한 줄에 `dx` 18 로 띄운다.
- **테스트**: 배치 검사를 두 배치로(`describe.each`): 역할, 폴더, 칩, 파일, 명령 줄, 환경 줄 조각, 열 머리 폭과 칩이 제 줄 안에 드는지, 머리글과 첫 줄, 둘째 환경 줄과 머리글이 겹치지 않는지. 8개 통과. e2e 두 배치 배율 목록에 윈도우 환경 변수와 PATH 레슨을 더함.
- **확인**: 412 폭 한국어 CreateProcess 끝 단계(여덟 곳), 영어 PowerShell 4단계 스크린샷.
- **검증**: `npm run verify:full` 통과(Vitest 259, e2e 247 통과 3 건너뜀).

## 2026-12-15 - 윈도우 경로 장면의 좁은 배치 (v0.27.2, PATCH: 공개 장면 다듬기)

- **까닭**: todo P2 의 좁은 배치 옮기기(ADR-0008). 윈도우 경로 장면은 640 한 배치라 휴대폰에서 1배 + 가로 스크롤이었다.
- **배치** `src/animations/windows-paths/layout.ts`: 상수 묶음을 `WinLayout` 객체 둘(WIDE 640 은 값 그대로, NARROW 400)로. 가장 긴 경로가 49자(`\Device\HarddiskVolume3\Mnt\DDrive\photos\cat.jpg`)라 좁은 배치는 이름표를 경로 위 줄로 올리고 경로를 12px mono, 간격 7.2 로(10 + 49 x 7.2 = 363). 처음에는 현재 디렉터리와 드라이브별 현재 디렉터리를 두 단으로 놓으려 했지만 영어 이름표(13px 의 "Current directory (process)")가 단 폭 184 를 넘을 수 있어 세 칸을 쌓았다. 강조 줄 상자는 `rowBox`, 연결선은 `linkPath(l, row, x)` 로 두 배치가 함께 쓰고, 좁은 배치의 연결선은 그림 왼쪽 가장자리(x 4)로 올라가 단계 묶음을 피한다.
- **장면** `windows-paths-demo.tsx`: `PathLine`, `WindowsStage` 가 배치를 받고, 두 배치를 함께 그려 CSS 가 하나만 보인다(`stage-only-wide`, `stage-svg--narrow stage-only-narrow`). CSS `.stage-path.stage-path--narrow` 12px.
- **테스트**: CASE-023 배치 검사를 두 배치로(`describe.each`): 경로 폭과 고정 간격이 글자 폭 이상, 이름표 자리, 띠 두 줄과 연결선 높이, 단계 글자, 표 글자, 단계 줄 위치, 강조 상자와 연결선이 단계 묶음을 가로지르지 않음. 24개 통과. e2e 두 배치 배율 목록에 윈도우 경로를 더함.
- **확인**: 412 폭 한국어 D:파일 2단계, 영어 상대 경로 끝 단계, 1440 폭 상대 경로 끝 단계 스크린샷(넓은 배치는 이전과 같음).
- **e2e 가 잡은 것**: 첫 `verify:full` 에서 휴대폰의 장면 글자 검사가 단계 이름(13px)과 결과 한 줄(12px)의 겹침 2.5px 를 잡았다(두 언어). 측정하니 휴대폰은 글자 상자 높이를 17, 16 의 정수로 올려 잰다(배율 0.965). 넓은 배치의 15 간격을 좁은 배치만 17 로(이름 16, 결과 33) 벌리고, `nameDy`, `noteDy` 를 배치 값으로 옮겨 단위 테스트(좁은 배치 17 이상)를 더했다.
- **검증**: `npm run verify:full` 1차는 verify 단계(Vitest 254) 통과, e2e 245 통과 2 실패(휴대폰 장면 글자 검사의 겹침, 위 항목). 고친 뒤 2차 `verify:full` 통과(Vitest 256, e2e 247 통과 3 건너뜀). mobile `windows-player` 스크린샷 확인.

## 2026-12-15 - 레슨 21개의 자바 코드를 JDK 컨테이너에서 실행 (v0.27.1, PATCH: 공개 레슨 수정)

- **방법**: `eclipse-temurin:21-jdk`(OpenJDK 21.0.13.1) 일회용 컨테이너. 레슨 코드 블록을 그대로 묶어 `java X.java`, jshell 은 표준 입력으로. 바꿔 보기 문장은 코드를 그대로 고쳐 돌렸다.
- **서브넷과 라우팅**: 출력 주석 세 줄 같음. `lookup` 은 기본 경로와 /8, /16, /24 표에서 가장 긴 접두사를 고름. 인터페이스 목록은 컨테이너 주소라 옮기지 않았다.
- **TCP 핸드셰이크**: jshell 안에서 `ProcessBuilder` 로 `ss` 를 불러 accept 없이 맺어진 연결 넷, LISTEN Recv-Q 2 와 Send-Q 8, accept 뒤 Recv-Q 1 을 봄(레슨 문장 그대로). 다만 주소는 `*:9002`, `[::ffff:127.0.0.1]`. 자바가 기본으로 IPv6 소켓을 열기 때문(Networking Properties 문서, web-fetch 대조). `jshell -J-D...preferIPv4Stack=true` 는 jshell 자신의 JVM 에만 걸려 그대로였고, `-R-D...` 로 코드를 돌리는 JVM 에 넘기자 `0.0.0.0:9002`, `127.0.0.1` 이 보였다(jshell 설명서의 `-R`, RFC 4291 2.5.5.2 대조). 본문의 ss 출력을 실제 것으로 바꾸고 한 문단, 출처 셋을 더함.
- **힙**: jshell 주석 모두 같음. 본문의 `siftUp`, `siftDown`, `heapify`, `heapSort`(`siftDownMax` 는 부등호를 뒤집어 채움), `topK`(7, 8, 9 와 peek 7), `Job` 도 실행.
- **BFS, 다익스트라**: 직접 해 보기 출력과 바꿔 보기 두 가지(BFS: 꺼낼 때 표시하면 D, E 두 번, 이웃 순서를 바꾸면 A-C-D-E. 다익스트라: B-C 무게 3 이면 skip 없이 A-C-D-E 12, 낡은 항목 검사를 지우면 settle B, D 두 번에 같은 결과) 모두 문장과 같음. 본문 클래스 `Bfs`, `Dijkstra` 와 `pathTo` 도 예시 그래프에서 레슨 값을 냄.
- **나머지 레슨(하위 작업)**: 같은 컨테이너에서 17개 레슨의 자바 블록 36개를 돌렸다. 같음 33, 다름 0, 윈도우 전용이라 못 돌린 주장 3(`/` 를 `\` 로, `D:` 의 현재 디렉터리, 대소문자 무시 `getenv`, 레지스트리 경로는 컴파일만). JDBC 는 Maven Central 의 sqlite-jdbc 3.45.1.0, pgjdbc 42.7.4, slf4j-api 1.7.36(sha1 대조). B-트리 계획 문자열, 격리 수준의 40001 과 재시도(PostgreSQL 17.12), DNS 캐시 기본값 30, 10, 0(`java.security`), fd 와 파이프, 시그널(destroy 143, SIGTERM 과 SIGINT 에 훅, SIGKILL 과 `-Xrs` 에는 없음), 서비스 start 와 stop, DFS(10만 정점 `StackOverflowError`), IP 헤더 체크섬, ARP, TCP 와 UDP, GROUP BY, JOIN, 권한, 윈도우 경로, PATH, 레지스트리. "JDK 가 없어" 문장이 있던 여섯 레슨은 실제 결과로 바꾸고, 문장이 없던 열 레슨은 출처 끝에 한 줄을 더했다(사용법 쪽은 출처 절이 없어 뺌). 하위 작업이 낸 문장은 괄호 바로 뒤 조사와 백틱 없는 이름을 고쳐 넣었다.
- **판 표기**: 이미지의 정확한 판은 `21.0.13.1`(Temurin-21.0.13.1+2). 병합 정렬 레슨과 지난 기록의 "21.0.13" 을 모두 21.0.13.1 로 고침.
- **todo**: JDK 항목 지움, 격리 수준, DNS, 윈도우 서비스 항목에서 자바 부분을 지움.
- **검증**: 다섯 레슨만 고친 단계에서 `npm run verify:full` 통과(Vitest 246, e2e 247 통과 3 건너뜀). 열일곱 레슨을 더한 뒤 다시 돌린 `verify:full` 은 verify 단계 통과, e2e 246 통과 3 건너뜀 1 실패. 실패는 OSI 페이지의 스페이스바 테스트(본문 문단을 누른 뒤 Space 로 본문이 내려가야 하는데 5초 동안 그대로, desktop). 이번 변경과 무관한 페이지이고 같은 컨테이너에서 그 테스트만 desktop, mobile 각 5번 다시 돌려 10번 모두 통과해서, 전체 실행 부하에서 나는 흔들림으로 보고 todo 에 남겼다.

## 2026-12-15 - 데이터베이스 레슨 "MVCC 와 스냅숏" 공개 (v0.27.0, MINOR: 새 레슨)

- **본문**: 하위 작업(포크)이 scratchpad 에 쓴 초안(ko, en 각 419줄, 퀴즈 6문항, 메모, PostgreSQL 17.12 일회용 컨테이너에서 세션 여럿으로 관찰한 SQL 결과)을 받아 검토. 위험 글자, 개인 정보 검사 깨끗함. catalog 의 트랜잭션 묶음 격리 수준 다음. 요약 끝 마침표는 다른 레슨처럼 뺐다.
- **대조**: web-fetch 로 문서 주장 27건 재대조(PostgreSQL 17 문서 13.1, 13.2, 5.6, 66.1, 24.1, 65.6, 65.7, MySQL 8.4 InnoDB Multi-Versioning, REL_17_STABLE heapam_visibility.c). 모두 뒷받침. `HeapTupleSatisfiesMVCC` 의 판정 순서(xmin 이 스냅숏에서 안 끝남, 되돌림, 그다음 xmax)가 장면과 레슨의 순서와 같음을 확인. 출처 줄의 행 머리 23바이트에 문서대로 "대부분의 기기" 를 붙임. DB-005 checked, CASE-087~089.
- **장면** `src/animations/mvcc/`: `frames.ts` 는 초안의 시뮬레이터 결과를 옮기지 않고 같은 규칙을 직접 돌린다. 스냅숏은 끝난 xid 의 최댓값 + 1 과 돌고 있는 목록으로 찍고, 판정은 레슨의 순서, VACUUM 의 청소 기준은 돌고 있는 트랜잭션이 쥔 스냅숏의 xmin(없으면 다음 스냅숏의 xmin), 지운 쪽이 확정이고 기준보다 작은 버전은 redirect. 리드 결정: READ COMMITTED 는 문장 사이에 스냅숏을 쥐지 않으므로 T2 가 쉬는 단계는 "- (문장 사이에는 없음)" 과 빈 판정으로 그린다(초안은 지난 문장의 스냅숏을 계속 보였다). 장면 xid 600 대는 예시로 두었다. 앞 단계와 달라진 칸(페이지 칸, pg_xact 칩)을 자동으로 찾는다. 넓은 배치 640(까닭은 마지막 열), 좁은 배치 400(SQL 은 칩 아래, 스냅숏은 상태 아래, 까닭은 줄마다 아래 칸). 영어 설명에서 스냅숏 글자 끝 쌍점 뒤에 쉼표가 붙던 문장을 괄호로 고침. 테스트 6개(CASE-087 두 수준, 088, 089 의 단계별 스냅숏, 읽은 값, 판정과 까닭, 달라진 칸, 두 언어, 두 배치의 글자 맞음).
- **조사**: 다른 레슨의 "JDK 가 없어 실행하지 못했다" 를 줄이려고 JDK 컨테이너에서 서브넷(출력 주석과 가장 긴 접두사 고르기), TCP 핸드셰이크(jshell 과 ss), 힙, BFS, 다익스트라(바꿔 보기 변형까지)를 돌렸다. 모두 레슨과 같고, 핸드셰이크만 자바 ServerSocket 이 두 스택으로 열려 ss 주소가 `*:9002`, `[::ffff:127.0.0.1]` 로 보인다. 레슨 반영은 다음 커밋. 나머지 레슨은 하위 작업이 돌리는 중.
- **연결**: CSS `stage-mvcc-*`, DESIGN 17.4, e2e 두 언어 + 장면 글자 검사 목록 + 두 배치 배율 검사 + 상자 검사(`.stage-mvcc-chip-label`), 로드맵(MVCC [x], 다음 차례에 잠금과 교착 상태), changelog, 버전 0.27.0.
- **검증**: npm run verify:full 1차: verify 단계(typecheck, lint, format, Vitest 246, 훅, build)와 Docker 갱신은 통과, e2e 243 통과 3 건너뜀 4 실패. 실패 4 는 장면 글자 검사가 시나리오 단추 수를 처음 한 번만 세어, MVCC 의 격리 수준 줄이 "청소" 에서 하나로 줄자 없는 다섯째 단추를 기다린 시간 초과(두 언어, 두 뷰포트). 검사를 선택 줄이 둘이면 모든 짝(시나리오 x 수준)을 도는 방식으로 고쳤다(격리 수준 레슨도 이제 모든 짝을 돈다). 고친 뒤 typecheck, lint, format:check 통과, 장면 글자 검사 104건(desktop, mobile) 통과, MVCC 테스트 8건 통과. desktop, mobile `mvcc-player` 스크린샷 확인.

## 2026-12-15 - 자료구조 레슨 "병합 정렬과 퀵 정렬" 공개 (v0.26.0, MINOR: 새 레슨)

- **본문**: 하위 작업(포크)이 scratchpad 에 쓴 초안(ko, en 각 392줄, 퀴즈 6문항, 메모)을 받아 검토. 위험 글자, 맨 `<` `{` `}`, 개인 정보 검사 깨끗함. 새 묶음 `sorting`(자료구조 > 정렬) 을 `structures` 다음에. 힙 레슨의 힙 정렬 절에서 이 레슨으로 링크(양쪽 언어).
- **대조**: web-fetch 로 문서 주장 27건 재대조(Java 21 Arrays, List, Collections, algs4 2.2, 2.3, 2.5, 위키백과 Quicksort, OpenJDK TimSort.java). 모두 뒷받침, 두 곳 고침: algs4 2.5 의 "가장 빠른 범용 정렬" 과 "대부분의 실제 상황에서 먼저 고를 방법" 은 다른 문장이라 나눠 씀, 인트로 정렬은 이미 "나쁜 경우를 알아채면" 으로 적혀 있어 그대로. 초안은 JDK 가 없어 자바를 실행하지 못했다고 적었으나, 일회용 컨테이너(Eclipse Temurin, OpenJDK 21.0.13.1)에서 레슨의 자바 코드 넷을 그대로 컴파일해 무작위 배열 2만 개로 정렬을 확인하고, 비교 자리에 셈만 더한 사본으로 본문의 수(11, 9, 15, 499,500, 8,642, 호출 겹침 1000 과 2, 양쪽 분할 첫 결과)를 모두 재현, "직접 해 보기" 의 jshell 도 그대로 실행해 주석과 같음을 확인. 출처 줄을 실행했다고 고침. DSA-005 checked, CASE-084~086.
- **장면** `src/animations/sorting/`: `frames.ts` 는 실제 병합 정렬(쓰기마다 18단계), Lomuto 퀵 정렬(비교와 기준 놓기마다 14단계), 이미 정렬된 입력(분할마다 7단계)을 돌리며 단계를 쌓는다. 기준 옆에 하나만 남은 쪽은 기준을 놓는 단계에서 바로 제자리. 상태에 살아 있는 재귀 호출 구간(calls)을 두어 장면 아래 막대로 그린다(정렬된 입력은 다섯 층 계단). 코드 패널은 레슨의 merge, partition 을 한 줄 38자 안으로 접은 것(처음 판은 좁은 패널에서 줄이 접혀 고침). 처음 그린 판에 있던 판단 한 줄은 설명 줄과 같은 말이라 지우고 그 자리에 호출 막대. 표와 장면, 끝 설명의 깊이 낱말을 "분할 깊이" 로 맞춤. 테스트 5개(CASE-084~086 단계별 배열, 비교 누계, 범위와 손가락, 코드 줄, 호출 구간, 배치 맞음).
- **연결**: catalog, CSS `stage-sort-*`, DESIGN 17.4, e2e 두 언어 + 장면 글자 검사 목록 + 상자 검사(`.stage-sort-value`), 로드맵(정렬 [x], 다음 차례 MVCC 부터, 동기화 추가), changelog, 버전 0.26.0.
- **검증**: `npm run verify:full` EXIT 0 (Vitest 240, e2e 239 통과, 3 건너뜀). desktop, mobile sort-player 스크린샷과 412, 1440 폭의 세 시나리오 장면을 직접 확인.

## 2026-12-15 - TCP 와 UDP 장면의 좁은 배치, 장면 위 입력 줄 줄바꿈 (v0.25.1, PATCH: 공개한 장면 다듬기와 고침)

- **좁은 배치**(ADR-0008, todo P2): `src/animations/tcp-udp/layout.ts` 를 배치 객체 WIDE(기존 값 그대로 688 x 182) 와 NARROW(400 x 330) 로. 좁은 배치는 두 상자(186 x 144)를 위에 나란히, 네트워크 길 세 줄(데이터, 다른 길, ACK)을 그 아래 그림 폭 가득 둔다. 길은 그대로 왼쪽(보내는 쪽 아래)에서 오른쪽(받는 쪽 아래)으로 흘러 조각의 움직임 방향이 두 배치에서 같다. 상자 안 줄 높이는 상자 위 끝에서 잰 값으로 바꿔 두 배치가 함께 쓴다. 배치 테스트(두 상자가 겹치지 않음, 바이트 칸이 상자 안, 조각 길 끝, 상자 안 글자 폭, 좁은 배치는 길이 상자 아래)를 더함. 레슨 본문에 좁은 화면 배치 한 문장.
- **입력 줄 고침**: 휴대폰 영어 UDP 장면에서 자바 한 줄이 오른쪽에서 잘렸다. `.anim__input` 이 `.sh-toolbar` 의 `white-space: nowrap` 을 물려받아, 점이 든 긴 낱말 안 `wbr` 말고는 공백에서도 줄을 못 바꿨다(한국어 TCP 한 줄은 `wbr` 이 있어 우연히 접혔다). CSS 주석이 말하던 대로 공백에서 바꾸도록 `white-space: normal`. 412 폭에서 입력 줄이 있는 장면 전부(사용법, 리눅스 디렉터리, TCP 와 UDP, OSI, 프로세스 상태, 윈도우 경로, 두 언어, 모든 시나리오)의 넘침을 재어 0 을 확인, e2e 영어 TCP 와 UDP 에 넘침 검사.
- **연결**: e2e 두 배치 배율 검사에 TCP 와 UDP, DESIGN 17.4, todo P2, changelog, 버전 0.25.1.
- **검증**: `npm run verify:full` EXIT 0 (Vitest 235, e2e 231 통과, 3 건너뜀). mobile tcp-udp-player 스크린샷과 412, 1440 폭의 두 시나리오 장면을 직접 확인.

## 2026-12-15 - 운영체제 레슨 "윈도우 서비스와 프로세스" 공개 (v0.25.0, MINOR: 새 레슨)

- **본문**: 하위 작업이 초안. Win32 서비스 문서 묶음(Services, Service Control Manager, Database of Installed Services, Automatically Starting Services, Service Startup, Starting Services on Demand, SERVICE_STATUS, Service State Transitions, ControlService, 핸들러, StartServiceCtrlDispatcher, StartService, Stopping a Service, CreateService, ChangeServiceConfig2, 지연 자동 시작, 복구 동작 구조체, 트리거, 계정 문서, Interactive Services), System Error Codes, Service host grouping, Services Registry Tree, 서비스 계정과 SID 문서, sc.exe query/config, tasklist, Get-Service, Stop-Service, Set-Content, ServiceControllerStatus, Win32_Service, 자바 21 ExecutorService, Procrun, 톰캣, 스프링 부트를 원문으로 대조. 한국어 윈도우 11 에서 읽기 명령만으로 출력 모양과 Spooler 의 실제 복구 기본값을 관찰(PID 는 지우거나 예시). 리드가 web-fetch 로 핵심 주장 10건(상태 값 일곱, ControlService 의 상태별 오류, 1051 거절, 서비스 잠금과 80초, StartService 의 기본값, 실패 n 번째 동작과 마지막 칸 되풀이, Services.exe 공유 서비스의 복구 불가와 줄 선 다시 시작 취소 불가, LocalService, 세션 0, 디스패처 30초)을 다시 확인, 페이지에 번호가 없는 오류 6개(1051, 1052, 1061, 1062, 1063, 1077)는 System Error Codes 사본에서 이름과 번호를 맞춤.
- **장면** `src/animations/services/`: 작은 SCM 기록기가 단계마다 서비스 표를 쌓고 앞 단계와 달라진 칸을 스스로 찾는다. 의존 서비스 시나리오는 "돌고 있는 의존 서비스가 있나"를 실제로 따져 1051 과 까닭 칸을 정하고, 복구 시나리오는 실패 n 의 동작 칸을 min(n, 3) 으로 골라 셋째 실패에서 멈춘다. Vitest 가 단계별 상태, 받는 코드, 검사점, 대기 힌트, 프로세스, 결과, 잠금, 실패 횟수, 동작 칸을 맞춘다(CASE-078 ~ 080). 넓은 640, 좁은 400 두 배치.
- **스크린샷에서 잡은 것**: 서비스 잠금 칩 뒤 키 이름 자리를 짧은 "풂" 칩 폭으로 잡아 "잡음" 칩과 겹쳤다(두 칩 가운데 넓은 쪽으로, 테스트로 막음). 서비스가 하나인 시나리오에서 셋까지 비워 둔 표 자리 때문에 가운데가 비었다: 덩어리를 표 바로 아래에 두고 그림 높이만 가장 긴 시나리오에 맞춤. 복구 시나리오는 명령이 없어 늘 "-" 이던 SCM 결과 줄을 뺐다. W32Time 의 예시 PID 를 본문 tasklist 예의 3120 과 겹치지 않게 4188 로.
- **초안에서 고친 것**: 시나리오 이름 "의존 서비스가 있을 때 멈추기" 는 단추에 길어 "의존 서비스와 멈춤"(영어 "Stop with dependents")으로, 애니메이션 절을 장면대로 고쳐 씀(칩 색, 바뀐 칸과 까닭 칸, 좁은 화면의 줄 아래 글자, 결과와 잠금과 동작 표).
- **연결**: catalog(윈도우 > 시스템, 레지스트리 다음), 레지스트리 레슨의 서비스 계정 SID 줄에서 이 레슨으로 링크. 서브넷과 라우팅 레슨이 "레지스트리 레슨의 Services 키" 라고 했지만 레지스트리 레슨은 Services 키를 다루지 않아 이 레슨으로 고침. globals.css `stage-svc-*`, catalog 테스트의 운영체제 레슨 수 9, e2e 한국어(StartService 기본값과 바뀐 칸 2, 1051 칩과 까닭 칸 1, 셋째 실패의 동작 줄과 실패 횟수 3, 퀴즈 1번, 스크린샷 services-player)와 영어(첫 실패), SCENE_PAGES, 두 배치 배율 검사, 상자 검사에 칩 글자.
- **문서**: OS-009(checked), CASE-078, 079, 080, DESIGN 17.4, 로드맵(서비스 완료, 다음 차례에 systemd), changelog, todo(영어 이름표, 예시 값, 자바), current-state(최근 검증 줄이 v0.21.2 에 멈춰 있던 것도 갱신), 버전 0.25.0.
- **검증**: `npm run verify:full` EXIT 0 (Vitest 234, e2e 231 통과, 3 건너뜀). desktop, mobile services-player 스크린샷과 412, 1440 폭의 세 시나리오 장면을 직접 확인.

## 2026-12-15 - 네트워크 레슨 "DNS 이름 풀이" 공개 (v0.24.0, MINOR: 새 레슨)

- **본문**: 하위 작업이 초안. RFC 1034, 1035, 1123, 2181, 2308, 6891, 7766, 9156, 9499, resolv.conf(5), hosts(5), nsswitch.conf(5), getaddrinfo(3), getent(1), resolvectl(1), dig, 마이크로소프트 nslookup, ipconfig, Resolve-DnsName, DNS Client 캐시 cmdlet, 자바 21 InetAddress, Networking Properties, UnknownHostException, JLS 6.1, OpenJDK 21 java.security 와 InetAddressCachePolicy, InterNIC named.root 를 원문으로 대조. 루트(198.41.0.4), com(192.5.6.30), 실제 example.com 권한 서버에 표준 라이브러리 파이썬 질의기로 직접 물어 위임 안내 모양, TTL 172800, NXDOMAIN 의 SOA, EDNS 없이 TC 를 관찰(사용자 쪽 리졸버를 거치지 않음, 캐시 이름이나 리졸버 주소는 어디에도 옮기지 않음). `dig` 는 없어 출력 없이, 자바는 JDK 가 없어 실행 못 함(본문에 적힘). 리드가 web-fetch 로 핵심 주장 9건(RFC 1035 크기 한도, 헤더 비트와 RCODE 3, UDP 512 와 TC, RFC 1034 5.3.3 알고리즘, glue, RFC 2308 부정 TTL = min(SOA TTL, MINIMUM), RFC 7766 TCP MUST, named.root 의 a.root 와 TTL, 자바 캐시 기본값)을 다시 확인. 자바 양의 캐시 30초는 API 문서에는 없고 OpenJDK 21 `java.security` 주석에 있음을 내려받은 사본에서 확인(본문도 그 파일을 출처로 적음).
- **장면** `src/animations/dns/`: 작은 재귀 리졸버를 실제로 돈다(캐시에서 답과 부정 답 찾기, 캐시에 든 가장 가까운 위임의 서버에게 RD=0 으로 묻기, 위임 안내면 NS 와 glue 캐시 후 다시, 답이면 캐시 후 스텁에게, NXDOMAIN 은 min(3600, 900) 만큼 부정 캐시). 남은 TTL 은 절대 만료 시각에서 계산해 120초 뒤 180, 30초 뒤 870 이 저절로 나온다. Vitest 가 초안의 단계 표와 메시지, TTL, 캐시 줄을 하나씩 맞춘다(CASE-081 ~ 083). 넓은 688, 좁은 400 두 배치.
- **스크린샷에서 잡은 것**: com 의 위임 안내 설명이 glue 를 `a.gtld-servers.net.` 의 주소라고 했다(다음 서버 이름 대신 물은 서버 이름을 넘김). 위임의 glue 이름을 넘기게 고치고 두 위임 단계의 설명을 테스트로 고정. 좁은 배치에서 긴 화살표의 글자를 가운데에 두니 사이 세로선이 글자를 지나갔다: 글자를 보내는 세로줄 옆에 붙이고 테스트로 막음.
- **애니메이션 절**: 장면대로 고쳐 씀(화살표 글자는 Q/R 과 ID, NX 뿐, 비트는 메시지 상자 헤더에, 캐시의 파란 바탕과 테두리, 넓은/좁은 화면의 자리, `t`).
- **PowerShell 색**: 하위 작업이 알려 줌. `code-block.tsx` 의 언어 목록에 `powershell` 이 없어 서브넷과 라우팅, DNS 레슨의 PowerShell 블록이 색 없이 나왔다. 목록에 더함.
- **연결**: catalog(새 묶음 `application` 응용 계층, 전송 계층 뒤), globals.css `stage-dns-*`, e2e 한국어(루트 위임 안내의 캐시 두 줄과 glue 레코드, 끝 단계 캐시 7, 캐시에서 TTL 180 과 읽은 줄 1, 없는 이름 끝 t=150 과 "30초 뒤", 퀴즈 1번, 스크린샷 dns-player)와 영어(NXDOMAIN 단계와 설명), SCENE_PAGES, 두 배치 배율 검사 목록, 상자 검사에 캐시 줄 글자.
- **문서**: NET-007(checked), CASE-081, 082, 083, DESIGN 17.4, 로드맵(DNS 완료, 다음 차례에 HTTP), changelog, todo(dig 출력, 영어 이름표, 실제 com 주소), 버전 0.24.0.
- **검증**: `npm run verify:full` EXIT 0 (Vitest 229, e2e 223 통과, 3 건너뜀). desktop, mobile dns-player 스크린샷과 412, 1440 폭 장면을 직접 확인.

## 2026-12-15 - IP 헤더와 TTL 장면의 좁은 배치 (v0.23.1, PATCH: 공개한 장면 다듬기)

- **문제**: 688 단위 한 배치라 휴대폰(412)에서는 1배 + 가로 스크롤로 A, R1, R2 와 격자 왼쪽만 보이고 R3, B, 바이트 열이 잘렸다(anim-shot 412 로 확인).
- **고침** `src/animations/ip-ttl/layout.ts`: 상수들을 `IpLayout` 객체 WIDE(기존 값 그대로), NARROW(400 x 416)로. 좁은 배치는 노드 60 x 26 을 78 간격, 주소는 이웃끼리 겹치지 않게 짝수와 홀수 번째를 두 줄로, 격자 비트 폭 11.75, 필드 이름 10px(`stage-field-name--sm`, 3비트 Flags 칸 35px), 바이트 표는 격자 아래 다섯 줄. 장면 부품은 두 SVG 를 그린다.
- **검사**: frames.test 배치 검사를 두 배치로(필드 이름과 값, 노드와 칩과 주소가 그림 안, 같은 줄 주소끼리 6 이상 띄움, 바이트 표와 검사 줄). e2e 의 `getByText(...).first()` 는 휴대폰에서 숨은 넓은 배치를 집으므로 `.stage-field-value:visible` 로, 두 배치 배율 검사 목록에 IP 헤더 추가.
- **검증**: `npm run verify:full` EXIT 0 (Vitest 223, e2e 215 passed, 3 skipped). 412 폭(TTL 64 의 R1 단계, 영어 TTL 2 의 R2 버림 단계)과 1440 폭 스크린샷 확인: 좁은 배치는 가로 스크롤 없이 다섯 노드, 격자, 바이트 표가 모두 보이고 넓은 배치는 그대로.

## 2026-12-15 - 네트워크 레슨 "서브넷과 라우팅 표" 공개 (v0.23.0, MINOR: 새 레슨)

- **본문**: 하위 작업이 초안. RFC 4632, 1519, 950, 1918, 5737, 3021, 1122, 1812, 4291, ip-route(8), 커널 fib_trie 문서, 마이크로소프트 route, Get-NetRoute, 자바 21 InetAddress, Inet4Address, NetworkInterface, InterfaceAddress, Integer, JLS 5.1.2, 15.19 를 원문으로 대조. 예시 값은 파이썬 ipaddress 로 검산. `ip route`, `route print -4`, `Get-NetRoute` 는 출력 모양과 열 이름만 관찰하고 주소와 숫자는 예시 값으로 바꿈. 자바는 JDK 가 없어 실행 못 함(본문 출처 절에 적힘). 리드가 web-fetch 로 핵심 주장 10건(CIDR 0 ~ 32, 가장 긴 일치와 0/0 MUST, RFC 1812 가지치기 다섯과 바로 닿는 다음 홉, RFC 1918 세 블록, RFC 5737 SHOULD NOT, RFC 3021 /31, RFC 1122 마스크 비교, ip-route metric, 윈도우 메트릭 1 ~ 9999 와 게이트웨이, JLS 시프트 5비트)을 다시 확인: 모두 맞음. RFC 1812 의 빈 후보 처리가 "ICMP 오류(네트워크, 호스트 도달 불가 등)" 라서 본문 문장을 그에 맞게 좁힘.
- **장면** `src/animations/routing/`: 표 다섯 줄을 실제로 AND 해 가장 긴 맞는 줄을 기억한다(레슨의 `lookup` 반복문). 위에 비트 비교 네 줄(목적지, 마스크, AND, 경로)과 접두사 띠, 띠 안에서 다른 비트는 빨간 칸. 아래 표는 AND 값과 결과, 지금 줄, 가장 긴 줄 테두리, 고른 뒤 다음 홉과 ARP 대상. 넓은 640, 좁은 400 두 배치(좁은 배치는 점 십진수를 빼고 다음 홉 칸을 합친 뒤 R, R2 범례). 시나리오마다 8 단계. 코드 패널은 두지 않았다(비트 비교가 장면의 중심이고, 두 칸 배치에서는 32비트 2진수가 들어갈 폭이 모자람).
- **애니메이션 절**: 초안의 설명을 장면대로 고쳐 씀(띠와 `/n`, 빨간 칸, 같음/다름, 초록 칩, 파란 테두리, 좁은 화면의 합친 칸과 범례). 기본 경로 시나리오의 "/32 와 앞 24비트가 같지만" 을 장면 설명과 같게 "앞 27비트까지 같고 28번째 비트가 다르다" 로 바꿈(사례 행도).
- **연결**: catalog(인터넷 계층 묶음, IP 헤더 뒤), globals.css `stage-route-*`(표 칸 수식은 겹친 선택자), e2e 한국어(같은 서브넷 /24, 더 긴 접두사의 `/26` 띠와 끝 단계, 기본 경로 /32 의 빨간 칸 8개와 "28번째", 퀴즈 1번, 스크린샷 routing-player)와 영어(기본 경로 끝 단계), SCENE_PAGES, 두 배치 배율 검사 목록, 상자 검사에 칩 글자.
- **문서**: NET-006(checked), CASE-075, 076, 077, DESIGN 17.4, 로드맵(서브넷 계산 항목 완료, 라우터 항목은 남은 내용으로 고침, 다음 차례에 NAT), changelog, todo(자바 실행과 영어 윈도우 관찰), 버전 0.23.0.
- **병렬**: 윈도우 서비스와 프로세스(OS-009, CASE-078 ~ 080), DNS 이름 풀이(NET-007, CASE-081 ~ 083) 본문 초안을 하위 작업 둘이 scratchpad 에서 작성 중.
- **검증**: `npm run verify:full` EXIT 0 (Vitest 223, e2e 215 passed, 3 skipped). desktop, mobile routing-player 스크린샷 확인: 띠 오른쪽 끝이 네 줄 모두 26번째 비트 뒤, 좁은 배치의 합친 칸과 범례가 들어감.

## 2026-12-15 - 데이터베이스 레슨 "격리 수준과 이상 현상" 공개 (v0.22.0, MINOR: 새 레슨)

- **본문**: 하위 작업이 초안. PostgreSQL 13.2, 13.3 ~ 13.5, SET TRANSACTION, SELECT 잠금 절, MySQL 8.4 격리 수준, 일관된 읽기, 잠그는 읽기, InnoDB 잠금, 자바 21 Connection, Berenson 외 1995 를 원문으로 받아 대조. 본문의 모든 SQL 결과는 버리는 PostgreSQL 17.12, MySQL 8.4.13 컨테이너에서 세션 두 개로 실제로 돌려 본 값(사이트 컨테이너는 건드리지 않음, 실험 뒤 지움). SQL 표준 원문은 유료라 PostgreSQL 문서와 논문을 거쳐서만 인용, 자바는 JDK 가 없어 실행 못 함(본문 출처 절에 적힘). 리드가 web-fetch 로 핵심 문서 주장 11건(RU = RC, RC 의 다시 평가, RR 스냅숏 시점, 두 오류 문구와 40001, RR = 스냅숏 격리, InnoDB 기본 수준과 첫 읽기 스냅숏, RU 의 더티 읽기, JDBC 상수 값, 논문 초록)을 따로 다시 확인: 모두 맞음.
- **장면** `src/animations/isolation/`: 작은 MVCC 흉내를 실제로 돈다(행 버전과 확정 순번, RC 는 문장마다, RR 이상은 첫 읽기 스냅숏, 행 잠금 기다림, RR 이상은 스냅숏 뒤 확정과 겹치면 40001, SERIALIZABLE 은 확정 때 들어오는 rw 와 이미 확정한 쪽으로 나가는 rw 가 함께 있으면 40001). Vitest 가 그 결과를 관찰 기록과 줄마다 맞춘다(CASE-072 ~ 074). 시나리오 셋 x 수준 둘, 넓은 640 과 좁은 400 두 배치, 위에 행 버전 표, 아래 T1, T2 의 같은 시간 축.
- **애니메이션 절**: 초안은 "가운데 표" 였다. 장면대로(위 표, 같은 시간 축, 상태 칩, 스냅숏 줄, 칩 색, 다시 하기 점선, 줄인 문장 표기) 두 언어 고쳐 씀. 장면 설명의 "쓰기 치우침" 을 본문 용어 "쓰기 스큐" 로 맞춤.
- **새 묶음**: 데이터베이스 > 트랜잭션(`transactions`, SQL 뒤).
- **연결**: globals.css `stage-iso-*`(표 칸 수식은 겹친 선택자), e2e 한국어(다시 읽기 세 번째 읽기, 갱신 손실 RR 의 40001 칩과 다시 해서 180, 당직 RR 의 둘 다 빠짐, 퀴즈 1번 130, 스크린샷 isolation-player)와 영어(당직 SERIALIZABLE 의 COMMIT 40001), SCENE_PAGES, 두 배치 배율 검사 목록, 상자 검사에 칩 글자.
- **문서**: DB-004(checked), CASE-072, 073, 074, DESIGN 17.4, 로드맵(다음 차례에 MVCC 와 스냅숏), changelog, 버전 0.22.0.
- **검증**: `npm run verify:full` EXIT 0 (Vitest 217, e2e 207 passed, 3 skipped). 첫 실행 뒤 스크린샷에서 세로줄 머리의 밑줄과 스냅숏 줄이 붙어 보여 간격을 넓히고(그림 높이 +4) 다시 돌려 같은 결과. desktop, mobile isolation-player 와 좁은 400, 넓은 1440 의 당직 장면을 눈으로 확인.

## 2026-12-15 - 프로세스 상태도의 좁은 배치 (v0.21.2, PATCH: 공개한 장면 다듬기)

- **배치** `src/animations/process-states/layout.ts`(새 파일): 넓은 배치는 그림 그대로(종료 이름표만 4px 오른쪽, 아래), 좁은 배치 400 x 384 는 New, Terminated / Ready, Running / Waiting 을 세로로 쌓는다. 승인과 종료는 세로 직선, 디스패치와 인터럽트는 가로 직선, 입출력 둘은 좌우 대칭 사선(예전 피드백 "화살표는 직선으로, 간격 맞게"). 장면 부품은 배치 객체를 받아 두 SVG 를 그린다(ADR-0008 방식).
- **Vitest**: 두 배치, 두 언어에서 화살표 이름이 그림 안에 있고 어느 화살표 선과도 2px 안으로 닿지 않는지(선을 찍어 검사), 상자와 겹치지 않는지, 좁은 배치 화살표의 세로, 가로, 대칭, 준비 큐가 가장 길 때 표가 상자 안인지. 처음 돌릴 때 넓은 배치의 종료 이름표가 제 화살표에서 2.0px 이라 걸려 4px 옮김.
- **e2e**: "장면은 줄어들지 않는다" 검사가 첫 SVG 만 재서, 휴대폰에서 숨은 넓은 배치(폭 0)를 재게 되었다. 두 배치 장면 다섯(프로세스 상태도, ARP, 시그널, 레지스트리, TCP)은 보이는 SVG 를 재도록 나눔: 휴대폰은 좁은 배치가 0.95배 이상이고 가로 스크롤 없음, 넓은 화면은 넓은 배치 1배 이상.
- **문서**: DESIGN 17.4 프로세스 상태도 항목, todo P2 남은 장면 목록, changelog, 버전 0.21.2.
- **검증**: `npm run verify:full` EXIT 0 (Vitest 209, e2e 199 통과, 3 건너뜀). 412 폭 두 언어 스크린샷, 넓은 화면 9단계, 휴대폰 e2e os-player 를 직접 확인

## 2026-12-15 - 터치 화면 크기 (v0.21.1, PATCH: 공개한 화면의 휴대폰 다듬기)

- **잰 것**: Pixel 7 흉내(Playwright, `(pointer: coarse)` 에 걸림)에서 보이는 누르기 요소의 크기를 모두 재는 스크립트로 시작. 메뉴바 21px, 트리 줄 17px, 트리 [+]/[-] 9 x 9, 재생기 단추 24 x 26, 진행 막대와 속도 24px, 시나리오 단추 22px, 퀴즈 보기 24px, 홈 표 링크 17px.
- **기준**: `/omd:feel` Targets 축(WCAG 2.5.8 AA 24, 2.5.5 AAA 44, Apple HIG 44pt, 이웃 사이 8px, 끄는 조작의 누르기 대안). 설치한 sh-design-system 토큰에 DESIGN 9절의 touch 테마가 없어 프로젝트 규칙으로(ADR-0009).
- **고침** `globals.css` 끝 `@media (pointer: coarse)`: `--app-touch-target` 44px 로 크기 토큰을 덮음(버튼, 입력, 세그먼트, 퀴즈 보기, 메뉴바, 트리 줄이 함께 커짐), 메뉴바와 트리 이름은 테두리만큼 더해 44 를 채움. 트리 들여쓰기 32, [+]/[-] 는 그림 9px 그대로 두고 들여쓰기 한 칸(32 x 44)을 누르기 칸으로(44 정사각형은 이름 글자를 덮어 잘못 누르게 된다). 재생기 조작 줄 두 줄(단추 사이 8, 진행 막대 아래 줄 전체 폭, 손잡이 20 x 32). 갈피와 홈 표 링크 높이 44. 다시 재니 44 미만은 트리 상자(32 x 44, 의도)뿐.
- **함께 고친 기존 문제**: 휴대폰 목차 서랍이 분할 막대 폭(창 폭 - 본문 열 폭, 최소 200)을 따라 늘 200px 이라 레슨 이름이 잘렸다(터치 전 스크린샷에서도 잘림). 서랍은 본문 위에 뜨므로 화면의 85%, 최대 384px. 첫 시도에서 맨 위 단계 [+]/[-] 가 트리 밖으로 밀려 사라진 것도 스크린샷으로 잡아 고침.
- **e2e 흔들림**: 첫 verify:full 에서 데스크톱 "Linux lesson in English" 가 한 번 실패(막대를 4 로 옮겼는데 장면 이름이 안 바뀜). 혼자 10번 돌리면 모두 통과해, 무거운 전체 실행에서 React 가 붙기 전에 막대를 옮긴 경쟁으로 보고 `expect(...).toPass()` 로 다시 시도하게 함. 터치 CSS 는 데스크톱(`pointer: fine`)에 걸리지 않는다.
- **문서**: ADR-0009, DESIGN 17.8(레이아웃 변수 목록에 `--app-toc-width`, `--app-touch-target`), 17.10(터치 화면 크기), todo(P1 터치 항목 지움, P3 iOS 입력칸 확대 확인), changelog, CLAUDE.md ADR 색인, 버전 0.21.1.
- **검증**: `npm run verify:full` EXIT 0 (Vitest 206, e2e 199 통과, 3 건너뜀). 휴대폰 스크린샷(목차 서랍, 힙 재생기)과 Pixel 7 누르기 칸 재기 스크립트로 44 미만이 트리 상자(32 x 44)뿐임을 확인

## 2026-12-15 - 자료구조 레슨 "힙과 우선순위 큐" 공개 (v0.21.0, MINOR: 새 레슨)

- **본문**: 하위 작업이 초안(자바 21 PriorityQueue, Timer, Comparator, Integer 문서와 OpenJDK 21 PriorityQueue, AbstractQueue, DelayQueue 소스, algs4 2.4, 2.5, TopM 을 원문으로 받아 대조. 예시 값은 OpenJDK 의 sift 를 옮긴 파이썬으로 두 번 계산). 이 기기에 JDK 가 없어 자바 코드와 jshell 출력은 실행하지 못했고 본문 출처 절에 그렇게 적혀 있다. 원문에서 얻은 두 가지가 본문에 들어감: OpenJDK 의 sift 는 바꾸지 않고 구멍을 옮긴다, `PriorityQueue(Collection)` 생성자는 O(n) 만들기지만 `addAll` 은 하나씩 넣는다.
- **장면** `src/animations/heap/`: 넣기(8 프레임), 꺼내기(9), 한꺼번에 만들기(13). frames.ts 가 레슨의 siftUp, siftDown, heapify 를 그대로 돌리고, 코드 패널도 레슨 코드와 같은 줄이다(Vitest 가 단계의 줄 번호가 그 일을 하는 줄인지 정규식으로 검사). 코드 패널 옆 장면이라 400 폭 배치 하나(BFS, 다익스트라와 같은 방식). 원소는 값으로 구별해 바꾸기에서 트리와 배열이 함께 움직인다. heapify 는 잎에 닿은 바꾸기 단계에 "잎이라 끝" 을 붙여 단계 수를 줄였다.
- **애니메이션 절**: 초안은 색과 표시를 정하지 않았다. 장면대로(k 파란 바탕, 비교 상대 테두리, 고르지 않은 자식 점선, 칸 번호, 빈칸, 변수 줄, 꺼낸 값 칩) 두 언어 모두 고쳐 씀.
- **새 묶음**: 자료구조와 알고리즘 > 자료구조(`structures`, 그래프 앞). 힙이 이 주제의 첫 레슨이 된다(BFS 의 이전 링크가 힙).
- **연결**: globals.css `stage-heap-*`(역할 클래스는 마디와 칸에 겹친 선택자), e2e 한국어(넣기 바꾸기 단계와 코드 줄, 꺼내기 자식 고르기와 `c++;` 줄, 꺼낸 값 칩, heapify 끝, 퀴즈 1번, 스크린샷 heap-player)와 영어(heapify 9단계), SCENE_PAGES, 상자 검사에 칩 글자.
- **줄바꿈 사고와 고침**: 첫 verify:full 에서 1024 폭의 인덱스 레슨 "B*트리" 가 `B*` / `트리` 로 갈라졌다(새 묶음으로 목차가 바뀌어 줄 끝 위치가 옮겨 가며 드러남). `word-break: keep-all` 이어도 Chromium 은 일부 기호 앞뒤에서 한글과 붙은 조각을 가른다. 기호마다 `min-content` 폭으로 재어 `* # & < = > @ ^ _ ~ + % $` 와 백틱을 `keep-words.tsx` 의 BREAKABLE 에 더하고 Vitest 사례와 ADR-0005 에 적음. 초안의 MDX 본문에 맨 `n <= d` 가 있어 빌드가 깨진 것도 인라인 코드로 고침.
- **문서**: DSA-004(checked), CASE-069, 070, 071, DESIGN 17.4, 로드맵(다음 차례에 병합 정렬과 퀵 정렬), changelog, 버전 0.21.0.
- **검증**: `npm run verify:full` EXIT 0 (Vitest 206, e2e 199 통과, 3 건너뜀). 스크린샷 desktop, mobile heap-player 와 넓은 화면 꺼내기 3단계, 412 폭 heapify 9단계를 직접 확인
- **다음**: 데이터베이스 격리 수준과 이상 현상.

## 2026-12-15 - 네트워크 레슨 "TCP 3-way 핸드셰이크와 연결 종료" 공개 (v0.20.0, MINOR: 새 레슨)

- **본문**: 하위 작업이 초안(우분투 24.04 WSL 에서 nc, ss, 파이썬 소켓으로 TIME-WAIT, CLOSE-WAIT, accept 없는 연결, SYN 재전송을 관찰). 웹에 닿지 못한 주장 목록을 web-fetch 하위 작업 넷이 원문과 대조(RFC 9293 은 요약이 아닌 원문 문장으로 두 번째 대조). 고친 것:
  - SYN 재전송: tcp(7) 의 "약 127초" 만 적었었다. 지금 커널 문서는 `tcp_syn_retries` 6 과 `tcp_syn_linear_timeouts` 4 로 마지막 재전송 67초, 끝 131초라고 적는다: 둘을 함께 적고, 관찰(마지막 약 71초, 끝 약 138초)은 그 옆에.
  - ISN 식은 RFC 9293 에서 SHLD-1(시계는 MUST-8, F 를 바깥에서 계산할 수 없음은 MUST-9). RFC 6528 은 RFC 9293 이 대신한다고 출처에 적음.
  - 윈도우 netstat: 문서의 상태 목록은 TIMED_WAIT, LISTEN 이지만 이 컴퓨터의 윈도우 11 출력은 TIME_WAIT, LISTENING(상태 단어만 세어 봄). 본문에 둘 다.
  - tcpdump 깃발에 R 을 더하고, 상대 번호는 대화의 둘째 패킷부터라는 문서 표현대로.
  - `ss` 가 고아 FIN-WAIT-2 의 타이머를 timewait 로 보이는 까닭: 커널 소스의 `TCP_FIN_TIMEOUT` 이 `TCP_TIMEWAIT_LEN`.
  - 애니메이션 절을 장면에 맞춰 다시 씀. 본문 표는 서버가 응답에 확인을 얹는 경우, 장면의 데이터 시나리오는 확인을 따로 먼저 보내는 경우라 그 차이를 적음.
- **장면** `src/animations/tcp-handshake/`: 연결 맺기(5 프레임), 데이터와 ACK(6), 연결 끊기(8). frames.ts 가 작은 TCP 모델(send, receive 가 SND.UNA, SND.NXT, RCV.NXT 를 RFC 규칙대로 바꿈)을 돌려 번호를 만든다. 설계에서 고른 것:
  - 화살표를 비스듬히(보낸 때와 닿은 때가 다름). 받은 쪽이 바로 답하는 조각은 닿은 자리에서 떠나 꺾인 모양이 되는데, 그 틈이 레인 가까이에서 좁아 "SYN, ACK seq=5000 ack=1001" 같은 긴 글자는 들어가지 않았다(좁은 배치 레인 간격 192). 화살표에는 플래그만 두고 번호는 tcpdump 한 줄 같은 조각 기록 표로 뺐다. Vitest 가 글자 상자와 모든 화살표 선을 촘촘히 찍어 겹침을 검사.
  - 상태가 바뀐 자리를 레인 바깥쪽에 남겨 위에서 아래로 상태 순서가 읽히게 함. 2MSL 은 클라이언트 레인 위 주황 점선.
  - 끊기 2단계 설명의 "read 가 0" 을 자바 독자에 맞춰 "C 는 0, 자바 InputStream.read 는 -1" 로(퀴즈 5번과 맞춤).
- **카탈로그**: 제목을 "TCP 3-way 핸드셰이크와 연결 종료" 로 늘리고 요약, 키워드를 레슨 범위에 맞춤. 이것으로 준비 중 레슨이 0 개(상태 줄은 "레슨 N개" 만 보임). TCP 와 UDP 레슨의 "준비 중인 레슨" 문장을 링크로.
- **v1.0 기준**: 주제별 3개 이상, 모두 12개 이상, 레슨마다 애니메이션과 퀴즈를 채웠다(운영체제 8, 네트워크 5, 자료구조 3, 데이터베이스 3). 남은 기준은 규칙 confirmed(사용자 확인). 0001-mvp 와 todo 에 표시.
- **연결**: globals.css `stage-tcp-*`(바뀐 칸은 겹친 선택자), e2e 한국어(맺기 2단계 라벨, 바뀐 칸 테두리 굵기, 끊기 5단계와 끝, 2MSL, 퀴즈 1번, 스크린샷 tcp-player)와 영어(데이터 2단계), SCENE_PAGES.
- **문서**: NET-001(checked), CASE-006 은 CASE-066 으로 구현, CASE-066, 067, 068, DESIGN 17.4, todo, 로드맵(다음 차례에 DNS), changelog, 버전 0.20.0.
- **검증**: `npm run verify:full` EXIT 0 (Vitest 200, e2e 191 통과, 3 건너뜀. 장면 겹침 검사가 세 시나리오 모든 단계의 돌린 글자까지 봄). 장면은 anim-shot 으로 desktop 1440(세 시나리오), mobile 412(맺기, 끊기 끝) 직접 확인, e2e 스크린샷 tcp-player 확인
- **다음**: 힙과 우선순위 큐(본문 초안을 하위 작업이 쓰는 중, 장면은 리드).

## 2026-12-15 - 운영체제 레슨 "윈도우 레지스트리 구조" 공개 (v0.19.0, MINOR: 새 레슨)

- **본문**: 하위 작업이 초안(Microsoft Learn Win32 레지스트리 문서, reg 명령, PowerShell, .NET, OpenJDK 소스. 윈도우 쪽에서는 읽기 명령만 돌려 출력 모양을 봄). 리드가 web-fetch 하위 작업으로 원문을 다시 대조해 고친 것:
  - 키 이름 255자에는 뿌리 키부터의 절대 경로가 들어간다(문서 문장).
  - HKCC 경로 대소문자를 문서대로 `HKLM\System\...`.
  - `S-1-5-19`, `S-1-5-20` 이름은 Well-known SIDs 페이지에 없고 윈도우 서버 Understand security identifiers 에 있다: 출처를 바꿈. `.DEFAULT` 는 레이먼드 첸의 글을 출처로 더함.
  - HKCR 의 "HKLM 쪽은 모든 사용자 기본, HKCU 쪽은 대화형 사용자" 와 쓰기 규칙은 Merged View 가 아니라 HKEY_CLASSES_ROOT Key 페이지: 인용 문서명을 고침. `RegOpenUserClassesRoot` 문장은 Merged View 의 실제 문장대로.
  - `KEY_WOW64_*` 의 "OR 로 더함", "32비트 윈도우는 무시" 는 Registry Key Security and Access Rights 페이지. 둘을 함께 주면 실패(Accessing an Alternate Registry View).
  - `RegQueryValueEx` 는 문서가 펼침을 말하지 않는다: "저장된 그대로, 펼치기는 ExpandEnvironmentStrings(Registry Value Types)" 로.
  - 사용자 환경 변수 키 `HKCU\Environment` 는 문서에 없어 관찰로 표시.
  - 애니메이션 절을 장면에 맞춰 다시 씀(명령 줄과 비트 칩, 나무의 줄 표시, 꼬리표, 메모와 결과, 값 표, 좁은 배치).
- **장면** `src/animations/registry/`: HKCU 값 읽기(7단계), HKCR 합친 보기(7), 32비트 리디렉션(6). 처음부터 넓은 배치(640 x 410)와 좁은 배치(400 x 642). 나무에는 시나리오에 필요한 키만, SID 는 `S-1-5-21-...-1001` 로 줄임. HKCR 이 12줄을 다 써서 나무 자리는 12줄로 고정(시나리오를 바꿔도 높이가 같다).
- **CSS**: `stage-reg-*` 를 조인 블록 뒤에 두고, 공용 표 칸 수식은 `.stage-join-cell.stage-reg-cell--hit` 처럼 겹친 선택자(v0.18.0 규칙).
- **새 묶음**: 운영체제 > 윈도우 > 시스템(`system`, 셸과 실행 다음). catalog.test 의 운영체제 레슨 수 8.
- **연결**: catalog, globals.css, e2e 한국어(세 시나리오, 하이브 파일, 찾은 값 테두리 굵기, `.log 키 없음`, 퀴즈 1번, 스크린샷 registry-player)와 영어(`/reg:64` 단계), SCENE_PAGES, 상자 검사에 비트 칩 글자.
- **문서**: OS-008(checked), CASE-063, 064, 065, DESIGN 17.4(레지스트리 장면), todo P2, 로드맵(다음 차례에 윈도우 서비스와 프로세스 추가), changelog, 버전 0.19.0.
- **검증**: `npm run verify:full` EXIT 0 (Vitest 193, e2e 183 통과, 3 건너뜀). 장면은 anim-shot 으로 desktop 1440(세 시나리오), mobile 412(HKCU, 32비트) 직접 확인, e2e 스크린샷 registry-player 두 뷰포트 확인
- **다음**: TCP 3-way 핸드셰이크(본문 초안을 하위 작업이 쓰는 중, 장면은 리드).

## 2026-12-15 - 운영체제 레슨 "리눅스 프로세스와 시그널" 공개, 넓은 장면의 좁은 배치 (v0.18.0, MINOR: 새 레슨 + 화면 기능)

- **본문**: 하위 작업이 초안(man7.org man-pages 6.20, bash 설명서, POSIX, 도커, systemd, 쿠버네티스, 자바 문서와 OpenJDK 21 소스 대조. 우분투 24.04 WSL 에서 좀비, 128+N, trap 일꾼, SigIgn/SigCgt, 작업 제어를 실제로 돌림. 자바, 도커, 실제 터미널 키는 실행 못 함)을 쓰고 리드가 고쳤다.
  - 용어: 본문은 "신호", 제목과 장면은 "시그널" 이었다. 개발자가 흔히 쓰고 찾는 말인 "시그널" 로 통일(조사를 받침 있는 꼴로, 괄호 뒤 조사는 문장을 바꿈). 검색 키워드에는 둘 다.
  - 애니메이션 절을 장면에 맞춰 다시 씀: 301 은 처리기가 없는 게 아니라 SIGTERM 을 무시(`trap '' TERM`)하고, `kill -KILL` 뒤 `wait 301` 의 `$?` 가 137.
- **장면** `src/animations/signals/`: 만들기와 거두기(7단계), SIGTERM 과 SIGKILL(9), 고아(7). 화면을 보고 고친 것:
  - 시그널 이름표가 `warning` 글자색이라 어두운 무대에서 거의 안 보였다: `warning` 바탕에 흰 글자.
  - 비스듬한 간선 위 이름표가 제 화살을 덮었다(단 사이 틈 20 에 높이 16 이름표): 선의 가로 범위 바깥, 자식 쪽으로. Vitest 가 모든 간선을 촘촘히 찍어 이름표와 겹치지 않는지 검사.
  - 배경 작업을 kill 한 단계에서 `$? = 137` 을 보이면 kill 명령의 `$?`(0) 로 읽힌다: 터미널 줄을 `$ wait 301; echo $?` 로.
  - 고아 입양 단계 설명에 subreaper 한 문장(하위 작업이 WSL 에서 고아가 PID 1 이 아닌 Relay 로 가는 것을 봄).
- **좁은 배치(ADR-0008, todo P2 일부)**: 넓은 장면이 배치 객체 둘(WIDE, NARROW 400)을 갖고 두 SVG 를 함께 그린다. 재생기 폭 600 미만이면 좁은 쪽만 보인다(`stage-only-*`). ARP 장면을 옮김(줄인 호스트 칸과 범례 줄, 표 위아래, 프레임 칸 두 줄), 시그널 장면은 처음부터 두 배치. e2e 장면 검사는 `svg.stage-svg:visible` 만 잰다(전에는 휴대폰에서 숨은 넓은 SVG 를 재 검사가 비어 있었을 것).
- **CSS 우선순위 고침**: ARP 의 새 줄과 브로드캐스트 칸 테두리(v0.17.0 부터), 시그널의 지금 줄과 좀비 칸 테두리가 보이지 않았다. 공용 `.stage-join-cell` 규칙이 globals.css 뒤쪽에 있어 같은 우선순위의 수식 클래스를 덮었다: `.stage-join-cell.stage-xxx` 로 겹쳐 쓰고 DESIGN 17.4 에 규칙, e2e 에 테두리 굵기 검사.
- **새 묶음**: 운영체제 > 리눅스 > 프로세스와 시그널(`process`, 입출력 다음). catalog.test 와 home-table.test 의 리눅스 목록 기대값을 갱신.
- **연결**: catalog, globals.css `stage-sig-*` 와 `stage-arp-legend`, 좁은 배치 규칙, e2e 한국어(세 시나리오, 이름표, 퀴즈 1번, 스크린샷 signals-player)와 영어, SCENE_PAGES, 상자 검사에 이름표와 상태 배지.
- **문서**: OS-007(checked), CASE-060, 061, 062, ADR-0008, DESIGN 17.4(좁은 배치 규칙, ARP 좁은 배치, 시그널 장면), todo P2 갱신, 로드맵, changelog, 버전 0.18.0.
- **검증**: `npm run verify:full` EXIT 0 (Vitest 189, e2e 175 통과, 3 건너뜀). CSS 우선순위 고침 뒤 다시 돌려 같은 결과. 장면은 anim-shot 으로 세 시나리오 주요 단계와 ARP 좁은 배치를 desktop 1440, mobile 412 에서 직접 확인, e2e 스크린샷 signals-player 두 뷰포트 확인
- **다음**: 윈도우 레지스트리(본문 초안을 하위 작업이 쓰는 중, 장면은 리드가 scratchpad 에서 작성 중).

## 2026-12-15 - 네트워크 레슨 "이더넷 프레임과 MAC, ARP" 공개 (v0.17.0, MINOR: 새 레슨)

- **본문**: 하위 작업이 초안(RFC 826, 894, 9542, 1122, 5227, IANA, 리눅스 매뉴얼, 커널 문서 대조, 우분투 24.04 WSL 에서 `ip neigh` 등 관찰. tcpdump 와 자바는 실행 못 함)을 쓰고 리드가 두 가지를 바꿨다.
  - 원격 주소 8.8.8.8(실제 공개 주소)을 RFC 5737 문서용 203.0.113.20 으로(IP 헤더 레슨과 같은 값). 자바 마스크 예의 16진수, 퀴즈 7곳, 출처에 RFC 5737.
  - "스위치 배우기" 시나리오가 앞 9단계를 "ARP 요청과 응답" 과 똑같이 되풀이했다: 표가 빈 스위치에서 C 가 B 에게 보내는 유니캐스트가 넘치고(모르는 목적지), 답이 오간 뒤 한 포트로만 가는 11단계로 새로 짰다. 왼쪽 표는 보내는 쪽의 캐시(이 시나리오는 C).
- **장면** `src/animations/arp/`: 688 x 376 넓은 장면. 캡션의 MAC 뒤 조사를 "=" 와 쌍점 꼴로. `sameNetwork` 는 몫 비교로 단순화.
- **새 묶음**: 네트워크 > 데이터 링크 계층(`link`), 인터넷 계층 앞.
- **재생기 제목**: 휴대폰에서 긴 제목(이 장면)이 sh-classic 패널 제목의 한 줄 고정 때문에 잘렸다. 재생기 제목만 줄을 바꾸게 하고(DESIGN 17.4), e2e 장면 페이지 검사에 제목 잘림 검사를 더함.
- **알려진 한계**: 휴대폰에서 넓은 장면은 1배 + 가로 스크롤(todo P2 그대로). 이 장면은 C, R 과 MAC 표가 처음에 가려진다.
- **연결**: catalog, globals.css `stage-arp-*`, e2e 한국어(세 시나리오, 판단 줄, 퀴즈 1번, 스크린샷 arp-player)와 영어, SCENE_PAGES, 상자 검사에 칩과 포트 글자.
- **문서**: NET-005(checked), CASE-056, 057, 058, DESIGN 17.4 장면 항목과 재생기 제목, 로드맵, changelog, 버전 0.17.0.
- **검증**: `npm run verify:full` EXIT 0 (Vitest 185, e2e 167 통과, 3 건너뜀). 장면은 anim-shot 으로 세 시나리오 주요 단계를 desktop 1440, mobile 412 에서 직접 확인
- **다음**: 리눅스 프로세스와 시그널(본문 초안을 하위 작업이 쓰는 중, 장면은 리드).

## 2026-12-15 - 데이터베이스 레슨 "인덱스와 B-트리" 공개 (v0.16.0, MINOR: 새 레슨)

- **본문**: 하위 작업(fork)이 초안을 쓰고(출처 대조, SQLite 3.45.1 로 실행 계획과 100만 키 인덱스 모양 실측, PostgreSQL 계획은 문서 예), 리드가 장면에 맞춰 애니메이션 절을 고쳤다. 장면 문구의 "잎" 은 본문 용어 "리프" 로 통일(조사도 맞춤).
- **장면** `src/animations/btree/`: 찾기(7단계), 범위 읽기(12), 넣기와 쪼개기(13). 화면을 보고 고친 것:
  - 리프 줄이 넣기 시나리오(높이 3) 기준이라 찾기와 범위 읽기에서 위가 비었다: 시나리오의 최대 높이로 가운데 맞춤(`leafYFor`).
  - 뿌리를 쪼개는 순간 `leavesInOrder` 가 옆 노드를 빼먹어 리프 연결 화살표가 사라지고 "리프 2" 로 보였다: 옆 노드의 리프를 잇게 고치고 회귀 테스트.
  - 안쪽 노드를 쪼갤 때 왼쪽 반쪽이 자식 2개였다가 다음 단계에 자식을 넘겨받았다: 키 수에 맞춰 바로 3개로 나누고, 올라가는 키 30 은 어느 노드에도 두지 않고 두 반쪽 사이에 띄운다. 올라가는 키 표시는 그 키를 가진 노드에만(전에는 같은 값의 리프 키에도 붙어 복사처럼 보였다).
  - 찾기와 넣기 코드가 코드 패널에서 두 줄로 꺾였다(줄 앞에 ":" 가 오는 꺾임): 줄을 짧게 나눔(찾기 8줄, 넣기 12줄).
- **연결**: catalog(db > SQL, GROUP BY 다음), globals.css `stage-bt-*`, e2e 한국어(세 시나리오, 퀴즈 1번, 스크린샷 btree-player)와 영어, SCENE_PAGES, 상자 검사에 `.stage-bt-key`.
- **문서**: DB-003(checked), CASE-053, 054, 055, DESIGN 17.4 장면 항목, 로드맵(다음 차례 갱신), changelog, 버전 0.16.0.
- **검증**: `npm run verify:full` EXIT 0 (Vitest 185, e2e 159 통과, 3 건너뜀). 장면은 anim-shot 으로 세 시나리오 주요 단계를 desktop 1440, mobile 412 에서 직접 확인
- **다음**: 이더넷과 ARP(장면과 본문 초안 준비됨).

## 2026-12-15 - 목차 검색에 주제와 묶음 페이지 (v0.15.1, PATCH: 기존 검색 기능 확장)

- **요청 출처**: todo P2 "검색 색인에 주제, 묶음 페이지 더하기". 레슨 본문은 하위 작업 둘(인덱스와 B-트리, 이더넷과 ARP)이 초안을 쓰는 동안 진행.
- **수정**: 색인 만들기를 `src/content/search-index.ts`(`buildSearchIndex`)로 옮겨 테스트할 수 있게 하고, 모든 주제와 묶음 페이지를 레슨 앞에 넣었다. `SearchDoc.page` 는 자기 이름으로만 찾고(그래야 "운영체제" 로 찾을 때 그 아래 묶음 페이지가 모두 딸려 나오지 않는다) 결과 종류 `page`("레슨 목록", "Lesson list")는 레슨 제목보다 앞. 둘째 줄은 바깥 갈피, 주제 페이지는 주제 요약.
- **테스트**: search.test 2건, search-index.test 2건(CASE-059), e2e 목차 검색에 "리눅스" 첫 결과 확인.
- **문서**: UI-001, CASE-059, DESIGN 17 검색칸, todo 항목 제거, changelog, 버전 0.15.1.
- **검증**: `npm run verify:full` EXIT 0 (Vitest 185, e2e 151 통과, 3 건너뜀)
- **다음**: 인덱스와 B-트리(장면 준비됨, 본문 초안 기다림), 이더넷과 ARP(장면 준비됨).

## 2026-12-15 - 자료구조 레슨 "다익스트라 최단 경로" 공개 (v0.15.0, MINOR: 새 레슨)

- **레슨**: 간선에 무게가 붙으면(자바 무게 인접 목록), BFS 로는 왜 안 될까, 완화, 가장 가까운 정점부터 확정하는 이유(BFS 는 무게가 모두 1 인 다익스트라), 자바 PriorityQueue 와 낡은 항목(값 줄이기가 되는 IndexMinPQ), 시간과 공간, 경로 되짚기, 음수 간선(settled 버전이 틀리는 예, 벨만-포드, 상수를 더하면 안 되는 이유), BFS 와 비교 표, OSPF, 자바 메모, 직접 해 보기, 퀴즈 6문항 (ko, en).
- **장면** (`src/animations/dijkstra/`): 코드 패널 옆 viewBox 400 x 324, BFS 와 DFS 장면의 그래프 자리, 띠, 표, 아래 두 줄을 재사용. 간선 무게 상자, 우선순위 큐(꺼낸 항목이 맨 왼쪽), 방향 간선 화살촉. 시나리오: 기본 21단계, BFS 와 비교 7단계, 음수 간선 10단계.
- **병행 작업**: 본문, 퀴즈, 규칙 초안은 하위 작업이 algs4 4.4 와 구현 코드, Java 21 PriorityQueue, RFC 2328 원문과 대조해 썼다. 장면은 본 작업이 스크래치에서 만들고 프레임 값을 초안의 표와 맞췄다.
- **테스트**: frames.test 6건(CASE-050, 051, 052, pathTo 경계, 코드 줄, 배치), e2e 한국어(세 시나리오, 코드 줄, 퀴즈 1번, 스크린샷 dijkstra-player)와 영어, 겹침 검사 경로.
- **문서**: DSA-003, CASE-050, 051, 052, DESIGN 17.4, 로드맵(다음 차례에 힙과 우선순위 큐 추가), changelog, 버전 0.15.0.
- **검증**: 장면을 처음 띄웠을 때 "음수 간선" 을 누르면 페이지가 멈췄다. 정점 4개 그래프에서 목표 E(4)로 `pathTo` 를 부르면 `edgeTo[4]` 가 undefined 라 `!== null` 고리가 끝나지 않았다. `pathTo` 가 배열 밖 목표와 고리에 빈 배열을 돌려주게 고치고 길 줄은 BFS 와 비교에서만 계산, 회귀 테스트 추가. 본문의 애니메이션 문단을 장면과 대조해 꺼낸 칸, BFS 나무 색과 목표 고리, 화살촉과 빨간 테두리 설명을 더했다. `npm run verify:full` 통과: typecheck, lint, format:check, Vitest 168, 훅 31건, build, Docker 갱신, e2e 151 통과, 3 의도적 건너뜀. 화면 확인: desktop, mobile dijkstra-player, 세 시나리오 주요 단계 스크린샷.
- **다음**: 인덱스와 B-트리.

## 2026-12-15 - 쪽 목차 피드백 두 번: 세 영역 배치, 한 줄 줄임과 한 줄 말풍선, 점선 트리 (v0.14.1, PATCH: 공개 기능 피드백 반영)

- **피드백 1** (`docs/feedback-archive/2026-12-15-toc-layout/toc-margins-and-wrap.png`): 목차가 보일 때 본문 왼쪽 여백(약 180px)과 오른쪽(본문과 목차 사이 약 30px)이 맞지 않는다. 항목이 줄바꿈되니 한 줄로 줄이고 마우스를 올리면 전체를 보여 달라. 왼쪽 목차처럼 단계를 표시해 달라.
- **첫 고침(커밋 전)**: 본문 열과 목차를 한 묶음으로 가운데 정렬해 "본문 왼쪽 여백 = 목차 오른쪽 여백" 을 맞췄다. 컨테이너에 올린 이 상태를 사용자가 보고 둘째 피드백을 줬다.
- **피드백 2** (`toc-areas-round2.png`): 쪽 목차 오른쪽에만 여백이 생긴다. 사이드바 | 컨텐츠 | 네비게이션 으로 영역이 잡혀야 한다. 말풍선 글자가 두 줄인데 한 줄이어야 한다.
- **원인**: 두 번 모두 여백을 "화면 끝 기준 좌우" 로 재고, 눈에 보이는 이웃(왼쪽 목차, 쪽 목차)과의 거리로 재지 않았다. v0.13.0 e2e 도 화면 끝 기준 24px 오차로만 검사했다.
- **고침** (ADR-0007): 본문 칸 1240px 이상이면 `.lesson-layout` 네 열 그리드 `minmax(48px, 1fr) | 본문 열 | minmax(48px, 1fr) | 240px`. 쪽 목차는 본문 칸 오른쪽 끝에 붙고(안쪽 여백 16px), 본문 열은 두 목차 사이 가운데. 모자라면 두 여백은 48px 에서 멈추고 본문 열이 좁아진다. 1240px 보다 좁으면 쪽 목차를 숨긴다(1440 그대로). 목차 항목은 `sh-tree` 점선 트리(접기 없음), 한 줄 고정과 "...". 넘친 항목만 마우스를 올리거나 키보드 초점에서 `sh-tooltip` 말풍선이 전체 제목을 한 줄로 행에 꼭 맞게 덮는다(오른쪽 끝을 행 끝에 맞추고 본문 쪽으로 늘어남). 넘침은 ResizeObserver 와 글꼴 적재 뒤에 잰다.
- **테스트**: lesson-toc.test 에 트리 묶기(CASE-044). e2e CASE-045 는 1920 폭에서 두 여백 차이 1px 이하(48px 이상), 쪽 목차가 오른쪽 끝에 붙음, 안쪽 목록 수 = h3 수, 항목 한 줄, 말풍선 한 줄(행보다 넓고 오른쪽 끝이 행 끝)을 검사.
- **문서**: ADR-0007, UI-009(사용자 피드백으로 confirmed), CASE-044, CASE-045, DESIGN 17.3, changelog, 버전 0.14.1.
- **검증**: `npm run verify:full` 통과: typecheck, lint, format:check, Vitest 162, 훅 31건, build, Docker 갱신, e2e 143 통과, 3 의도적 건너뜀. 첫 고침 중 e2e 1건 실패(감싸개 `aside` 가 보조 영역을 하나 더 만들어 `getByRole("complementary")` 가 갈림)는 `div` 로 되돌려 해결. 직접 잰 값(GROUP BY 레슨, 왼쪽 목차와 본문 글자 사이 / 본문 글자와 쪽 목차 선 사이 / 쪽 목차와 오른쪽 끝): 창 1540, 1650 에서 72 / 72 / 0, 1920 에서 94 / 94 / 0, 2560 에서 414 / 414 / 0, 1530 이하와 휴대폰은 쪽 목차 숨김, 가로 넘침 0. 화면 확인: desktop-lesson-toc(1920, 말풍선 한 줄), 1650 화면과 말풍선 스크린샷.
- **다음**: 다익스트라(장면과 테스트는 스크래치에 준비됨).

## 2026-12-15 - 데이터베이스 레슨 "SQL GROUP BY 와 집계" 공개 (v0.14.0, MINOR: 새 레슨)

- **레슨**: 예시 테이블(조인 레슨 + salary), 집계 함수와 NULL(행이 없을 때), GROUP BY 와 NULL 무리, SELECT 에 쓸 수 있는 열(PostgreSQL 의 규칙과 SQLite 의 bare column, max 특수 경우), WHERE 와 HAVING(조건 자리가 질문을 바꿈), 절의 처리 순서와 별칭, ORDER BY 와 NULL 정렬 자리, 조인과 count(*) 대 count(열), 정렬과 해시로 묶기(EXPLAIN), 자바 JDBC 로 읽기(wasNull), 직접 해 보기, 퀴즈 6문항.
- **장면** (`src/animations/sql-group-by/`): 코드 패널(같은 일을 하는 자바) 옆 viewBox 400 x 300. 조인 장면의 `Cell`, `Head` 를 내보내 재사용(글자 class 덧붙임 `valueCls` 추가). 시나리오 셋: 해시로 묶기(8단계, 무리는 10, 20, NULL 순서), WHERE 와 HAVING(8단계, Lee 가 빠져 20 무리 없음, NULL 무리 지움), 정렬해서 묶기(7단계, 키가 바뀔 때 내보냄, 결과 NULL, 10, 20). 오른쪽 아래 판정 칸에 식과 결론.
- **병행 작업**: 본문, 퀴즈, 규칙과 사례 초안은 하위 작업이 PostgreSQL, SQLite, Java 21 문서와 대조하고 예시 결과는 SQLite 3.45.1(파이썬 sqlite3)로 돌려 썼다(PostgreSQL, sqlite3 명령, JDK 없음). 리드가 장면을 만들고 설명 문단에 판정 칸과 점선 칸을 더했다. 같은 하위 작업이 v0.11.0 영어 BFS 링크 사고를 찾아 v0.13.0 에서 고쳤다. 제안 사례 번호 044~046 은 쪽 목차와 링크 검사가 먼저 써서 047~049 로 옮겼다.
- **테스트**: frames.test 5건(CASE-047, 048, 049, 코드 줄, 배치), e2e 한국어(세 시나리오, 코드 줄, 퀴즈 1번, 스크린샷 group-by-player)와 영어, 겹침 검사 경로. 링크 검사가 새 레슨의 안쪽 링크도 본다.
- **문서**: DB-002(checked), CASE-047, CASE-048, CASE-049, DESIGN 17.4(GROUP BY 장면), 로드맵(체크, 다음에 인덱스와 B-트리), changelog, 버전 0.14.0.
- **검증**: `npm run verify:full`: 첫 실행은 e2e 줄바꿈 검사(CASE-025) 2건 실패. 본문 목록의 인라인 코드 `HashMap<키, 누적값>` 이 공백에서 갈라졌다(1024, 휴대폰). 네 곳(두 언어)을 `HashMap` 만 코드로 두게 고쳐 다시 돌려 통과: typecheck, lint, format:check, Vitest 161, 훅 31건, build, Docker 갱신, e2e 143 통과, 3 의도적 건너뜀. 화면 확인: e2e 스크린샷 desktop, mobile(Park 단계).
- **다음**: 다익스트라(장면은 스크래치에서 작성, 값은 초안 표와 일치 확인), 이더넷과 ARP.

## 2026-12-15 - 레슨 오른쪽 쪽 목차, 레슨 안 링크 검사 (v0.13.0, MINOR: 새 화면 기능 + 고침)

- **쪽 목차** (`src/components/pages/lesson-toc.tsx`, todo P1): 빌드 때 뽑은 절 제목(`lessonOutline`)을 레슨 본문 열 오른쪽 여백에 늘어놓고, 본문 칸 스크롤 위치로 지금 절을 고른다(기준선 96px, 끝까지 내리면 마지막 절). 본문 칸을 CSS 컨테이너로 두고 목차 상자 폭을 여백 폭으로 계산해, 여백이 140px 보다 좁으면 숨긴다. 그래서 1440 기본 화면과 휴대폰의 배치, 본문 열 폭(피드백으로 정한 값)은 그대로이고, 기본 목차 폭으로 창 약 1900px 부터 보인다. 본문 열 폭을 줄여 1440 에서도 보이게 하는 안은 장면 크기와 이전 폭 피드백을 건드려 택하지 않았다.
- **고침**: 영어 BFS 레슨의 DFS 링크가 `/learn/dsa/dfs/`(한국어)였다(v0.11.0, GROUP BY 초안 하위 작업이 발견). `src/content/links.test.ts` 가 모든 MDX 의 안쪽 링크를 언어 접두사, 끝 슬래시, 공개 레슨이나 묶음 존재로 검사한다.
- **다듬기**: 서술자 레슨 제목이 목차 트리에서 잘려 "리눅스 파일 서술자와 파이프" 로 줄임(리다이렉션은 요약에 남음). 서술자 장면에서 exec 전 자식 표 이름을 "sh 자식".
- **테스트**: lesson-toc.test 3건(CASE-044), links.test 2건(CASE-046), e2e 쪽 목차(CASE-045, desktop 만, 스크린샷 desktop-lesson-toc).
- **문서**: UI-009(assumed, 사용자 확인 대기), UI-010, CASE-044, CASE-045, CASE-046, DESIGN 17.3(쪽 목차), todo P1 에서 뺌, changelog, 버전 0.13.0. 이어서 쓸 GROUP BY 와 다익스트라 사례 번호는 CASE-047 부터.
- **검증**: `npm run verify:full`: 첫 실행은 e2e 1건 실패(모든 페이지를 차례로 여는 "문서 자체에는 스크롤이 생기지 않는다" 가 30초를 넘김, 페이지 수가 늘어서). 그 검사에 `test.slow()` 를 달고 다시 돌려 통과: typecheck, lint, format:check, Vitest 156, 훅 31건, build, Docker 갱신, e2e 135 통과, 3 의도적 건너뜀. 본문 칸 가로 넘침은 휴대폰, 1440, 1920 에서 0 으로 따로 쟀다(1920 에서 쪽 목차 폭 174). 화면 확인: desktop-lesson-toc(2000 폭), fd 와 DFS 장면.
- **다음**: GROUP BY(장면 작성 중), 다익스트라(초안 작업 중).

## 2026-12-15 - 운영체제 레슨 "리눅스 파일 서술자, 리다이렉션, 파이프" 공개 (v0.12.0, MINOR: 새 레슨 + 다듬기)

- **레슨**: 파일 서술자(번호, 열린 파일 설명, 파일의 세 겹), 리다이렉션은 셸이 exec 전에 표를 고치는 것, `> out 2>&1` 과 `2>&1 > out` 의 순서, 파이프와 EOF(쓰는 끝이 모두 닫혀야), 용량과 막힘, /proc 로 표 보기, fork, exec 와 close-on-exec, 자바 ProcessBuilder, 흔한 함정 넷(`sort f > f`, sudo 와 리다이렉션, 닫지 않은 쓰는 끝, 2>&1 의 자리), 직접 해 보기, 퀴즈 6문항. 새 묶음 운영체제 > 리눅스 > 입출력.
- **장면** (`src/animations/linux-fd/`): 코드 패널(셸이 하는 시스템 호출을 C 로) 옆 viewBox 400 x 290. 프로세스마다 서술자 표(0 ~ 4) 를 나란히, 칸 왼쪽 띠 색이 대상(터미널, out.txt, 파이프 쓰기, 읽기), 바뀐 칸 테두리, 아래 출력 상자 둘. 시나리오 셋: `> out.txt 2>&1`(9단계), `2>&1 > out.txt`(9단계, 2 가 터미널에 남음), `ls | wc -l`(14단계, 셸까지 닫아야 쓰는 끝이 ls 하나).
- **병행 작업**: 본문과 퀴즈 초안은 하위 작업이 man7 페이지, POSIX, Java 21 문서와 대조하고 우분투(WSL)의 bash 와 파이썬으로 값을 확인해 썼다(strace 없음, JDK 없음). 리드가 장면 설명 문단을 실제 장면(표 여러 개, 띠 색, 출력 상자)에 맞게 다시 썼다. 같은 시간에 GROUP BY 와 다익스트라 초안을 하위 작업 둘이 쓰는 중.
- **다듬기**: DFS 장면의 빈 방문 순서, 끝난 순서 줄에 "-".
- **테스트**: frames.test 5건(CASE-041, CASE-042, CASE-043 단계별 표, 코드 줄 범위, 배치), catalog.test 와 home-table.test 의 리눅스 묶음 기대값(입출력 단원), e2e 한국어(세 시나리오의 핵심 단계와 끝, 코드 줄, 퀴즈, 스크린샷 fd-player)와 영어, 겹침 검사 경로와 `.stage-fd-label` 상자 검사.
- **문서**: OS-006(checked), CASE-041, CASE-042, CASE-043, DESIGN 17.4(서술자 표 장면), 로드맵(체크, 다음 차례), changelog, 버전 0.12.0.
- **검증**: `npm run verify:full`: typecheck, lint, format:check, Vitest 151, 훅 31건, build, Docker 갱신, e2e 134 통과, 2 의도적 건너뜀. 화면 확인: 1440 파이프 시나리오(셸이 닫는 단계), 영어 2>&1 > out.txt 끝 단계, e2e 스크린샷 desktop, mobile(dup2(1, 2) 단계).
- **다음**: GROUP BY, 다익스트라(초안 작업 중), 이더넷과 ARP.

## 2026-12-15 - 자료구조 레슨 "깊이 우선 탐색(DFS)" 공개 (v0.11.0, MINOR: 새 레슨 + 다듬기)

- **레슨**: 한 갈래를 끝까지(실타래 비유), 재귀로 짜기(자바 `Dfs` 클래스, 단계 표), 호출 스택이 곧 스택, 전위와 후위 순서(DAG 의 위상 순서는 이름만), DFS 나무와 가장 짧지 않은 길, 반복문 셋(이웃을 모두 쌓고 꺼낼 때 표시, 쌓을 때 표시하면 DFS 가 아님, 다음 이웃 위치를 기억해 재귀와 같게), 시간과 공간, 연결 요소, StackOverflowError(-Xss, 명시적 스택), BFS 와 DFS 표, 직접 해 보기(jshell), 퀴즈 6문항.
- **장면** (`src/animations/dfs/`): 코드 패널 옆 viewBox 400 x 324. BFS 장면의 그래프, 띠, 표 부품을 그대로 쓰고(그래프 자리와 데이터도 `@/animations/bfs` 에서), 띠는 스택. 시나리오 셋: 재귀(18단계, 호출 스택 4칸까지), 스택 반복문(13단계, B 두 번 쌓임과 edgeTo 덮어쓰기), 길 비교(7단계, pathTo(C) 와 BFS 나무). 비교 목표는 C(E 까지는 DFS 와 BFS 의 길이 같아서, 하위 작업이 찾음).
- **병행 작업**: 본문과 퀴즈 초안은 하위 작업이 algs4, Open Data Structures, JVMS, Java 21 문서와 대조하고 값은 파이썬으로 돌려 썼다(자바는 JDK 가 없어 눈으로만). 리드가 장면 설명 문단을 실제 장면(가로 띠, 빨간 테두리, 초록 BFS 나무)에 맞게 다시 쓰고, 영어 철자를 neighbor 로 맞췄다(BFS 레슨도). BFS 레슨의 "BFS 와 DFS" 절에서 DFS 레슨으로 링크.
- **테스트**: frames.test 5건(CASE-038 순서와 호출 스택 변화, CASE-039 순서와 덮어쓰기와 건너뜀, CASE-040 길, 코드 줄 범위, 배치), e2e 한국어(호출 스택 4칸 단계와 코드 줄, 세 시나리오 끝, 덮어쓰기 단계, 길 비교, 퀴즈, 스크린샷 dfs-player)와 영어, 겹침 검사 경로.
- **문서**: DSA-002(checked), CASE-038, CASE-039, CASE-040, DESIGN 17.4(DFS 장면), 로드맵(체크, 다음 차례에 TCP 핸드셰이크와 다익스트라), changelog, 버전 0.11.0.
- **검증**: `npm run verify:full`: typecheck, lint, format:check, Vitest 146, 훅 31건, build, Docker 갱신, e2e 126 통과, 2 의도적 건너뜀. 화면 확인: DFS 1440(스택 반복문 덮어쓰기 단계, 길 비교 BFS 단계), e2e 스크린샷 desktop, mobile(호출 스택 4칸).
- **다음**: 리눅스 파일 서술자와 파이프(초안 작업 중), GROUP BY, 이더넷과 ARP.

## 2026-12-15 - 데이터베이스 레슨 "SQL 조인: 행이 짝지어지는 방법" 공개 (v0.10.0, MINOR: 새 레슨)

- **레슨**: 예시 표(직원 4, 부서 3, Choi 의 NULL 과 빈 HR), 조인은 모든 짝을 만들고 거르는 것(12칸 판정 표), INNER, NULL 의 세 값(`NULL = NULL`, `IS NOT DISTINCT FROM`, 자바 `Objects.equals` 와 비교), OUTER 셋(LEFT, RIGHT, FULL 표), LEFT + `IS NULL`, ON 과 WHERE 의 함정, `count(*)` 와 `count(e.id)`, 실제 실행(중첩 루프, 해시, 병합 표와 자바 코드, 같음 연산자만 해시, SQLite 자동 인덱스), EXPLAIN QUERY PLAN, 결과 순서, USING 과 NATURAL(0행 함정), JDBC ResultSet, 직접 해 보기, 퀴즈 6문항. 제목을 "SQL 조인 실행 과정"에서 바꿈.
- **장면** (`src/animations/sql-join/`): 코드 패널 옆 viewBox 400 x 324. 장면 설명 문단은 리드가 색과 선의 뜻을 적어 다시 씀(초안은 한 문장). 왼쪽 employees 와 결과 표, 오른쪽 departments 와 비교 칸 또는 해시 표, 지금 짝을 잇는 선(참, 거짓, 알 수 없음 색). 시나리오 셋: INNER(14단계), LEFT(15단계, Choi NULL 채우기), 해시 조인(9단계, 넣기 3, 찾아보기 4). 코드 패널은 레슨 본문의 자바 코드와 같다.
- **병행 작업**: 본문과 퀴즈 초안은 하위 작업이 PostgreSQL, SQLite, Java 21 문서와 대조하고 모든 SQL 결과를 SQLite 3.45.1 로 직접 실행해 썼다(SQL 표준은 열지 못해 출처에서 뺌, 자바는 JDK 가 없어 눈으로만). 같은 시간에 리드가 장면을 쓰고, DFS 본문 초안(하위 작업)이 도착했고 리눅스 파일 서술자 초안을 맡겼다.
- **테스트**: frames.test 6건(SQL 의 세 값, CASE-034 판정 순서와 결과와 코드 줄, CASE-035 LEFT 채우기, CASE-036 넣기와 찾기, 코드 줄 범위, 배치), e2e 한국어(Choi 알 수 없음 단계와 코드 줄, 세 시나리오 결과, 해시의 Choi 건너뜀, 퀴즈, 스크린샷 join-player)와 영어, 겹침 검사 경로와 표 칸 상자 검사.
- **문서**: DB-001 다시 씀(출처 교체, checked), CASE-008 대체 표시, CASE-034, CASE-035, CASE-036, DESIGN 17.4(조인 장면), 로드맵(체크, 다음 차례에 GROUP BY), todo(대표 레슨 남은 1개), changelog, 버전 0.10.0.
- **검증**: `npm run verify:full`: typecheck, lint, format:check, Vitest 141, 훅 31건, build, Docker 갱신, e2e 118 통과, 2 의도적 건너뜀(장면 설명 문단을 다시 쓴 뒤 한 번 더 돌려 같은 결과). 화면 확인: e2e 스크린샷 desktop, mobile(Choi 알 수 없음 단계).
- **다음**: DFS(본문 초안 도착, 장면 작성), 리눅스 파일 서술자와 파이프(초안 작업 중), GROUP BY.

## 2026-12-15 - 운영체제 레슨 "윈도우 환경 변수와 PATH" 공개 (v0.9.0, MINOR: 새 레슨)

- **레슨**: 환경 블록(`이름=값\0` 형식, 정렬, 이름 규칙, 크기), 자식은 부모의 사본(자바 `new HashMap<>(parentEnv)` 비유), 숨은 `=C:`, 시스템/사용자/프로세스 범위와 레지스트리 키, 새 변수가 열린 창에 안 보이는 이유(`setx` vs `set`, `WM_SETTINGCHANGE`), PATH 와 PATHEXT(문서의 확장자 우선순위와 관찰이 다름), cmd 의 `.;%PATH%` 와 폴더 먼저 고르기(자바 이중 for 문), PowerShell 의 명령 종류 순서와 현재 디렉터리 제외, `where` 와 `where.exe`, CreateProcess 여섯 곳과 `.exe` 하나, 세 방식 비교표, 함정(같은 이름, 현재 디렉터리의 같은 이름 파일과 `NoDefaultCurrentDirectoryInExePath`, 따옴표 없는 공백 경로, setx 로 PATH 고치기), 명령 표, 자바 `getenv` 대소문자와 `ProcessBuilder` 함정, 직접 해 보기, 퀴즈 6문항. 새 묶음 운영체제 > 윈도우 > 셸과 실행.
- **장면** (`src/animations/windows-path-search/`): viewBox 660. 친 명령, PATH 와 PATHEXT 줄, 찾는 곳마다 한 줄(역할, 폴더, 붙여 보는 이름 칩, 그 폴더의 실제 tool 파일). 시나리오 넷: 명령 프롬프트(cur 의 tool.bat), cmd 빈 폴더(p2 의 tool.bat, p3 의 tool.com 까지 안 감), PowerShell(이름 표, cur 건너뜀, p2 의 tool.bat), CreateProcess(여섯 곳, .exe 만, p3 의 tool.exe). 레슨의 실험 폴더를 그대로 쓴다.
- **병행 작업**: 본문과 퀴즈 초안은 하위 작업이 Win32, Windows 명령, PowerShell, .NET, Java 21 문서와 대조하고 윈도우 11(Windows PowerShell 5.1, 자바 17)에서 실험 폴더로 직접 확인해 썼다. 리드가 장면 설명 문단을 실험 폴더 시나리오로 다시 쓰고(초안은 다른 예시 시스템을 설명했다), 확인 퀴즈 제목을 더하고, 환경 블록 예의 사용자 폴더 이름을 설명용 `kim` 으로 바꿨다.
- **테스트**: frames.test 5건(CASE-037 네 시나리오의 실행 파일, 단계 수, 상태, 배치: 글자 폭 어림으로 역할, 폴더, 칩, 파일 열이 겹치지 않음), catalog.test 운영체제 레슨 수 5, e2e 한국어(cmd 2단계 hit, 네 시나리오 결과, PowerShell 건너뜀과 `.\tool`, CreateProcess 건너뛴 .bat, 퀴즈, 스크린샷 winpath-player)와 영어, 겹침 검사 경로 목록과 칩 상자 검사.
- **검증 중 고친 것**: 첫 `npm run verify:full` 에서 e2e 4건 실패. (1) 새 테스트가 재생기 슬라이더를 1부터 센다고 잘못 가정(값은 프레임 번호, 0부터) -> 단계 값을 하나씩 당김. (2) 모든 페이지를 도는 "굵게 없음" 테스트가 기본 30초를, 장면 겹침 검사가 90초를 넘음(레슨이 늘어서) -> 굵게 테스트는 `test.slow()`, 겹침 검사는 경로마다 테스트 하나로 나눠 병렬로(18 경로 x 2 뷰포트). 화면 확인에서 PATH 와 PATHEXT 사이 두 칸 공백이 SVG 에서 하나로 줄어 붙어 보임 -> `tspan` 두 개와 `dx` 간격.
- **문서**: domain-contract OS-005(checked), CASE-037, DESIGN 17.4(실행 파일 찾기 장면), 로드맵(체크, 다음 차례에 레지스트리), changelog, 버전 0.9.0.
- **검증**: 위 고침 뒤 `npm run verify:full`: typecheck, lint, format:check, Vitest 135, 훅 31건, build, Docker 갱신, e2e 110 통과(겹침 검사를 경로마다 나눠 수가 늘었다), 2 의도적 건너뜀. 화면 확인: 실행 파일 찾기 장면 1440(CreateProcess 끝), 412 영어(PowerShell), e2e 스크린샷 desktop, mobile(가로 스크롤, 알려진 P2 방식).
- **다음**: SQL 조인(본문 초안 도착, 장면 작성), DFS(본문 초안 작업 중), 리눅스 파일 서술자와 파이프.

## 2026-12-15 - 자료구조 레슨 "너비 우선 탐색(BFS)" 공개 (v0.8.0, MINOR: 새 레슨 + 다듬기 둘)

- **레슨**: 그래프(정점, 간선, 인접 목록과 인접 행렬 비교표), 겹 단위 탐색, 알고리즘과 자바 `Bfs` 클래스(algs4 `BreadthFirstPaths` 이름), 단계 표, 넣을 때 표시하는 이유(꺼낼 때 표시하면 D, E 가 두 번씩, 검사를 둬도 offer 6번), 최단 경로인 이유(큐의 거리는 많아야 두 가지), edgeTo 로 되짚기, O(V + E) 와 행렬의 O(V^2), 격자 미로(칸 번호 r * cols + c), BFS 와 DFS 표, 쓰임(몇 다리, 홉 수는 IP 헤더 레슨으로 링크, 지도), 자바 메모(Queue 두 벌 메서드, ArrayDeque), 직접 해 보기(jshell), 퀴즈 6문항, 출처.
- **장면** (`src/animations/bfs/`): 코드 패널 옆 viewBox 400. 위 그래프(못 본, 큐에 든, 꺼낸, 끝난 정점 색, 지금 보는 이웃 고리와 점선 간선, edgeTo 간선은 굵은 파랑), 가운데 큐 띠(새로 든 칸, 두 번 든 칸 빨강), 아래 marked/distTo/edgeTo 표. 시나리오: 기본(17단계), 꺼낼 때 표시하면(23단계, 레슨의 실수 코드와 같은 코드 패널), 격자 미로(17단계, 꺼낼 때마다 한 단계, 마지막에 edgeTo 경로 선).
- **병행 작업**: 본문과 퀴즈 초안은 하위 작업이 algs4, Open Data Structures, Java 21 문서와 대조하고 값은 JS 로 돌려 썼다(CLRS 는 볼 수 없어 계약 출처에서 뺌). 이 기기에 JDK 가 없어 레슨의 자바 코드는 실행하지 못하고 눈으로 대조했다. 리드는 장면을 초안의 미로와 실수 코드(검사 없음)에 맞춰 바꾸고, 장면 설명 문단을 실제 장면에 맞게 다시 쓰고, catalog 요약(직접 입력 문구 제거)과 키워드를 고쳤다. 같은 때 윈도우 환경 변수와 PATH 초안이 도착했고 SQL 조인 초안을 하위 작업에 맡겼다.
- **다듬기**: 코드 패널 `aria-label` 이 영어 페이지에서도 "코드" 였다 -> messages 의 `player.code` 를 읽게. umask 장면 줄 이름 열을 좁힘(viewBox 640 -> 520).
- **화면 확인에서 고친 것**: 첫 verify:full 통과 뒤 데스크톱 스크린샷에서 BFS 장면이 0.8배로 줄어 표 글자가 9px 정도였다(코드 패널 옆 장면의 높이 상한 240px). `stage-svg--tall`(상한 432px)을 더하고 "코드 패널 옆 장면도 1배 아래로 줄지 않는다" 검사를 더함(휴대폰은 0.9배까지). 미로에서 경로 선이 거리 숫자를 가리고 벽이 본 칸보다 밝았다 -> 경로 선을 칸과 숫자 사이에 그리고, 벽은 바탕색에 빗금, 범례 "빗금 칸 = 벽".
- **테스트**: frames.test 7건(CASE-007 순서, 거리, edgeTo, 단계 수, 큐 중복 없음, 큐 거리 단조와 두 가지, 코드 줄, CASE-032 큐 변화와 offer 7, CASE-033 거리 표와 경로, 배치), e2e 한국어(C 단계 "C | D" 와 코드 줄, 순서, 실수 "C | D D", 미로 경로와 7걸음, 퀴즈), 영어(미로 끝 "done 7"), 장면 겹침 검사에 두 언어와 큐, 표 글자 상자 검사.
- **문서**: DSA-001(출처 교체, checked), CASE-007 갱신, CASE-032, CASE-033, DESIGN 17.4(BFS 장면, umask 폭), 로드맵(다음 차례에 DFS), todo.
- **검증**: 위 고침 뒤 `npm run verify:full`: typecheck, lint, format:check, Vitest 130, 훅 31건, build, Docker 갱신, e2e 72 통과, 2 의도적 건너뜀. 화면 확인: BFS 1440(기본 C 단계, 꺼낼 때 표시 두 번째 D, 미로 경로), e2e 스크린샷 desktop(1배로 커진 장면), mobile.
- **다음**: 윈도우 환경 변수와 PATH(장면 작성), SQL 조인(초안 작업 중), DFS.

## 2026-12-15 - 운영체제 레슨 "리눅스 파일 권한과 umask" 공개 (v0.7.0, MINOR: 새 레슨)

- **레슨**: ls -l 한 줄 읽기, 세 부류와 "한 부류만 본다" 규칙(path_resolution(7) 순서, 060 시험, 자바 if / else if / else 비유), 파일과 디렉터리에서 r, w, x 의 뜻(직접 확인한 네 경우: r 만, x 만, rw 만, 지우기는 디렉터리 권한), 숫자 모드, 기호 모드(직접 실행 결과 표), umask(요청 & ~umask, 022, 027, 033 직접 확인, 빼기가 틀리는 이유), 특수 비트(setuid, setgid, sticky, s S t T, 디렉터리의 00755), root 와 CAP_DAC_OVERRIDE, 심볼릭 링크, 자바 PosixFilePermissions, 직접 해 보기, 퀴즈 6문항, 출처.
- **장면 둘** (`src/animations/linux-permissions/`): 권한 검사 장면은 경로 칸마다 한 줄(소유자:그룹, 모드 열 칸), 고른 묶음 테두리와 본 비트(통과 파랑, 거부 빨강), 아래 판단 띠(소유자인가, 그룹에 있나, 비트). 시나리오 셋: 그룹으로 통과, 소유자 묶음만(그룹은 묻지 않음), 길목에서 막힘(파일 칸은 보지 않음). umask 장면은 9비트 칸 표로 754 풀기, umask 022/027/033 의 umask, ~umask, 요청, 결과를 위에서 아래로 쌓고 마지막에 빼기 줄과 비교(틀림, 같음). 장면 높이는 시나리오의 줄 수에 맞춘다.
- **병행 작업**: 본문과 퀴즈 초안은 하위 작업이 로컬 man 페이지, man7.org, Java 21 문서와 대조하고 우분투 24.04(WSL) 일반 사용자로 직접 시험해 썼다. 리드가 장면 설명 문단을 두 장면에 맞게 다시 쓰고, 장면 두 개를 각 절(애니메이션, umask)에 배치하고, 키워드에서 본문에 없는 chown 을 뺐다. gnu.org 링크 둘은 이 시각에도 응답이 없었다(하위 작업이 앞서 200 확인, 같은 내용을 로컬 info coreutils 로 대조). 같은 때 윈도우 환경 변수와 PATH 초안을 하위 작업에 맡겼다.
- **테스트**: frames.test 7건(부류 고르기, 세 시나리오의 단계 수와 판단, umask 계산과 빼기, 754 와 umask 단계, 배치: 글자 폭 어림으로 판단 띠와 판정 글자가 칸 안), catalog.test 와 home-table.test 의 레슨 목록 기대값 갱신(리눅스 묶음 레슨 2개), e2e 한국어(그룹 통과와 열림, 소유자 거부와 "그룹은 묻지 않음", 길목 EACCES, umask 027 의 640 과 750, 033 빼기 633 틀림, 퀴즈), 영어, 장면 겹침 검사에 두 언어와 권한 장면 글자.
- **문서**: domain-contract OS-004(checked), CASE-030, CASE-031, DESIGN.md 17.4(권한 장면, umask 장면), 로드맵 체크와 다음 차례(프로세스와 시그널 추가).
- **검증 중 고친 것**: 첫 `npm run verify:full` 에서 e2e 6건 실패(두 프로젝트 x 3). 홈 표와 묶음 페이지 테스트가 레슨 수(운영체제 3, 리눅스 1)를 숫자로 박아 둠 -> e2e 가 catalog 의 `sectionLessons` 로 세게 바꿈(다음 레슨부터 고칠 필요 없음). 장면 상자 넘침 검사에 상자 안 글자가 아닌 클래스(경로, 상태 글자)를 넣음 -> 띠 글자, 모드 글자, 비트 글자만 남김. 휴대폰 스크린샷에서 권한 장면의 시나리오 단추가 재생기 오른쪽으로 넘침(한국어 28px, 영어 83px) -> 단추 글자를 줄이고(소유자 묶음만, Via group, Owner class only, Blocked on the way), `.anim__options .sh-segment` 가 줄을 바꾸게 하고, 장면 검사에 "시나리오 단추가 재생기 폭 안" 검사를 더함. DESIGN 17.4 에 규칙.
- **검증**: 위 고침 뒤 `npm run verify:full`: typecheck, lint, format:check, Vitest 123, 훅 31건, build, Docker 갱신, e2e 68 통과, 2 의도적 건너뜀. 화면 확인: 권한 장면 1440(소유자 060 거부, 길목 EACCES), umask 장면 1440(027 빼기 틀림, 754 풀기 영어), e2e 스크린샷 desktop, mobile(시나리오 단추가 재생기 안). 휴대폰 시나리오 단추 폭 측정(한국어, 영어 모두 재생기 안).
- **다음**: 윈도우 환경 변수와 PATH(초안 작업 중), BFS(장면 작성 중, 초안 작업 중), SQL 조인.

## 2026-12-15 - 네트워크 레슨 "IP 헤더와 TTL" 공개 (v0.6.0, MINOR: 새 레슨 + v0.5.1 회귀 고침)

- **레슨**: IP 에 헤더가 왜 필요한가(주소 지정, 조각 나누기, IP 가 하지 않는 일), IPv4 헤더 20바이트 표(필드 합 160비트, IHL 과 Total Length 의 기준 차이, 첫 바이트 0x45 를 자바 비트 연산으로), TTL(초 단위 정의와 실제 홉 수, 라우터가 하는 일, 순환을 막는 이유, 자바의 depth 인자 비유), Protocol 번호, 헤더 체크섬(헤더만, 홉마다 다시, 증분 갱신), DF 와 MF, tracert, IPv6 헤더 비교 표, 직접 해 보기(ping -t, sysctl, jshell 체크섬), 퀴즈 6문항, 출처 12개.
- **장면** (`src/animations/ip-ttl/`): 위에 길(A, R1, R2, R3, B)과 패킷 칩, 아래에 RFC 791 그림 그대로 한 줄 32비트 다섯 줄 헤더 격자와 줄마다 실제 16진수 바이트. 바뀐 칸과 바이트 강조, TTL 과 체크섬은 "앞 값 -> 새 값", 검사 단계는 1의 보수 합 0xFFFF. 체크섬은 RFC 1071 대로 실제로 계산(TTL 64 0x3CAB ... 61 0x3FAB). "TTL 2" 시나리오는 R2 에서 0 이 되어 버리고 R2 가 새로 만든 ICMP 데이터그램(Protocol 1, Total Length 56)이 R1 을 거쳐(TTL 도 하나 줄어) A 로 돌아온다.
- **병행 작업**: 본문과 퀴즈 초안은 하위 작업이 RFC 791, 1812, 792, 1122, 1071, 8200, IANA, 마이크로소프트 문서, 로컬 ping(8) 과 대조해 썼다(체크섬 값은 JS, Python 두 방법으로 계산). 리드가 RFC 1812 4.2.2.5 와 RFC 1122 3.2.1.7 문장을 다시 확인하고, 장면 설명 문단을 실제 장면(칩, 격자, 바이트 열, 돌아오는 길의 R1)에 맞췄다. 같은 때 리눅스 권한 초안이 스테이징에 도착했다.
- **v0.5.1 회귀**: 재생기 제목에 `keepText` 를 걸면서 괄호가 든 제목(`윈도우 경로 정규화 다섯 단계 (예시 시스템)`, 이번 IP 장면 제목)이 여러 노드가 되었고, 제목 띠가 flex + space-between 이라 낱말 사이가 크게 벌어졌다. IP 장면 스크린샷에서 발견. `keepText`, `keepCode` 가 늘 한 덩어리(span)를 돌려주게 고치고, e2e 조사 검사에 "제목 띠의 노드는 하나" 검사를 더했다.
- **테스트**: frames.test 7건(헤더 바이트와 체크섬 6가지, TTL 64 단계와 값, TTL 2 버림과 ICMP 와 돌아오는 길, 두 언어 설명, 배치 3건), e2e 한국어(R1 의 0x3CAB -> 0x3DAB, B 의 TTL 61, R2 버림, A 의 ICMP TTL 63, 퀴즈), 영어, 장면 겹침 검사에 두 언어와 칸 이름, 칩, 노드 글자의 상자 넘침 검사.
- **문서**: domain-contract NET-004(checked), CASE-029, DESIGN.md 17.4(IP 장면), 로드맵 체크와 다음 차례 정리(인터넷 계층 묶음 새로 만듦).
- **검증**: 첫 `npm run verify:full` 에서 e2e 4건 실패(두 프로젝트 x 2): 영어 IP 장면의 검사 줄과 크기 안내가 같은 줄에서 겹침 -> 안내를 바이트 열 머리 "바이트 (16진수)" 로 바꿈. 조사 검사가 `"B 로 가려면 R2 로"라고` 를 잡음(조사 뒤에 닫는 따옴표와 글자가 더 붙은 조각) -> 조사 조각 규칙을 "조사 + 문장 부호 + 무엇이든"으로 넓히고 단위 테스트 추가. 다시 `npm run verify:full`: typecheck, lint, format:check, Vitest 116, 훅 31건, build, Docker 갱신, e2e 64 통과, 2 의도적 건너뜀. 화면 확인: IP 장면 1440(TTL 64 의 R1, TTL 2 의 R2 버림과 ICMP), 윈도우 재생기 제목(회귀 고침), e2e 스크린샷 desktop, mobile. gnu.org 링크 둘(리눅스 권한 초안용)은 이 시각 응답이 없었다(앞서 200 확인).
- **다음**: 리눅스 권한(초안 도착), 윈도우 환경 변수와 PATH.

## 2026-12-15 - 조사가 혼자 다음 줄로 넘어가지 않게 (v0.5.1, PATCH: 공개 화면 다듬기)

- **발견**: v0.5.0 휴대폰 스크린샷에서 TCP 장면 단계 설명이 `L(3)` / `을 다시 보낸다` 로 갈렸다. 앞선 사용자 피드백(줄바꿈이 사람 보기 깔끔하게, 재발 방지)과 같은 종류라 스스로 찾아 고쳤다. 한국어 레슨에 영문, 숫자, 코드 뒤 띄어 쓴 조사가 500곳 넘게 있다.
- **수정**: `src/lib/particles.ts`(조사 목록, 앞 조각 조건), `keepText` 가 그 공백을 U+00A0 으로 바꾸고, `keepWords` 는 요소(인라인 코드, 링크) 바로 뒤 글자의 앞 공백도 바꾼다. 레슨 h1, 이전/다음, 주제와 묶음 페이지 h1, 레슨 표의 주제, 단원, 레슨 이름, 갈피, 목차 이름, 재생기 제목, 모든 장면의 시나리오 단추가 `keepText` 를 거치게 했다.
- **재발 방지**: e2e CASE-028 이 모든 페이지 글자에서 영문, 숫자, 닫는 괄호 뒤 보통 공백 + 조사가 남은 곳을 찾는다. 처음 돌렸을 때 목차 이름, 재생기 제목(`USB 를 /mnt/usb 에`), 시나리오 단추(`TCP/IP 로 보내기`)를 차례로 잡았다. 첫 판은 블록 사이 줄바꿈까지 이어 붙여 `/var/tmp` + 다음 문단 `이 글을` 을 잘못 잡아 공백, 탭만 보도록 좁혔다.
- **테스트 안정화**: 장면 겹침 검사가 휴대폰에서 TCP 장면 UDP 2단계를 한 번 실패(`L / O`, `other route / lost`). 정지 상태 위치는 겹치지 않음을 따로 확인했다. Motion 이 움직임 줄이기에서도 새 위치를 다음 그림 틀에 놓아 옛 위치를 잰 것이라, 재기 전 두 틀을 기다리게 했다.
- **문서**: ADR-0005 추가 결정, DESIGN.md 17.9, UI-008 확장, CASE-028, CLAUDE.md 함정, todo 정리.
- **검증**: `npm run verify:full` 첫 실행에서 위 겹침 1건 실패(나머지 통과: typecheck, lint, format:check, Vitest 109, 훅 31건, build, Docker 갱신, e2e 59). 겹침 검사 수정 뒤 같은 컨테이너로 e2e 전체 다시: 60 통과, 2 의도적 건너뜀. 앱 코드는 그 사이 바뀌지 않았다. 휴대폰 스크린샷에서 `L(3) 을` 이 함께 넘어가는 것 확인.
- **다음**: 네트워크 > IP 헤더와 TTL(초안과 장면 준비됨), 리눅스 권한(초안 작성 중).

## 2026-12-15 - 네트워크 레슨 "TCP 와 UDP: 세그먼트와 데이터그램" 공개 (v0.5.0, MINOR: 새 레슨)

- **요청/피드백**: 사용자 "멈추지 말라니까 계속 해. 리눅스가 저거로 끝이야? 윈도우가 저거로 끝이야? 네트워크가 TCP/UDP밖에 없는 게 아니잖아". 앞서 받은 요청(세그먼트, 데이터그램, 패킷 이름 설명 부족)을 이 레슨으로 채우고, 로드맵을 리눅스, 윈도우, 네트워크, 자료구조, 데이터베이스 모두 넓혔다.
- **레슨**: 전송 계층이 왜 필요한가(포트), 이름 표(세그먼트, UDP 데이터그램, IP 데이터그램, 프레임), UDP 헤더 8바이트, TCP 헤더 최소 20바이트(필드 합 160비트), 바이트마다 순서 번호와 누적 ACK, 순서가 어긋난 조각 보관(SHLD-31), 재전송 타이머와 중복 ACK 3개의 빠른 재전송, 바이트 흐름과 메시지 경계(자바 Socket, DatagramSocket 코드, DNS 의 2바이트 길이), 비교 표, 직접 해 보기(`ss -tuln`, `nc`), 퀴즈 6문항, 출처 9개.
- **장면** (`src/animations/tcp-udp/`): 같은 네트워크 사고(3번째 조각 손실, 4번째 지연으로 5번째가 앞지름)를 TCP 와 UDP 가 겪는다. 작은 사건 시뮬레이션(도착, 손실, 타이머 만료를 시각 순서로)을 실제로 돌려 사건 시각마다 프레임을 남긴다. 왼쪽 보내는 쪽(바이트 칸 안 보냄, 보냄, 확인됨, 받은 ACK 와 중복 수, 타이머와 RTO), 가운데 길 세 줄(데이터, 다른 길, ACK), 오른쪽 받는 쪽(버퍼, 다음에 기다리는 번호, 앱이 읽은 글자). 타이머는 RFC 6298 5.1~5.5 대로 보낼 때 켜고, 새 데이터를 확인하는 ACK 에 다시 켜고, 다 확인되면 끈다. TCP 11단계(앱 HELLO), UDP 6단계(앱 H, E, O, L).
- **병행 작업**: 본문 ko, en 과 퀴즈 초안은 하위 작업이 쓰고(RFC 원문과 자바 문서 대조, 우분투 24.04 에서 `ss`, `nc`, `HEL`/`LO` 나눠 보내기 관찰), 리드가 사실 다시 확인(TCP 체크섬 칸에 가짜 헤더 추가), 장면 설명 문단을 실제 배치(길 세 줄, 색)에 맞춰 고치고, 장면의 시간 단위 안내를 더했다. 같은 때 IP 헤더와 리눅스 권한 레슨 초안을 하위 작업에 맡겼다(스테이징 폴더, src 밖).
- **좁은 화면 입력 줄**: 윈도우 장면 입력 줄이 휴대폰에서 오른쪽 선을 넘던 todo 해결(`.anim__input` 에 min-width 0, max-width 100%, keepText). TCP 장면의 `socket.getOutputStream().write(...)` 처럼 공백 없이 긴 코드는 새 `keepCode` 가 점 뒤에만 `<wbr>` 를 둔다.
- **테스트**: frames.test 5건(사건 시각과 단계 종류, RCV.NXT, 보관, 타이머 다시 켜기 18/19, 중복 ACK 2개, 재전송과 RTO 20, UDP 순서, 손실 위치), keep-words 1건(keepCode), e2e 한국어(타이머 만료 단계, TCP 끝 HELLO, UDP 끝 HEOL, 퀴즈), 영어, 장면 겹침 검사에 두 언어와 조각, 바이트 칸 글자의 상자 넘침 검사.
- **문서**: domain-contract NET-003(checked), CASE-027, DESIGN.md 17.4(TCP 와 UDP 장면), 17.9(keepCode), CLAUDE.md 함정과 코드 지도, 로드맵(다음 차례 6개, 리눅스 9개, 윈도우 5개, 네트워크 7개, 자료구조 4개, 데이터베이스 4개 추가, 순서 원칙 4, 5), todo 정리.
- **검증**: `npm run verify:full` 통과(typecheck, lint, format:check, Vitest 108, 훅 31건, build, Docker 갱신, e2e 58 통과, 2 의도적 건너뜀). 화면 확인: 1440 에서 TCP 단계 2, 8, 9, 10 과 UDP 단계 2, 5, 412 폭, e2e 스크린샷 desktop, mobile. 첫 확인에서 "번호" 글자와 1 이 겹치고 "5 O" 조각과 "다른 길" 이름이 붙어 배치를 고쳤다.
- **다음**: 단계 설명과 본문에서 조사(을, 를, 이, 가 ...)가 혼자 다음 줄로 넘어가는 줄바꿈 다듬기(PATCH), 이어서 IP 헤더와 TTL, 리눅스 권한.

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
