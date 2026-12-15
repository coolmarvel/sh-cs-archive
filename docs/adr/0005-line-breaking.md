---
title: ADR-0005 줄바꿈 규칙과 표 정렬
created: 2026-12-15
status: accepted
---

# ADR-0005: 단어를 가르지 않는 줄바꿈(overflow-wrap break-word + 짧은 조각 묶기) + "A -> B" 열 자동 정렬

## 상태

Accepted (2026-12-15, 사용자 피드백 `docs/feedback-archive/2026-12-15-line-breaks/`)

## 맥락

- 피드백: 창 폭을 바꾸면 표에서 `SMT` / `P`, `NetBIO` / `S` 처럼 단어가 가운데서 갈라진다. 단어든 문장이든 사람이 보기 좋게 줄을 바꾸고, 다시 생기지 않게 해 달라.
- 원인: sh-classic 이 `.sh-root` 에 `overflow-wrap: anywhere` 를 건다. anywhere 는 표 칸의 최소 폭(min-content)을 글자 한 자까지 줄여, 자동 표 배치가 단어보다 좁은 열을 만든다.
- 두 번째 원인: 브라우저는 하이픈, 슬래시, 괄호 앞뒤에서도 줄을 바꾼다. `6계층` / `(표현)`, `UTF-` / `8`, `/proc/` / `self/status` 처럼 한 덩어리로 읽어야 할 조각이 갈라진다. CSS 에는 이 글자들에서만 줄바꿈을 막는 속성이 없다.
- 페이지 14개를 창 폭 10가지(1920 ~ 360)로 재 보니 갈라진 단어가 220곳이었다.
- 피드백: 상태 전이 표 `New -> Ready`, `Running -> Terminated` 의 화살표가 세로로 맞지 않는다.

## 결정

1. 프로젝트 CSS 에서 `.sh-root { overflow-wrap: break-word }` 로 덮는다. break-word 는 넘칠 때만 가르고 최소 폭 계산에는 쓰지 않는다. `word-break: keep-all`(한국어 어절 단위)은 sh-classic 그대로.
2. 공백으로 나눈 조각 중 `- / \ ( ) [ ] { } |` 가 들어 있고 32단위(한글 2, 그 밖 1) 이하인 것은 `<span class="nobr">` 로 감싼다(`src/lib/keep-words.tsx`). MDX 의 p, li, td, th, a, strong, em, 인라인 code, h2, h3 와 퀴즈 문항, 재생기 단계 설명, 레슨 요약에 건다. 긴 조각은 그대로 두어 좁은 화면에서 넘치지 않는다.
3. 제목, 요약, 단계 설명, 표 머리는 `text-wrap: balance`, 본문 문단, 목록, 표 칸, 퀴즈는 `text-wrap: pretty`.
4. 표에서 모든 몸통 줄이 `A -> B` 인 열은 출발 | -> | 도착 세 칸으로 나누고(머리 칸 colspan 3) 사이 선을 감춘다(`src/components/mdx/lesson-table.tsx`). 세 칸은 `width: 1%` + nowrap 으로 글자 폭만 차지한다.
5. e2e 가 모든 페이지를 넓은 화면 1440, 1024, 820 과 휴대폰에서 열어, 담는 칸보다 짧은데 두 줄에 걸친 조각이 없음을 검사한다(CASE-025).

## 근거

- 대안: 칸마다 `white-space: nowrap`. 긴 설명 칸까지 한 줄이 되어 표가 넘친다. 첫 열만 nowrap 으로 하면 다음 표에서 또 생긴다.
- 대안: 줄바꿈 금지 문자(U+2060 WORD JOINER)를 글에 넣기. 복사하거나 찾기 할 때 보이지 않는 글자가 섞이고 인라인 코드를 붙여 넣으면 명령이 깨진다.
- 대안: remark/rehype 플러그인으로 빌드 때 감싸기. Turbopack 은 플러그인을 패키지 이름 문자열로만 받는다(`next.config.ts`). MDX 부품 대응표(서버 렌더)에서 감싸면 플러그인 없이 같은 결과를 얻고, 퀴즈와 재생기 같은 MDX 밖 글자도 같은 함수로 다룬다.
- 대안: 화살표 표를 MDX 에서 직접 세 열로 쓰기. 머리 칸이 어색하고 다음 레슨에서 잊는다. 표 부품이 알아서 나누면 규칙이 저절로 지켜진다.

## 결과

- 갈라진 단어 220곳 -> 0곳(같은 측정 스크립트). 단어보다 좁아질 수 없게 된 표는 휴대폰에서 표 칸 안에서 가로로 스크롤한다(예: 영어 OSI 표).
- 새 글 부품을 만들면 글자를 `keepText` 로 넘겨야 한다. 잊어도 e2e 가 잡는다.
- sh-classic 원래 값과 다른 덮어쓰기가 하나 늘었다(굵기, 글자 단계, overflow-wrap).
