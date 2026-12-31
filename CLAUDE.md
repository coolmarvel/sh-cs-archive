# CLAUDE.md - sh-cs-archive 작업 가이드

이 파일은 **세션이 바뀌어도 맥락을 즉시 복구**하기 위한 진입점이다. Claude Code는 세션 시작 시
이 파일을 자동으로 읽는다. (도구 중립 절대 규칙은 `AGENTS.md`.)

> [project-seed](https://github.com/coolmarvel/project-seed) 에서 2026-12-15 에 생성됨. 킥오프 완료(2026-12-15).

## 세션 시작 부팅 프로토콜 (매 세션 첫 작업 전에 반드시 수행)

새 세션에서 작업을 시작하면, **코드를 건드리기 전에** 순서대로:

1. `docs/current-state.md`와 `docs/session-log.md` 최신 1~2개 블록 읽기 - 현재 인수인계와 최근 이력. 과거 전체 로그는 필요할 때 검색
2. `docs/todo.md` 읽기 - 남은 일 (P1~P4)
3. 작업 관련 `docs/plans/*.md`와 `docs/domain-contract.md`의 관련 규칙 읽기 - 날짜상 최신 계획이 현재 작업과 같다고 가정하지 않음
4. 사용자 피드백 확인: 대화 + 프로젝트 루트 `feedback/` 폴더(git 제외). 그 안의 스크린샷과 메모는 미처리 피드백이다. 반영하면 `docs/feedback-archive/YYYY-MM-DD-<주제>/` 로 옮기고 session-log 에 적는다.
5. `git status` 에 모르는 변경이 있으면 session-log 와 대조 - 다른 세션의 흔적일 수 있다. 출처 불명이면 사용자에게 확인.

## 변경 후 자동 규칙 (사용자가 매번 요청하지 않아도 수행)

1. 코드를 바꾸면 **같은 작업 단위에** `docs/current-state.md`·`docs/session-log.md`(최상단 블록 추가)·`docs/todo.md`
   (+릴리스급이면 `docs/changelog.md`)를 갱신한다. 문서 규칙은 `docs/writing-guide.md`.
   팀 작업에서는 worker가 증거를 반환하고 리드만 통합 문서와 버전을 갱신한다. `docs/agent-workflow.md` 참고.
2. 검증을 통과하기 전에는 커밋/산출물 전달을 하지 않는다. 검증은 모두 작업 컨테이너 안에서 돌린다(`npm run docker:up` 으로 켜고 `npm run docker:run -- <명령>`, ADR-0021):
   - 항상 `npm run verify` (typecheck, lint, format:check, Vitest, 훅 합성 검사, build)
   - 레슨과 장면만 바꿨으면 `npm run verify:changed` (verify + 변경분 e2e, ADR-0017). 공용 화면·CSS·부품·경로를 바꿨으면 `npm run verify:full` (전체 e2e)
3. 버전을 판단해 올린다 (아래 "버전 정책").
4. 산출물 전달: 컨테이너에서 빌드하면 http://localhost:8084 가 바로 새것이다. 그 주소와 `test-results/screens/` 의 desktop, mobile
   스크린샷(`docker compose cp dev:/repo/test-results/screens <폴더>` 로 꺼냄)을 직접 확인한 뒤 보고한다.
5. 운영 배포: main 푸시가 곧 Vercel 운영 배포다(https://sh-cs-archive.coolmarvel.com, GitHub 연동, ADR-0013). 따로 배포 명령을 돌리지 않는다.
   검증을 통과하지 않은 커밋은 푸시하지 않는다. 방법과 되돌리기는 `docs/guides/deploy.md`.

## 버전 정책 (semver `MAJOR.MINOR.PATCH`)

**에이전트가 판단해서 올린다** (사용자 위임 2026-12-15. 이전에는 MINOR 를 사용자만 선언했다).

- **PATCH**: 이미 공개한 레슨, 애니메이션, 화면 기능의 수정과 다듬기(피드백 반영 포함), 문서만 바뀐 커밋. +1.
- **MINOR**: 새 레슨(소챕터)을 공개하거나 새 화면 기능(예: 갤러리, 오른쪽 쪽 목차, 단계 주소 공유)을 완성했을 때. PATCH 는 0 으로.
- **MAJOR**: 1.0.0 은 사용자가 2026-12-16 첫 Vercel 운영 배포와 함께 선언했다. 레슨 규칙 confirmed 는 사용자가 에이전트에게 맡겨(2026-12-16) v1.0.2 에서 모두 마쳤다. 1.x.x 에서는 주소 구조처럼 기존 링크가 깨지는 변경만 MAJOR. **2.0.0 은 사용자가 선언했다**(2026-12-29): 작은 레슨 나누기를 마친 다음의 첫 판(모든 장면의 그림을 다시 만들기, `docs/plans/0007-scene-quality.md`)부터 2.0.0 이다. MINOR, PATCH 는 위 기준대로 에이전트가 올린다.
- 한 커밋에 새 레슨과 수정이 섞이면 큰 쪽(MINOR)을 따른다. 판단 근거를 session-log 블록 제목의 버전 옆에 남긴다.

버전 위치: `package.json` 의 `version`.

## 커밋 컨벤션

Conventional Commits - `<type>: <한국어 제목>` + 리스트형 본문 + `Co-Authored-By` 트레일러.
**검증 통과 후 에이전트가 직접 커밋하고, origin 이 있으면 푸시까지 한다** (사용자 위임). main 푸시는 곧 Vercel 운영 배포다(ADR-0013).
레슨 작업은 소챕터 하나마다 검증, 커밋, 푸시하고 다음 단계로 스스로 넘어간다. 사용자가 말한 주제만 하지 않고 더할 내용과 고칠 내용을 스스로 찾아 `docs/plans/0003-content-roadmap.md` 순서로 계속 이어 간다. 아이디어가 바닥나거나 사용자만 정할 결정일 때만 묻는다 (사용자 지시 2026-12-15).
파일을 하나씩 지정해 stage 한다(`git add -A`, `git add .` 금지). 원격 저장소 생성 같은 외부 리소스 생성은 사용자 확인 후.
커밋 저자는 전역 git identity 를 그대로 쓰고 로컬 identity 를 설정하지 않는다.

type: `feat` `fix` `refactor` `chore` `docs` `style` `test` `perf` `ci` `build` `revert` `init` `remove` `rename` `hotfix`

## 협업 규칙

- **진행 이력의 SSOT 는 `docs/session-log.md`**: git history 가 아니다 (커밋이 성긴 단위라서).
- 세션이 끊겨도 이어서 작업할 수 있게 **모든 진행 사항을 `docs/` 에 파일로 기록**한다.
- 설계 논쟁이 생기면 `docs/brief.md`(왜/무엇 SSOT)로 돌아와 판정한다. 브리프 밖 기능은 스코프 확인 먼저.
- `.env` 는 직접 수정하지 않는다. `.env.example` 수정 또는 사용자에게 요청. 훅의 존재를 실제 차단으로 간주하지 않고 도구별 입력·차단 검사를 확인한다.
- 문서·주석·커밋 메시지·UI 문구에 em-dash, 유니코드 화살표, 원문자, 이모지를 쓰지 않는다 (`docs/writing-guide.md` 원칙 8). 예외는 `AGENTS.md` 끝 Next.js 관리 블록뿐.
- 사용자는 자바 배경이다. 대화 설명과 코드 주석에는 자바 비유를 곁들여도 좋다. 하지만 **레슨(글, 장면, 퀴즈)에는 자바나 특정 언어, 프레임워크를 넣지 않고 개념으로 설명한다**(사용자 지시 2026-12-21, `docs/writing-guide.md` 레슨 글 9). 언어와 프레임워크는 나중에 따로 주제로 넣는다.
- 규칙이 미확정이면 이 파일에 `<!-- TODO -->` 로 남기고, 확정되는 순간 채운다.

## 이 프로젝트가 뭔가

본인(이성현)이 CS 지식을 공부하려고 만드는 개인 학습 아카이브. 운영체제, 네트워크, 자료구조와 알고리즘,
데이터베이스 개념을 레슨 글로 읽고, 값이 한 단계씩 바뀌는 애니메이션을 넘겨 보고, 퀴즈로 확인한다.
algomaster.io 의 단계 재생 방식만 참고하고 내용은 모두 직접 만든다. 로그인과 저장이 없는 정적 사이트이고
로컬에서는 Docker 의 작업 컨테이너가 http://localhost:8084 에 띄우고, 운영 주소는 Vercel 의 https://sh-cs-archive.coolmarvel.com 이다(https://sh-cs-archive.vercel.app 도 같은 배포). 상세는 `docs/brief.md`, 스택 근거는 `docs/adr/0002-stack.md`.

## 문서 인덱스 (docs/)

| 파일 | 용도 |
|---|---|
| `docs/writing-guide.md` | **문서 지배 규칙** (SSOT·frontmatter·코드 1:1 대조). 문서 쓰기 전 필독 |
| `docs/brief.md` | 프로젝트 **왜/무엇 SSOT**: 킥오프 산출물 |
| `docs/current-state.md` | 짧은 현재 인수인계. 과거 전체 로그 대신 우선 읽기 |
| `docs/agent-workflow.md` | 역할, 위임, 검증 명령, 보호 장치 적용 상태, 포트 |
| `docs/domain-contract.md` | 레슨 내용 규칙(출처, 확인 상태)과 재생기 동작, 수용 예시 |
| `docs/session-log.md` | 세션별 진행 이력. **"언제 무슨 일" SSOT** (최신이 위) |
| `docs/todo.md` | 미해결·향후 작업만 (P1~P4). 완료분은 session-log 로 |
| `docs/changelog.md` | 릴리스 단위 사람용 요약 |
| `docs/adr/*.md` | 구조적 결정 기록 - 0001 하네스, 0002 스택·저장·디자인, 0003 언어 경로, 0004 묶음 페이지, 0005 줄바꿈, 0006 역슬래시 글리프, 0007 쪽 목차, 0008 좁은 장면 배치, 0009 터치 크기, 0010 단계 주소, 0011 재생기 전체 화면, 0012 목차 기본 펼침, 0013 Vercel 배포, 0014 정지 장면(v1.79.1 에서 뺌), 0015 같은 크기의 무대와 장면 도구, 0016 큰 레슨 나누기, 0017 e2e 단일 스윕과 변경분 검증, 0018 윈도우에서 Docker 와 WSL 없이 검사하기(Docker 가 없는 PC 용), 0019 검색 색인을 파일 하나로, 0020 배포가 바뀌는 순간에 멈춘 화면을 저절로 되살리기, 0021 개발과 검사를 작업 컨테이너 안에서 돌리기, 0022 장면을 기성 아이콘과 새 도구로 다시 그리기, 0023 쪽을 가볍게(미리 받기, 목차 자료, 재생기), 0024 장면에 값을 직접 넣기, 0025 애니메이션 모음 |
| `docs/plans/*.md` | 앞으로 만들 것 - 0001 MVP(M1, v1.0, 로드맵), 0002 참고 사이트 관찰, 0003 콘텐츠 로드맵(자율 확장 순서), 0004 레슨 가독성과 다듬기 차례, 0005 큰 레슨 나누기와 새 장면(끝남), 0006 레슨에서 언어와 프레임워크 빼기(끝남), 0007 장면의 그림 품질 다시 세우기(끝남, v2.0.0) |
| `docs/guides/*.md` | 현재 구현된 동작·코드 위치 (기능별) - deploy(Vercel 운영, 로컬의 작업 컨테이너와 serve:out) |
| `docs/feedback-archive/` | 처리 완료한 사용자 피드백 보관소 |
| `DESIGN.md` | 디자인 계약. 1~16절 sh-classic, 17절 프로젝트 규칙 |

## 자주 쓰는 명령

```bash
# 작업 컨테이너 (ADR-0021). 아래 명령은 모두 이 안에서 돌린다: npm run docker:run -- npm run verify
npm run docker:up      # 컨테이너 켜기. 의존성을 맞추고 빌드한 것을 http://localhost:8084 에 띄운다
npm run docker:run -- <명령> # 컨테이너 안에서 명령 하나 (코어 넷, 메모리 4GB 까지)
npm run docker:down    # 컨테이너 내리기 (볼륨은 남는다)

npm run dev            # 개발 서버 http://localhost:3000 (AGENTS.md 끝 Next.js 관리 블록을 다시 쓴다)
npm run verify         # typecheck + lint + format:check + test + test:hooks + build (out/)
npm run verify:changed # verify + e2e:changed. 레슨·장면 묶음 작업용 (ADR-0017)
npm run verify:full    # verify + e2e 전체. 공용 UI·CSS·부품 변경 또는 전체 회귀 점검
bash scripts/light.sh <명령> # Docker 가 없는 PC 에서 무거운 명령을 감싼다: 코어 3개, 낮은 우선순위, 리눅스에서는 메모리 3GB 까지 (ADR-0018)
npm run serve:out      # 빌드한 것을 http://localhost:8084 에 띄운다. 작업 컨테이너가 켜질 때 저절로 돌린다. nginx.conf 와 같은 규칙
npm run scenes -- sheet <slug>  # 장면의 모든 단계를 한 장에 (사이트를 빌드하지 않는다. 그림은 .scenes/, --view=both --lang=en --zoom=0.7)
npm run scenes -- film <slug>:0:3 # 시나리오 0의 3단계에서 4단계로 넘어가는 동안의 연속 사진
npm run scenes -- audit [slug] # 그림 검사만. 없으면 모든 장면(1분 안팎). 겹침, 묻힌 화살표, 틈, 가운데 (ADR-0022)
npm run deploy:site    # 예비 경로: CLI 로 Vercel 운영 배포 (평소에는 main 푸시가 배포, ADR-0013)
npm run e2e:changed    # 변경된 레슨·묶음·장면 + 공용 스모크 + 전체 HTML 정적 검사 (공용 코드 변경 시 자동 full, ADR-0017)
npm run e2e            # 전체 Playwright desktop(1440x900) + mobile(Pixel 7), E2E_BASE_URL 기본 http://localhost:8084
npm run format         # Prettier 쓰기 (md, mdx 는 제외)
npx playwright install chromium   # Docker 가 없는 PC 에서 @playwright/test 버전을 바꾼 뒤. 컨테이너는 deploy/dev.Dockerfile 의 태그를 같은 판으로
```

## 코드 지도 (수정 시 어디를 보나)

```
src/
├── app/
│   ├── (ko)/layout.tsx                 # 한국어 루트 레이아웃 (html lang=ko, 주소 접두사 없음)
│   ├── (ko)/page.tsx, (ko)/learn/[topic]/page.tsx(주제), (ko)/learn/[topic]/[...path]/page.tsx(레슨 또는 묶음)   # 얇은 route: 공용 부품에 locale 만 넘긴다
│   ├── (en)/layout.tsx                 # 영어 루트 레이아웃 (html lang=en)
│   ├── (en)/en/page.tsx, (en)/en/learn/[topic]/page.tsx, (en)/en/learn/[topic]/[...path]/page.tsx
│   ├── (ko)/gallery/, (en)/en/gallery/  # 애니메이션 모음: page.tsx(재생 목록 표), [topic]/page.tsx(재생기와 재생 목록, ?scene=<장면>, ADR-0025)
│   ├── icon.svg, favicon.ico, apple-icon.png   # 탭 아이콘. 원본은 icon.svg, 나머지는 scripts/make-icons.mjs 가 만든다 (DESIGN.md 17.11)
│   ├── search/[file]/route.ts          # 검색 색인 파일 /search/ko.json, /search/en.json (빌드 때 만든다, ADR-0019)
│   ├── global-not-found.tsx            # 두 언어 404 (out/404.html, 실험 기능 experimental.globalNotFound)
│   ├── global-error.tsx                # 화면 스크립트가 멈췄을 때의 두 언어 안내 (ADR-0020)
│   └── globals.css                     # 토큰·부품 CSS import + 프로젝트 화면 규칙 (DESIGN.md 17절)
├── components/
│   ├── pages/                          # RootDocument(html 골격), NoticeDocument(404 와 오류 화면), HomePage, LearnPage(주소 해석: 레슨 또는 묶음), LessonPage(MDX 동적 import, 이전/다음), SectionPage(주제, 묶음 표), GalleryHomePage, GalleryTopicPage(애니메이션 모음), CatalogTable(레슨 표와 재생 목록 표 공용), Crumbs(갈피)
│   ├── gallery/gallery.tsx             # 모음의 주제 쪽: 주소를 읽어 장면을 갈아 끼우고, 끝까지 재생하면 다음 것으로 (ADR-0025)
│   ├── quiet-link.tsx                  # 마우스를 올리거나 초점이 갈 때만 미리 받는 링크. 목차, 표, 갈피처럼 링크가 많은 곳 (ADR-0023)
│   ├── player/                         # StepPlayer(조작 줄, 상태 줄, 키보드, 주소 복사, 전체 화면, 화면 밖이면 기다림), step-link-dom(단계 주소 적용), input-form(직접 입력 줄, ADR-0024), playlist(모음과의 약속: 다음으로 넘기기, 재생 중이었나와 속도와 초점 이어받기, ADR-0025), 아이콘
│   ├── shell/                          # AppShell(메뉴바, 상태 줄), SiteNav(검색칸 + 여러 단계 목차 트리, 검색 색인은 검색칸에 들어갈 때 받음, 주제만 펼치고 지금 길을 펼침, 좁은 화면 서랍. site-nav-ko, site-nav-en 이 언어의 목차 자료를 붙인다), NavSplitter(목차 폭 끌기), LanguageSwitch(보던 시나리오, 단계, 장면도 옮긴다)
│   ├── stage/                          # 장면 도구(ADR-0015, 0022): scene(장면 하나를 만드는 함수), stage(무대: 선 잇기, 나타남과 사라짐), geometry(자리 셈), actors(상자, 선, 구역, 눈금), devices + art(장비 그림), boards(표, 카드), 배치 부품 lineup, rooms, places, cards, cells, chips, timeline, seats, ladder, waterfall, bars, tone(색의 뜻), motion(시간), letters(글자 폭 표)
│   ├── quiz/quiz.tsx                   # 확인 퀴즈 (데이터는 레슨 옆 <slug>.quiz.ts)
│   └── mdx/                            # code-block(Shiki, 빌드 시 HTML), external-link(바깥 링크: 글자 + 사이트 칩 + 새 탭), lesson-table(표, "A -> B" 열 정렬), step-link(글 안의 단계 링크 [5단계](?s=1&step=5#anim-1), ADR-0010)
├── content/
│   ├── catalog-model.ts                # 목록의 형과 group(), lesson(). group 의 5번째 인자 legacy 는 나누기 전 레슨과 묶음에서 뺀 레슨의 slug(하나 또는 여럿, 옛 주소가 묶음 쪽을 보여 준다, ADR-0016)
│   ├── <topic>/<이름>.group.ts         # 큰 레슨을 나눈 묶음 하나. catalog.ts 가 가져온다
│   ├── catalog.ts                      # 레슨 목록 SSOT. 주제 > 묶음(여러 단계) > 레슨 트리, 두 언어 제목·요약·검색 키워드, published/planned. 레슨 주소는 묶음과 무관하게 평평, 주제와 묶음 페이지는 /learn/<주제>/<묶음>/ (ADR-0004)
│   ├── catalog.test.ts                 # 목록과 언어별 MDX 파일 1:1 검사
│   ├── gallery.ts                      # 애니메이션 모음의 재생 목록을 catalog 에서 뽑는다. TYPED_SCENES 는 직접 입력이 있는 장면 (gallery.test.ts 가 견준다)
│   ├── nav-nodes.ts, nav-ko.static.ts, nav-en.static.ts   # 왼쪽 목차의 자료. *.static.ts 는 빌드할 때 한 번 셈해 결과만 남는다 (scripts/at-build.cjs, ADR-0023)
│   ├── outline.ts                      # 빌드 때 MDX 에서 절 제목(##, ###) 추출 -> 검색 색인
│   ├── quiz.test.ts                    # 모든 <slug>.quiz.ts 형식 검사
│   ├── readability.test.ts             # 문단 길이 검사 (모든 레슨, ko 260자, en 520자). marks.test.ts 는 풀리지 않는 굵게 표시와 취소선
│   └── <topic>/<slug>.<ko|en>.mdx      # 레슨 본문 (frontmatter 없음, h2 부터) + <slug>.quiz.ts
├── lib/
│   ├── i18n/                           # config(언어, 주소 변환), messages(화면 틀 문구 ko/en), locale-context(useLocale, useMessages)
│   ├── home-table.ts                   # 레슨 표와 재생 목록 표의 줄 합치기(주제, 단원 rowspan)
│   ├── search.ts                       # 목차 검색 (정규화: 공백·대소문자·하이픈 무시, 제목 > 키워드 > 절 > 요약). search-docs.ts 는 색인 파일 받기 (ADR-0019)
│   ├── recover-files.ts                # 화면 파일을 못 받으면 다시 받아 쪽을 한 번 다시 여는 <head> 스크립트 (ADR-0020)
│   ├── heading.ts                      # 절 제목 앵커 id 규칙 (MDX h2/h3 와 outline 이 함께 쓴다)
│   ├── keep-words.tsx                  # 줄바꿈 다듬기: 하이픈, 슬래시, 괄호가 든 짧은 조각을 span.nobr 로 (ADR-0005)
│   ├── quiz.ts                         # 퀴즈 채점, 문항 데이터 검사
│   ├── bytes.ts, ipv4.ts               # 장면이 함께 쓰는 셈: 16진수, 비트, UTF-8 바이트, 유니코드 번호 / IPv4 주소
│   ├── nav-width.ts                    # 목차 폭 범위 (상한 = 창 폭 - 본문 열 폭, 200~480)
│   ├── nav-tree.ts                     # 목차 펼침 규칙 (주제만 펼침, 지금 길 펼침, 누른 상자 기억, ADR-0012)
│   └── player/player.ts                # Frame<S>, 재생 상태 reducer (순수 함수, 자바의 상태 머신 클래스 역할). step-link.ts 는 단계 주소 해석과 조립 (ADR-0010), input.ts 는 직접 입력의 칸(numbers, number, sceneInput), typed.ts 는 시험이 넣어 보는 값 (ADR-0024)
│   ├── josa.ts                         # 숫자가 든 문장의 말: josa(7, "을", "를") = "7 을", times(1) = "한 번", plural(1, "swap") = "1 swap". 값으로 만드는 단계 설명이 쓴다
├── animations/<slug>/                  # frames.ts(scenarios, describe, 있으면 input) + frames.test.ts + scene.tsx(export default scene(...))
├── animations/registry.tsx             # 장면 목록. 레슨 글의 <Scene of="slug" /> 가 여기서 제 장면의 파일 하나만 받는다. 빠뜨리면 registry.test.ts 가 알린다 (ADR-0022)
├── animations/scenes.test.ts           # 모든 장면의 공통 규칙(단계 수, 설명 길이, 두 언어)
├── animations/scene-keys.test.tsx      # 한 단계 안에서 같은 key 를 쓰는 물건이 없는지 (겹치면 단계를 넘길 때 앞의 물건이 남는다), 선과 길이 앞 단계에서 이어지는지, 영어 화면에 한글이 없는지, 풀리지 않은 글자 틀이 보이지 않는지
└── mdx-components.tsx                  # MDX 요소 대응: pre -> CodeBlock, table -> sh-table, h2/h3 -> 앵커 id, Scene -> 장면
e2e/scope.ts                            # e2e 실행 범위 결정(full / changed, 공용 코드 변경 시 자동 full, ADR-0017)
e2e/stage.spec.ts                       # 모든 장면의 그림 검사. 사이트가 아니라 시험대(포트 8085)에서 잰다. e2e/test.ts 는 함께 쓰는 test
e2e/smoke.spec.ts                       # Playwright 시나리오와 모든 쪽 훑기 (스크린샷 test-results/screens/)
public/licenses/                        # 장면의 아이콘과 글꼴의 라이선스 원문. 사이트와 함께 나간다
docker-compose.yml, deploy/             # 작업 컨테이너 dev(dev.Dockerfile, dev-start.sh, ADR-0021), 평소에 끄는 nginx 이미지 web(web.Dockerfile, nginx.conf)
design-tokens/, sh-ds.json              # sh-design-system 산출물. 직접 고치지 않는다
scripts/make-icons.mjs                  # icon.svg -> favicon.ico, apple-icon.png
scripts/serve-out.mjs, light.sh         # 빌드한 것을 8084 에 띄우기(컨테이너도 씀), Docker 없는 PC 에서 낮은 우선순위로 돌리기 (ADR-0018)
scripts/scenes/                         # 장면의 시험대 (ADR-0022): bench(장면만 묶어 띄움), page(쪽 안의 코드), audit(그림 검사의 규칙), cli(npm run scenes)
scripts/at-build.cjs                    # *.static.ts 를 빌드할 때 셈하는 로더 (ADR-0023)
scripts/make-stage-fonts.py             # 장면 글꼴 만들기. 한 번 만들어 커밋해 두었다 (src/app/fonts/)
scripts/hooks/                          # env-guard, git-add-guard, format, test-hooks
```

**새 레슨 추가**

1. `src/content/catalog.ts` 에 항목 추가 (slug 는 영어 kebab-case, 두 언어 제목·요약·키워드, 쓰는 동안 `planned`)
2. 레슨 내용 규칙을 `docs/domain-contract.md` 에 출처와 함께 적고 원문 대조(checked). 쓴 에이전트가 아닌 다른 에이전트가 출처를 다시 받아 재대조하고, 짚은 곳을 고친 뒤 확인자 칸에 결과를 적고 confirmed
3. `src/content/<topic>/<slug>.ko.mdx` 와 `.en.mdx` 작성 (글 짜임은 `docs/writing-guide.md` "레슨 글": 질문 하나, 한눈에 보기, 애니메이션 먼저, 짧은 개념 절. 제목과 요약은 catalog 가 그린다. 본문은 h2 부터. 절 제목은 자동으로 검색에 잡힌다)
4. 애니메이션이 있으면 아래 순서, 퀴즈는 M1 퀴즈 부품 이후
5. `published` 로 바꾸고 e2e 시나리오 1개 추가 -> `npm run verify:full` -> 챕터(레슨) 하나마다 커밋, 푸시

**새 애니메이션 추가** (본보기 `src/animations/nat-translation/`, 규칙 `docs/writing-guide.md` "장면", `DESIGN.md` 17.4)

1. `src/animations/<slug>/frames.ts`: 상태 타입 + `scenarios(locale): Scenario<State>[]` + `describe(state): string`(상태를 말로 옮긴 글, 시험만 쓴다). 알고리즘을 실제로 돌리며 단계마다 push. 단계 설명은 locale 별 문구로(한국어 60자, 영어 115자까지)
2. `frames.test.ts`: 값과 경계. 단계 수, 설명 길이, 금지 글자는 `scenes.test.ts` 가 저절로 본다
3. `scene.tsx` ("use client"): `export default scene({ ko, en }, { scenarios }, (state, view, ko) => ...)`. 배치가 같으면 배치 부품(`Lineup`, `Rooms`, `Places`, `Cards`, `Cells`, `Timeline`, `Seats`, `Ladder`, `Waterfall`, `Bars`)에 값만 넘기고, 아니면 물건을 직접 놓는다. 같은 물건은 같은 `key`. CSS, 색 값, 무대 크기를 새로 만들지 않는다
4. `src/animations/registry.tsx` 에 한 줄을 더하고, MDX 두 편에 import 없이 `<Scene of="<slug>" />` 를 쓴다. `npm run scenes -- sheet <slug> --view=both` 로 모든 단계를 보고 `audit <slug>` 로 잰다
5. 규칙대로 도는 알고리즘이면 직접 입력도 붙인다(ADR-0024, 본보기 `src/animations/insertion-sort/`): `frames.ts` 에서 `input = sceneInput({ fields, samples, frames })` 를 내보내고 `scene(..., { scenarios, input }, ...)` 로 넘긴다. `src/content/gallery.ts` 의 `TYPED_SCENES` 에 이름을 더한다. `frames.test.ts` 는 `typed(input)` 로 답을 따로 셈해 견준다. 레슨 글에 넣어 볼 값 둘을 링크로, 사용법 레슨의 목록에 한 줄

**어기면 재발하는 함정**

- `@next/mdx` 는 frontmatter 를 지원하지 않는다. 레슨 메타데이터는 `catalog.ts` 에만 둔다.
- 루트 레이아웃이 언어별로 둘이다. 새 페이지는 `(ko)` 와 `(en)/en` 양쪽에 route 파일을 두고 내용은 `components/pages/` 공용 부품으로 (ADR-0003). `app/layout.tsx`, `app/not-found.tsx` 를 다시 만들지 않는다.
- 함수가 든 문구 객체(messages)는 서버에서 클라이언트 부품 props 로 넘길 수 없다. 클라이언트는 `useMessages()` 로 직접 읽는다.
- 레이아웃에서 클라이언트 부품에 넘긴 props 는 **모든 쪽의 HTML 에 통째로** 적힌다. 레슨 수만큼 커지는 자료(검색 색인, 목차)는 넘기지 말고 파일로 내보내 받거나(ADR-0019. 색인을 넘기던 때 한 쪽이 432KB, 전체가 324MB 였다) `*.static.ts` 모듈로 만들어 부품이 직접 가져온다(ADR-0023).
- 클라이언트 부품은 `src/content/catalog.ts` 와 `gallery.ts` 를 값으로 가져오지 않는다(형만). 레슨 556편의 두 언어 글이 통째로 묶인다. 서버 부품이 그 쪽에 쓸 것만 골라 props 로 넘긴다(ADR-0025).
- 쪽 제목을 브라우저에서 바꿔야 하면 `document.title` 을 한 번 적는 것으로는 남지 않는다. Next 가 화면이 뜬 뒤에 `<title>` 을 다시 쓴다(`gallery.tsx` 의 `useTabTitle`).
- `next/link` 는 화면에 보이는 링크의 쪽을 모두 미리 받는다. 링크가 여럿인 곳에는 `QuietLink` 를 쓴다. 레슨 한 쪽을 열 때 요청 133개 가운데 115개가 이것이던 때가 있었다(ADR-0023).
- 화면 틀은 100dvh 이고 본문 칸만 스크롤한다. `position: absolute` 요소(예: `.sr-only`)는 반드시 기준 상자(position: relative) 안에 둔다. 아니면 페이지 전체 기준으로 놓여 문서가 세로로 늘어난다(2026-12-15 바깥 링크 사고, e2e 가 검사).
- 레슨 출처는 날것 주소 대신 `[글자](주소)` 로 쓴다. MDX 의 바깥 링크는 자동으로 사이트 칩 + 새 탭이 된다.
- Turbopack 에서는 remark/rehype 플러그인을 문자열 이름으로만 넘길 수 있다 (`next.config.ts`).
- `vercel.json` 의 `headers` 는 상태 코드를 가리지 않아 404 에도 붙는다. `/_next/static/` 에 `immutable` 이나 긴 `max-age` 를 적지 않는다(Next 의 `supportsImmutableAssets` 도 켜지 않는다. 로컬 빌드와 e2e 는 통과하고 Vercel 배포만 실패한다, v2.0.0, ADR-0023). 배포가 바뀌는 순간의 404 를 브라우저가 1년 기억해, 모든 쪽이 강력 새로고침 전까지 열리지 않았다(v1.77.1, ADR-0020. `recover-files.test.ts` 가 막는다).
- 쪽이 200 이라고 열리는 것이 아니다. 접근이 안 된다는 피드백은 `curl` 이 아니라 브라우저(Playwright)로 확인한다.
- `output: "export"`: cookies, headers, rewrites, redirects, Server Actions, ISR, 이미지 최적화를 쓸 수 없다. 새 동적 경로는 `generateStaticParams` + `dynamicParams = false`.
- 레슨 글 CSS 는 class 없는 요소에만 걸린다. MDX 에 넣는 부품은 class 를 가진 요소로 만든다 (킥오프 때 코드 줄과 단계 설명에 글 여백이 샌 사고).
- 단계 링크 `[n단계](?s=X&step=n#anim-k)`: `s` 는 시나리오 단추 차례로 0부터, `step` 은 진행 막대 값(0부터, "단계 n / N" 의 n), `#anim-k` 는 1부터. 직접 입력은 시나리오 다음 번호이고 값은 `&v=9+1+8`(칸마다 하나). 포크의 프레임 기록은 1부터 번호를 매기기도 하니 진행 막대 값으로 대조한다(v0.44.0 사고). e2e 가 범위를, `links.test.ts` 가 두 언어의 차례를 검사한다.
- 사용자가 같은 PC 에서 일한다(요청 2026-12-17). 빌드, 시험, 개발 서버는 작업 컨테이너 안에서(코어 넷까지, ADR-0021) 한 번에 하나만 돌리고, 브라우저는 3개까지(`E2E_WORKERS`), 개발 서버를 띄우는 에이전트는 한 번에 하나만.
- `npm run verify:full` 이 도는 동안 다른 `npx playwright test` 를 돌리지 않는다. 새 실행이 `test-results/` 를 비워 돌던 실행의 추적 파일이 사라지고 엉뚱한 시험이 ENOENT 로 실패한다(v0.45.0). 한 시험만 보려면 전체 실행 전후에.
- `verify:full` 이 도는 동안 `src/content` 의 MDX 를 더하거나 지우지 않는다. `e2e/stage.spec.ts` 는 일꾼을 다시 띄울 때 MDX 를 다시 훑어 장면 목록을 만들므로, 실행 중에 레슨 파일이 바뀌면 시험 목록이 어긋나 남은 시험이 0ms 로 실패한다(v1.25.0). 글자만 고치는 것은 괜찮다(빌드한 것을 보므로). 도는 동안 다시 빌드하지도 않는다. 같은 `out/site` 를 갈아 끼운다.
- 굵게 금지: 400 넘는 font-weight 를 쓰지 않는다. e2e 가 페이지 전체를 검사한다.
- 줄바꿈: sh-classic 의 `overflow-wrap: anywhere` 를 되살리지 않는다(표 칸에서 단어가 갈라진다). 글자를 그리는 새 부품은 `keepText`/`keepWords` 를 거친다. 영문, 코드 뒤 띄어 쓴 조사도 이 함수가 줄바꿈 없는 공백으로 붙인다(e2e CASE-028). e2e 가 모든 페이지에서 갈라진 조각을 찾는다(ADR-0005).
- 언어 표시 없는 코드 블록은 `pre.code-block--plain` 하나로 그려진다. `.code-block pre` 규칙만 고치면 이 블록에 안 걸린다.
- Tailwind preflight 가 링크 색과 밑줄을 지운다. 링크 스타일은 `globals.css` 에서 명시한다.
- `next dev` 는 `AGENTS.md` 끝 관리 블록을 다시 쓴다. 지우지 말고 바뀌면 그대로 커밋한다.
- oh-my-design `install-skills --all` 은 `.claude/settings.json` 을 덮어써 Remote Control 차단 키를 지운다. 스킬은 `--skills <이름> --skills-only` 로만 더한다.
- nginx 이미지(`web`, 평소에는 끔)는 컨테이너 안 포트 80 에서 돈다. `absolute_redirect off` 를 지우면 끝 슬래시 리다이렉트가 호스트 포트(8084)를 잃는다.
- 작업 컨테이너에서 저장소는 `/repo` 다. `/app` 에 연결하면 Next 의 린트 규칙이 모든 파일을 `app/` 폴더로 안다. 빌드 결과는 `out/site` 에 생긴다(볼륨인 `out/` 은 지울 수 없어 `next build` 가 EBUSY 로 멈춘다, ADR-0021).

## 디자인 시스템 (sh-design-system + oh-my-design)

디자인 레퍼런스: **sh-design-system v0.1.3 `sh-classic`, classic 라이트 테마**. 다른 브랜드 차용 없음.
사용자 결정(2026-12-15): 기본 글꼴 맑은 고딕, **굵게 쓰지 않음**. 움직임은 재생기 무대 안에서만.
디자인 계약은 루트 **`DESIGN.md`** (프로젝트 소유, 커밋 대상). 1~16절은 sh-classic 원문, 17절이 프로젝트 규칙이다.
색·간격·컴포넌트 구조는 여기서만 정하고 코드에 임의 값을 넣지 않는다.

아래 명령은 해당 번들이 설치되고 에이전트가 지원할 때의 연결부다. 미지원 도구는
`DESIGN.md`의 같은 수용 기준을 직접 검사하고 대체 검증과 미검증 항목을 기록한다.
oh-my-design 은 스킬 3개만 설치했다(`omd-apply`, `omd-slop-audit`, `omd-feel`, 이유는 ADR-0002). `/omd:harness`, `/omd:init` 은 없다.

| 상황 | 쓰는 명령 |
|---|---|
| 새 화면·부품 만들기, 기존 UI 손보기 | `/omd:apply` 로 `DESIGN.md`(17절 포함) 기준 구현 |
| UI 작업 마무리 전 | `/omd:slop-audit` + `/omd:feel`, 그리고 Playwright 두 뷰포트 스크린샷 직접 확인 |
| 토큰 갱신 | `npx -y github:coolmarvel/sh-design-system update` 후 DESIGN.md 17절이 남아 있는지 확인, `npm run verify:full` |
| 프로젝트 디자인 규칙 바꾸기 | `DESIGN.md` 17절 수정 + 이유를 `docs/adr/` 에 기록 |

## 하네스 (Harness Engineering)

지시문을 실제 권한과 검사로 연결한다. 도입 근거: `docs/adr/0001-harness-engineering.md`.
시드의 보호 훅은 stdin 입력 결함이 있어 킥오프에서 stdin JSON 을 읽도록 다시 작성하고 합성 입력 회귀 검사를 더했다.
실제 Claude Code 세션에서 차단되는 것을 관찰한 기록은 아직 없다. Claude 훅은 Codex/Cursor 에 적용되지 않는다.
실제 적용 상태는 `docs/agent-workflow.md` "보호 장치 적용 상태".

| 축 | 내용 |
|---|---|
| Hooks (`scripts/hooks/`) | `env-guard.sh`(.env 수정 차단) · `git-add-guard.sh`(넓은 staging, .env staging 차단): PreToolUse, stdin JSON, 종료 코드 2 = 차단 · `format.sh`: PostToolUse Prettier · 회귀 검사 `npm run test:hooks` (합성 입력 31건) |
| Settings (`.claude/settings.json`) | Remote Control 차단 키 + 훅 연결(timeout 초 단위). 설치 버전의 지원 여부 확인 필요. 모든 외부 전송·서버 보존 방지를 보증하지 않음 |
| Commands (`.claude/commands/`) | `/review-security` · `/deploy-check` |
| MCP (`.mcp.json`) | `context7`(라이브러리 문서) · `playwright`(브라우저 QA) |
| Skills (`.claude/skills/`) | oh-my-design-cli 2.0.6 의 `omd-apply`, `omd-slop-audit`, `omd-feel` |
