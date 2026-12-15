// 레슨 본문의 코드 블록. 빌드할 때 Shiki 로 색을 입혀 정적 HTML 로 내보낸다 (브라우저에서 하이라이터를 받지 않음).
import { isValidElement, type ComponentProps, type ReactElement } from "react";
import { createHighlighter, type BundledLanguage, type Highlighter } from "shiki";

const LANGS = [
  "java",
  "ts",
  "tsx",
  "js",
  "sql",
  "bash",
  "c",
  "python",
  "json",
  "http",
  "powershell",
  "ini",
] as const;
const THEME = "light-plus";

let highlighter: Promise<Highlighter> | undefined;

function getHighlighter(): Promise<Highlighter> {
  highlighter ??= createHighlighter({ themes: [THEME], langs: [...LANGS] });
  return highlighter;
}

function isSupported(lang: string): lang is BundledLanguage {
  return (LANGS as readonly string[]).includes(lang);
}

type CodeChild = ReactElement<{ className?: string; children?: unknown }>;

/** MDX 의 ```lang 블록은 <pre><code className="language-lang">...</code></pre> 로 들어온다 */
export async function CodeBlock(props: ComponentProps<"pre">) {
  const child = props.children;
  if (!isValidElement(child)) return <pre {...props} />;
  const code = child as CodeChild;
  const source =
    typeof code.props.children === "string" ? code.props.children.replace(/\n$/, "") : "";
  const lang = (code.props.className ?? "").replace(/^language-/, "");

  if (!source || !isSupported(lang)) {
    return (
      <pre className="code-block code-block--plain">
        <code>{source || (code.props.children as string)}</code>
      </pre>
    );
  }

  const html = (await getHighlighter()).codeToHtml(source, { lang, theme: THEME });
  return (
    <div className="code-block" data-lang={lang}>
      <div className="code-block__lang">{lang}</div>
      <div dangerouslySetInnerHTML={{ __html: html }} />
    </div>
  );
}
