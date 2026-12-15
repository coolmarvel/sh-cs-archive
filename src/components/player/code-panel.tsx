// 재생기 왼쪽의 코드 패널. 현재 단계가 실행 중인 줄을 선택 면(accent-subtle)으로 강조한다.
// 영역 이름은 화면 틀 문구(messages)에서 읽는다 (영어 페이지에서도 "코드"로 읽히던 것을 고침).
// 칸보다 긴 줄은 접히고, 접힌 줄은 그 줄의 들여쓰기 + 4칸에서 시작한다(--indent, 자바의 이어 쓰기 들여쓰기처럼).
import type { CSSProperties } from "react";
import { useMessages } from "@/lib/i18n/locale-context";

/** 줄 앞 공백 수 */
const leading = (text: string) => text.length - text.trimStart().length;

export function CodePanel({ lines, active }: { lines: readonly string[]; active?: number }) {
  const m = useMessages().player;
  return (
    <div className="anim__code sh-scroll" role="region" aria-label={m.code}>
      <ol className="code-lines">
        {lines.map((text, i) => {
          const lineNo = i + 1;
          const current = lineNo === active;
          return (
            <li
              key={lineNo}
              className="code-lines__row"
              aria-current={current ? "step" : undefined}
              data-active={current || undefined}
            >
              <span className="code-lines__no sh-tnum" aria-hidden="true">
                {lineNo}
              </span>
              <code
                className="code-lines__text"
                style={{ "--indent": `${leading(text)}ch` } as CSSProperties}
              >
                {text}
              </code>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
