// 레슨 본문의 표. MDX 표를 sh-table 로 그리고, 칸마다 "A -> B" 로만 된 열은 출발 | -> | 도착 세 칸으로 나눠
// 화살표가 세로 한 줄에 서게 한다(피드백 2026-12-15, DESIGN.md 17.9). 나눈 세 칸 사이 선은 CSS 가 감춘다.
// 브라우저 표 배치가 열 폭을 맞추므로 글꼴과 상관없이 가장 긴 출발 이름에 맞춰 정렬된다.
import { Children, cloneElement, isValidElement, type ReactElement, type ReactNode } from "react";
import { textUnits } from "@/lib/text-units";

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

/** 부품 안의 글자까지 이어 붙인 칸의 글 */
function plainText(node: ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(plainText).join("");
  return isValidElement<{ children?: ReactNode }>(node) ? plainText(node.props.children) : "";
}

/** 줄을 바꾸지 않을 만큼 짧은 글의 폭(em). 첫 열은 이름이라 더 길어도 한 줄에 둔다 */
export const ONE_LINE = { name: 18, value: 10 } as const;

/**
 * 짧은 칸의 클래스(피드백 2026-12-17: "NAT 와 사설 / 주소" 처럼 이름이 갈라진다).
 * 칸이 좁아지는 것은 옆 설명 칸이 남는 폭을 다 가져가기 때문이다. 짧은 칸이 먼저 제 폭을 갖고 긴 글이 줄을 바꾼다.
 */
export function oneLineClass(text: string, column: number): string | undefined {
  const units = textUnits(text.trim());
  if (units === 0) return undefined;
  if (units <= ONE_LINE.value) return "cell-short";
  return column === 0 && units <= ONE_LINE.name ? "cell-name" : undefined;
}

/** 머리글과 몸통의 짧은 칸에 클래스를 단다. 이미 클래스가 있는 칸("A -> B" 세 칸)은 그대로 */
function markShort(sections: El[]): El[] {
  const mark = (cell: El, column: number) =>
    cell.props.className
      ? cell
      : cloneElement(cell, { className: oneLineClass(plainText(cell.props.children), column) });
  return sections.map((section) =>
    cloneElement(
      section,
      {},
      elements(section.props.children).map((tr) =>
        cloneElement(tr, {}, elements(tr.props.children).map(mark)),
      ),
    ),
  );
}

export function LessonTable({ children }: { children?: ReactNode }) {
  const sections = elements(children);
  const body = sections.find((s) => s.type === "tbody");
  const bodyRows = body ? elements(body.props.children) : [];
  const cols = flowColumns(bodyRows.map((tr) => elements(tr.props.children).map(cellContent)));

  const rendered =
    cols.length === 0
      ? sections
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
      <table className="sh-table">{markShort(rendered)}</table>
    </div>
  );
}
