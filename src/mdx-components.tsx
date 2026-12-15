// @next/mdx 가 App Router 에서 요구하는 파일. 레슨 본문 전체에 적용할 부품 대응표.
import type { MDXComponents } from "mdx/types";
import { CodeBlock } from "@/components/mdx/code-block";

const components: MDXComponents = {
  pre: (props) => <CodeBlock {...props} />,
  table: (props) => (
    <div className="lesson__table sh-scroll">
      <table className="sh-table" {...props} />
    </div>
  ),
};

export function useMDXComponents(): MDXComponents {
  return components;
}
