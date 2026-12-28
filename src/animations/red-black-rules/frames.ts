// 레드블랙 트리의 색 규칙 (DSA-009). 규칙을 지키면 한 줄로 늘어질 수 없다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";
import { inOrder, node, spotsOf, type Node, type Spot } from "../bst-find-and-insert/tree";
import { bare, grow } from "./red-black";

/** 10, 20, 30, 40, 35, 50 을 차례로 넣은 나무 */
export const SIX = grow(10, 20, 30, 40, 35, 50);
export const LINE = node(10, null, node(20, null, node(30, null, null, "black"), "red"), "black");

export interface RulesState {
  kind: "check" | "line";
  spots: readonly Spot[];
  columns: readonly string[];
  /** 지금 짚는 노드 */
  marked: readonly string[];
  /** 따라 내려간 길 */
  path: readonly string[];
  /** 길의 끝, 검정 수를 적을 빈자리들 */
  ends: readonly { column: string; depth: number; parent: string; blacks: number }[];
  verdict: "none" | "ok" | "broken";
}

export function scenarios(locale: Locale): Scenario<RulesState>[] {
  const ko = locale === "ko";
  const columnsOf = (t: Node) => ["l", ...inOrder(t).map((n) => n.id), "r"];
  const f = (
    kind: RulesState["kind"],
    t: Node,
    s: Partial<RulesState>,
    caption: string,
  ): Frame<RulesState> => ({
    state: {
      kind,
      spots: spotsOf(t),
      columns: kind === "line" ? columnsOf(LINE) : columnsOf(SIX),
      marked: [],
      path: [],
      ends: [],
      verdict: "none",
      ...s,
    },
    caption,
  });
  const short = { column: "l", depth: 2, parent: "n10", blacks: 2 };
  const long = { column: "r", depth: 4, parent: "n50", blacks: 2 };
  const near = { column: "l", depth: 1, parent: "n10", blacks: 1 };
  const far = (blacks: number) => ({ column: "r", depth: 3, parent: "n30", blacks });
  const twenty = (color: "red" | "black") =>
    node(10, null, { ...node(20, null, node(30)), color }, "black");
  return [
    {
      label: ko ? "규칙 살피기" : "The rules",
      frames: [
        f(
          "check",
          SIX,
          {},
          ko
            ? "노드마다 빨강이나 검정, 색이 하나씩 있습니다. 규칙을 지키는지 살펴봅니다."
            : "Every node has a color, red or black. Let us see whether this tree keeps the rules.",
        ),
        f(
          "check",
          SIX,
          { marked: ["n20"] },
          ko
            ? "맨 위는 검정입니다. 자식이 없는 빈자리도 검정으로 칩니다."
            : "The top is black. An empty place with no child counts as black too.",
        ),
        f(
          "check",
          SIX,
          { marked: ["n35", "n50"] },
          ko
            ? "빨강의 자식은 빨강이 아닙니다. 35 의 자식은 둘 다 검정이고, 50 은 자식이 없습니다."
            : "A red never has a red child. Both children of 35 are black, and 50 has none.",
        ),
        f(
          "check",
          SIX,
          { path: ["n20", "n10"], ends: [short] },
          ko
            ? "빈자리까지 내려가며 검정을 셉니다. 20 과 10 을 지나면 검정이 둘입니다."
            : "Now count the blacks on the way to an empty place. Through 20 and 10 there are two.",
        ),
        f(
          "check",
          SIX,
          { path: ["n20", "n35", "n40", "n50"], ends: [short, long], verdict: "ok" },
          ko
            ? "넷을 지나는 길에도 검정은 둘입니다. 어느 빈자리로 가도 수가 같아야 합니다."
            : "On the way through four nodes there are two as well. The count must be the same everywhere.",
        ),
      ],
    },
    {
      label: ko ? "한 줄 나무 칠하기" : "Coloring a line",
      frames: [
        f(
          "line",
          bare(LINE, "n20", "n30"),
          { marked: ["n10"], ends: [near] },
          ko
            ? "한 줄로 늘어진 나무를 칠해 봅니다. 10 은 검정, 왼쪽 빈자리까지 검정은 하나입니다."
            : "Let us color a line. 10 is black, so there is one black on the way to the place on its left.",
        ),
        f(
          "line",
          twenty("black"),
          { marked: ["n20"], ends: [near, far(2)], verdict: "broken" },
          ko
            ? "20 도 검정이면 오른쪽 끝까지는 검정이 적어도 둘입니다. 수가 다르니 안 됩니다."
            : "If 20 is black too, the way to the far right has at least two. The counts differ.",
        ),
        f(
          "line",
          twenty("red"),
          { marked: ["n20"], ends: [near] },
          ko
            ? "그러니 20 은 빨강이어야 합니다. 이제 30 이 남았습니다."
            : "So 20 has to be red. That leaves 30.",
        ),
        f(
          "line",
          LINE,
          { marked: ["n30"], ends: [near, far(2)], verdict: "broken" },
          ko
            ? "30 은 빨강 아래라 검정이어야 하는데, 그러면 또 하나와 둘입니다. 칠할 수 없습니다."
            : "30 is below a red, so it must be black, and it is one against two again. It cannot be done.",
        ),
      ],
    },
  ];
}

export function describe(s: RulesState): string {
  const colors = s.spots.map((x) => `${x.key} ${x.color ?? "not colored"}`).join(", ");
  return `${colors}; marked ${s.marked.map((x) => x.slice(1)).join(" ") || "none"}; path ${s.path.map((x) => x.slice(1)).join(" ") || "none"}; blacks ${s.ends.map((e) => e.blacks).join(" and ") || "-"}; ${s.verdict}`;
}
