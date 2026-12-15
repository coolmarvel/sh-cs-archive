---
title: ADR-0003 한국어 기본, 영어 전환 경로 구조
created: 2026-12-15
status: accepted
---

# ADR-0003: 언어별 루트 레이아웃(route group) + /en 접두사

## 상태

Accepted (2026-12-15, 사용자 요청 "한국어가 디폴트, 영어 전환도 가능하게")

## 맥락

- 한국어가 기본이고 앞으로도 그렇다. 영어 화면을 더한다.
- 정적 내보내기(`output: "export"`)라 미들웨어(proxy)로 언어를 고르거나 리다이렉트할 수 없다.
- `<html lang>` 이 언어마다 달라야 한다. 화면 읽기 프로그램 발음과 글꼴 선택이 lang 을 따른다.
- 레슨 메타데이터의 SSOT 는 `src/content/catalog.ts` 이고 MDX 는 frontmatter 를 지원하지 않는다.

## 결정

- 경로: 한국어 `/`, `/learn/<주제>/<레슨>/`. 영어 `/en/`, `/en/learn/<주제>/<레슨>/`.
- 구조: `src/app/(ko)/layout.tsx` 와 `src/app/(en)/layout.tsx` 두 루트 레이아웃(route group). 영어 페이지는 `(en)/en/` 아래. 화면 내용은 `src/components/pages/` 의 공용 부품에 locale 을 넘겨 그린다.
- 404: 루트 레이아웃이 둘이라 `app/not-found.tsx` 를 공통으로 둘 수 없어 `app/global-not-found.tsx` 를 쓴다. Next.js 16.5 의 실험 기능이며 `experimental.globalNotFound` 로 켠다. 빌드가 `out/404.html` 을 만드는 것을 확인했다.
- 문구: 화면 틀은 `src/lib/i18n/messages.ts`(영어 타입을 한국어 객체에서 끌어내 키 누락을 컴파일 시 잡는다). 레슨 본문은 `<slug>.ko.mdx`, `<slug>.en.mdx`. catalog 의 제목, 요약, 키워드는 `{ ko, en }` 객체. 애니메이션 단계 설명은 프레임 생성 함수의 locale 인자.
- 언어 전환: 메뉴바 링크가 같은 페이지의 다른 언어 주소로 간다(`switchLocalePath`). 루트 레이아웃이 바뀌므로 전체 다시 불러오기이고, 그래서 `Link` 대신 `a` 를 쓴다.
- 클라이언트 부품은 `LocaleProvider` 문맥에서 언어 값만 받고 문구는 직접 가져온다(함수가 든 문구 객체는 서버에서 클라이언트로 넘길 수 없다).

## 근거

| 대안 | 장점 | 단점 |
|---|---|---|
| `app/[lang]/` 동적 세그먼트 | 문서의 기본 예시 | 한국어도 `/ko/` 접두사가 붙는다. 기본 언어를 접두사 없이 두려면 리다이렉트가 필요한데 정적 내보내기에서 불가 |
| 루트 레이아웃 하나 + 클라이언트에서 lang 바꾸기 | 경로가 단순 | 정적 HTML 의 lang 이 늘 ko 로 남는다. 영어 본문이 초기 HTML 에 없다 |
| **route group 루트 레이아웃 둘 (선택)** | 기본 언어 접두사 없음, 언어마다 정적 HTML 과 lang 이 맞다 | 404 를 실험 기능(global-not-found)으로 만든다. 언어 사이 이동은 전체 다시 불러오기 |

## 결과

- 페이지를 더할 때 `(ko)` 와 `(en)/en` 양쪽에 얇은 route 파일을 둔다. 내용은 공용 부품 하나.
- 레슨을 공개하려면 두 언어 MDX 가 모두 있어야 한다. `catalog.test.ts` 가 검사한다.
- global-not-found 가 정식 기능이 되거나 바뀌면 이 ADR 을 다시 본다. 실험 플래그를 끄면 404 가 Next 기본 화면으로 돌아간다.
