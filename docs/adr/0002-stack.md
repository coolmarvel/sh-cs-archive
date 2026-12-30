---
title: ADR-0002 스택, 저장, 디자인 결정
created: 2026-12-15
updated: 2026-12-15
status: accepted
---

# ADR-0002: Next.js 정적 내보내기 + MDX + sh-design-system

## 상태

Accepted (2026-12-15, 킥오프 위저드에서 사용자 선택)

## 맥락

브리프의 핵심은 글(레슨), 상태가 바뀌는 단계 애니메이션, 퀴즈다. 로그인과 저장이 없고 로컬 Docker 로 연다. 사용자는 자바 배경이며 본인 디자인 시스템(sh-design-system)을 쓰기로 했다.

## 결정

| 항목 | 선택 | 킥오프 시점 버전 |
|---|---|---|
| 언어 | TypeScript (스캐폴드 기본 5.x 유지) | 5.9.3 |
| 프레임워크 | Next.js App Router, `output: "export"` 정적 내보내기, Turbopack | 16.5.1 |
| UI 런타임 | React | 19.3.1 |
| 레슨 본문 | MDX (`@next/mdx`, `remark-gfm`) | 16.5.1, 4.0.1 |
| 애니메이션 | SVG + Motion, 무대 안에서만 (v2.0.0 에서 Motion 을 빼고 CSS 전환과 Web Animations 로 바꿈, ADR-0022) | motion 15.0.2 |
| 코드 강조 | Shiki, 빌드할 때 정적 HTML 로 | 4.6.1 |
| 스타일 | sh-design-system 토큰과 부품 CSS, Tailwind 4 는 토큰 브리지 | sh-ds 0.1.3, tailwindcss 4.3.3 |
| 테스트 | Vitest(단위), Playwright(e2e, 데스크톱 1440x900 + Pixel 7) | 5.1.2, 1.66.0 |
| 품질 | ESLint(eslint-config-next), Prettier | 10.17.0, 3.10.3 |
| 패키지 매니저 | npm (Node 24) | npm 11.11.0, Node 24.14.1 |
| 저장 | 없음: DB, 로그인, 브라우저 저장소 진도 저장 모두 없음 | - |
| 서빙 | Docker: node:24-slim 에서 빌드, nginx:1.29-alpine 이 `out/` 서빙, localhost:8084 | Docker 29.7.2, Compose 5.5.1 |

세부 결정:

1. **레슨 목록 SSOT 는 `src/content/catalog.ts`**. `@next/mdx` 는 frontmatter 를 지원하지 않으므로 제목, 요약, 공개 상태를 타입 있는 목록에 둔다. 본문은 `src/content/<주제>/<slug>.mdx`. 목록과 파일의 1:1 대응은 `src/content/catalog.test.ts` 가 검사한다.
2. **레슨 경로는 `/learn/[topic]/[lesson]/` 하나**. `generateStaticParams` 로 공개 레슨만 만들고 `dynamicParams = false` 로 나머지 주소는 404.
3. **애니메이션 = 프레임 스냅샷 배열**. 알고리즘을 실제로 실행하며 단계마다 `Frame<S> { state, caption, line? }` 를 남기고, 재생기(`src/lib/player/player.ts` 의 순수 reducer)는 위치만 옮긴다. 입력을 바꾸면 프레임을 다시 만든다. 카운터는 `단계 index / total-1` (시작 상태가 단계 0).
4. **Motion 은 무대 안에서만**, `MotionConfig reducedMotion="user"`. 메뉴, 목차, 툴팁, 화면 전환은 즉시 바뀐다.
5. **정적 내보내기 제약 수용**: `cacheComponents`, `partialPrefetching` 을 끈다. cookies, rewrites, redirects, headers, Server Actions, ISR, 기본 이미지 로더를 쓰지 않는다(`images.unoptimized`). `trailingSlash: true` 로 `경로/index.html` 을 만들고, nginx 는 `try_files $uri $uri/ $uri.html =404` 와 `absolute_redirect off`.
6. **Turbopack 에서 remark/rehype 플러그인은 문자열 이름**으로 넘긴다(`remarkPlugins: ["remark-gfm"]`).
7. **Tailwind 4 는 `@tailwindcss/turbopack` 로더**로 처리한다. PostCSS 설정 파일이 없다.
8. **빌드 이미지는 glibc(node:24-slim)**. `package-lock.json` 의 네이티브 패키지(Next SWC, Tailwind oxide, lightningcss)가 linux-x64-gnu 로 잡혀 있어 alpine(musl)에서는 빠질 수 있다.

