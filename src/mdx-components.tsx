// @next/mdx 가 App Router 에서 요구하는 파일. 레슨 본문 전체에 적용할 부품 대응표.
// h2, h3 에는 검색 결과가 이동할 앵커 id 를 붙인다 (빌드 시 목차 추출과 같은 규칙, src/lib/heading.ts).
// 글자가 드는 요소는 keepWords 로 하이픈, 슬래시, 괄호가 든 짧은 조각이 두 줄로 갈라지지 않게 한다 (DESIGN.md 17.9).
import { isValidElement, type ReactNode } from "react";
import type { MDXComponents } from "mdx/types";
import { Scene } from "@/animations/registry";
import { CodeBlock } from "@/components/mdx/code-block";
import { ExternalLink } from "@/components/mdx/external-link";
import { LessonTable } from "@/components/mdx/lesson-table";
import { StepLink } from "@/components/mdx/step-link";
import { headingId, headingText } from "@/lib/heading";
import { keepWords } from "@/lib/keep-words";
import { isStepHref } from "@/lib/player/step-link";

/** 제목 안의 인라인 코드 같은 자식 요소까지 펼쳐 보이는 글자만 모은다 */
function nodeText(node: ReactNode): string {
  if (node === null || node === undefined || typeof node === "boolean") return "";
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(nodeText).join("");
  if (isValidElement<{ children?: ReactNode }>(node)) return nodeText(node.props.children);
  return "";
}

const components: MDXComponents = {
  // 장면: <Scene of="nat-translation" />. 그 쪽의 장면 파일만 받는다 (ADR-0022)
  Scene,
  pre: (props) => <CodeBlock {...props} />,
  table: ({ children }) => <LessonTable>{children}</LessonTable>,
  // http(s) 로 시작하는 바깥 링크와 같은 쪽 재생기의 단계 링크(?s=..&step=..#anim-k, ADR-0010)만 바꾸고,
  // 같은 사이트 안 링크와 #앵커는 그대로 둔다
  a: ({ href, children, ...rest }) =>
    href && /^https?:\/\//.test(href) ? (
      <ExternalLink href={href}>{keepWords(children)}</ExternalLink>
    ) : href && isStepHref(href) ? (
      <StepLink href={href}>{keepWords(children)}</StepLink>
    ) : (
      <a href={href} {...rest}>
        {keepWords(children)}
      </a>
    ),
  h2: ({ children }) => (
    <h2 id={headingId(headingText(nodeText(children)))}>{keepWords(children)}</h2>
  ),
  h3: ({ children }) => (
    <h3 id={headingId(headingText(nodeText(children)))}>{keepWords(children)}</h3>
  ),
  p: ({ children }) => <p>{keepWords(children)}</p>,
  li: ({ children }) => <li>{keepWords(children)}</li>,
  td: ({ children, ...rest }) => <td {...rest}>{keepWords(children)}</td>,
  th: ({ children, ...rest }) => <th {...rest}>{keepWords(children)}</th>,
  strong: ({ children }) => <strong>{keepWords(children)}</strong>,
  em: ({ children }) => <em>{keepWords(children)}</em>,
  // 코드 블록 안의 code 는 CodeBlock 이 props 를 직접 읽으므로 여기 결과는 인라인 코드에만 보인다
  code: ({ children, ...rest }) => <code {...rest}>{keepWords(children)}</code>,
};

export function useMDXComponents(): MDXComponents {
  return components;
}
