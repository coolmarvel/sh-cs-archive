// 재생기 왼쪽의 코드 패널. 현재 단계가 실행 중인 줄을 선택 면(accent-subtle)으로 강조한다.
export function CodePanel({ lines, active }: { lines: readonly string[]; active?: number }) {
  return (
    <div className="anim__code sh-scroll" role="region" aria-label="코드">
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
              <code className="code-lines__text">{text}</code>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
