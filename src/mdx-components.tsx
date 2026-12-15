// @next/mdx 가 App Router 에서 요구하는 파일. 레슨 본문 전체에 적용할 부품 대응표.
// h2, h3 에는 검색 결과가 이동할 앵커 id 를 붙인다 (빌드 시 목차 추출과 같은 규칙, src/lib/heading.ts).
import { isValidElement, type ReactNode } from "react";
import type { MDXComponents } from "mdx/types";
import { CodeBlock } from "@/components/mdx/code-block";
import { headingId, headingText } from "@/lib/heading";

/** 제목 안의 인라인 코드 같은 자식 요소까지 펼쳐 보이는 글자만 모은다 */
function nodeText(node: ReactNode): string {
  if (node === null || node === undefined || typeof node === "boolean") return "";
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(nodeText).join("");
  if (isValidElement<{ children?: ReactNode }>(node)) return nodeText(node.props.children);
  return "";
}

const components: MDXComponents = {
  pre: (props) => <CodeBlock {...props} />,
  table: (props) => (
    <div className="lesson__table sh-scroll">
      <table className="sh-table" {...props} />
    </div>
  ),
  h2: ({ children }) => <h2 id={headingId(headingText(nodeText(children)))}>{children}</h2>,
  h3: ({ children }) => <h3 id={headingId(headingText(nodeText(children)))}>{children}</h3>,
};

export function useMDXComponents(): MDXComponents {
  return components;
}
