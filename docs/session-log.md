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