## 디자인 결정

- **베이스**: sh-design-system v0.1.3 의 `sh-classic`, classic 라이트 테마. 설치 명령 `npx -y github:coolmarvel/sh-design-system init --platform css,tailwind4 --theme classic`. 결과물은 `DESIGN.md`, `design-tokens/`, `sh-ds.json`, `.claude/data/references/sh-classic/`.
- **사용자 결정 (2026-12-15)**: 기본 글꼴 맑은 고딕(토큰 기본값 그대로), **굵게를 쓰지 않는다**. `--sh-font-weight-semibold`, `--sh-font-weight-bold` 를 regular(400)로 덮고 `strong`, `b`, `th`, `legend` 를 400 으로 고정한다. 강조는 옅은 노란 바탕(`--sh-color-warning-subtle`). e2e 가 400 넘는 굵기를 검사한다.
- **애니메이션 예외**: sh-classic 8절은 이동 애니메이션을 금지하지만 이 제품의 핵심이 애니메이션이므로 재생기 무대(`.anim__stage`) 안에서만 허용한다. 화면 틀은 sh-classic 그대로 즉시 반응한다.
- 화면 규칙 상세(크기, 무대, 재생기 틀, 트랙바 확장)는 `DESIGN.md` 17절.
- **oh-my-design**: 전체 설치(`install-skills --all`)는 `.claude/settings.json` 을 다시 써서 Remote Control 차단 키를 지우고 훅 4개와 28MB 파일을 더한다(킥오프 때 임시 폴더에서 재현). 그래서 스킬 3개만 설치했다: `install-skills --agent claude-code --skills omd-apply,omd-slop-audit,omd-feel --skills-only` (oh-my-design-cli 2.0.6). settings.json 이 바뀌지 않은 것을 확인했다.

## 근거

- **Next.js + MDX (선택)**: 글과 React 부품(재생기, 퀴즈)을 한 파일에 섞을 수 있다. 정적 내보내기로 서버 없이 nginx 에 올린다. 참고 사이트도 같은 계열(Next.js, Tailwind, Radix, framer-motion)이라 단계 재생 패턴을 옮기기 쉽다.
- **Astro + MDX (대안)**: 정적 사이트에는 더 가볍지만 재생기와 퀴즈처럼 상태가 많은 부품은 결국 React 섬이 되어 두 모델을 오가야 한다.
- **Spring Boot + Thymeleaf (대안)**: 자바 배경에는 익숙하지만 서버가 필요 없는 정적 학습 사이트에는 런타임이 과하고, SVG 애니메이션은 어차피 브라우저 JS 로 짜야 한다.
- **저장 없음**: 사용자 결정. DB, 인증, 개인정보 처리가 필요 없다.
- **포트 8084**: 8080~8082 는 다른 서비스, 8083 은 sh-design-system 쇼케이스가 쓴다.

## 결과

- (+) 서버 런타임 없이 `out/` 만 서빙한다. 같은 산출물을 어디든 올릴 수 있다.
- (+) 애니메이션이 순수 함수(프레임 생성)와 순수 reducer 라서 Vitest 로 값과 단계 수를 검사할 수 있다.
- (-) 서버 기능(검색 API, 사용자별 저장)이 필요해지면 정적 내보내기를 다시 검토해야 한다.
- (-) `next dev` 는 `AGENTS.md` 끝의 관리 블록(`nextjs-agent-rules`, `nextjs-agent-upgrade`)을 다시 쓴다. 블록 안 영어 원문에 em-dash 가 있지만 도구가 생성하는 영역이라 특수기호 금지 규칙의 예외로 원문 그대로 둔다.
- (-) 굵게 없음은 sh-classic 의 "베이스 값을 화면 코드에서 덮지 않는다" 규칙의 예외다. sh-design-system 에 굵기 옵션(테마)이 생기면 `src/app/globals.css` 의 덮어쓰기를 지운다. 토큰을 갱신하면 e2e 로 다시 확인한다.
