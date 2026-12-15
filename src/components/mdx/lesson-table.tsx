// 레슨 본문의 표. MDX 표를 sh-table 로 그리고, 칸마다 "A -> B" 로만 된 열은 출발 | -> | 도착 세 칸으로 나눠
// 화살표가 세로 한 줄에 서게 한다(피드백 2026-12-15, DESIGN.md 17.9). 나눈 세 칸 사이 선은 CSS 가 감춘다.
// 브라우저 표 배치가 열 폭을 맞추므로 글꼴과 상관없이 가장 긴 출발 이름에 맞춰 정렬된다.
import { Children, cloneElement, isValidElement, type ReactElement, type ReactNode } from "react";

type El = ReactElement<{ children?: ReactNode; colSpan?: number; className?: string }>;

const FLOW = /^(\S(?:.*\S)?) -> (\S(?:.*\S)?)$/;

/** "Running -> Ready" 를 ["Running", "Ready"] 로. 아니면 null */
export function splitFlow(cell: ReactNode): [string, string] | null {
  if (typeof cell !== "string") return null;
  const m = FLOW.exec(cell.trim());
  return m ? [m[1], m[2]] : null;
}

function elements(node: ReactNode): El[] {
  return Children.toArray(node).filter(isValidElement) as El[];
}

/** 모든 몸통 줄에서 "A -> B" 만 담은 열 번호들 (2줄 이상일 때만) */
export function flowColumns(bodyRows: ReactNode[][]): number[] {
  if (bodyRows.length < 2) return [];
  const width = Math.min(...bodyRows.map((r) => r.length));
  const cols: number[] = [];
  for (let c = 0; c < width; c++) {
    if (bodyRows.every((row) => splitFlow(row[c]) !== null)) cols.push(c);
  }
  return cols;
}

function cellContent(cell: El): ReactNode {
  const kids = Children.toArray(cell.props.children);
  return kids.length === 1 ? kids[0] : cell.props.children;
}

export function LessonTable({ children }: { children?: ReactNode }) {
  const sections = elements(children);
  const body = sections.find((s) => s.type === "tbody");
  const bodyRows = body ? elements(body.props.children) : [];
  const cols = flowColumns(bodyRows.map((tr) => elements(tr.props.children).map(cellContent)));

  const rendered =
    cols.length === 0
      ? children
      : sections.map((section) =>
          cloneElement(
            section,
            {},
            elements(section.props.children).map((tr) =>
              cloneElement(
                tr,
                {},
                elements(tr.props.children).flatMap((cell, c) => {
                  if (!cols.includes(c)) return [cell];
                  if (section.type !== "tbody") return [cloneElement(cell, { colSpan: 3 })];
                  const [from, to] = splitFlow(cellContent(cell))!;
                  return [
                    cloneElement(cell, { key: `${c}-from`, className: "flow__from" }, from),
                    cloneElement(cell, { key: `${c}-arrow`, className: "flow__arrow" }, "->"),
                    cloneElement(cell, { key: `${c}-to`, className: "flow__to" }, to),
                  ];
                }),
              ),
            ),
          ),
        );

  return (
    <div className="lesson__table sh-scroll">
      <table className="sh-table">{rendered}</table>
    </div>
  );
}
