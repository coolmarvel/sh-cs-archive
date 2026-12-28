// 그래프 담기 (DSA-001). 이웃 목록은 선만큼, 표는 점의 제곱만큼 자리를 쓴다. 표는 둘이 이어졌는지를 한 번에 답한다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";
import { joined, lineId, neighbors, type Graph, type Id } from "../graph-dots-and-lines/graph";

/** 네 점과 네 선. 표가 16칸이라 한눈에 들어온다 */
export const SMALL: Graph = {
  dots: ["A", "B", "C", "D"],
  lines: [
    ["A", "B"],
    ["A", "C"],
    ["B", "C"],
    ["C", "D"],
  ],
};

export interface StoreState {
  view: "list" | "table" | "size";
  /** 적은 선의 수 */
  lines: number;
  /** 지금 보는 점의 줄 */
  row: Id | null;
  /** 지금 묻는 짝 */
  ask: readonly [Id, Id] | null;
  /** 방금 적은 선 */
  last: string | null;
  /** 크기 표에서 채운 줄 */
  rows: number;
}

/** 점마다 이웃이 열일 때의 칸 수. 목록은 선마다 두 칸, 표는 점의 제곱 */
export const SIZES = [100, 10_000, 1_000_000].map((dots) => ({
  dots,
  list: dots * 10,
  table: dots * dots,
}));

export const listCells = (g: Graph) => g.dots.reduce((n, id) => n + neighbors(g, id).length, 0);

export function scenarios(locale: Locale): Scenario<StoreState>[] {
  const ko = locale === "ko";
  const all = SMALL.lines.length;
  const base: StoreState = {
    view: "list",
    lines: all,
    row: null,
    ask: null,
    last: null,
    rows: 0,
  };
  const f = (s: Partial<StoreState>, caption: string): Frame<StoreState> => ({
    state: { ...base, ...s },
    caption,
  });
  const first = lineId(...SMALL.lines[0]);
  return [
    {
      label: ko ? "이웃 목록" : "Neighbor lists",
      frames: [
        f(
          { lines: 0 },
          ko
            ? "점마다 줄을 하나씩 만듭니다. 이 줄에 이웃을 적습니다."
            : "Each dot gets a row of its own. Its neighbors will be written there.",
        ),
        f(
          { lines: 1, last: first },
          ko
            ? "선 A-B 를 적습니다. A 의 줄에 B 를, B 의 줄에 A 를 적습니다."
            : "Write down the line A-B: B goes in the row of A, and A goes in the row of B.",
        ),
        f(
          {},
          ko
            ? "네 선을 모두 적으니 여덟 칸입니다. 선 하나가 두 칸을 씁니다."
            : "All four lines take eight cells. Each line uses two of them.",
        ),
        f(
          { row: "C" },
          ko
            ? "C 의 이웃이 궁금하면 C 의 줄만 읽습니다. 필요한 것만 바로 나옵니다."
            : "To get the neighbors of C, read only the row of C. Nothing else gets in the way.",
        ),
        f(
          { row: "A", ask: ["A", "D"] },
          ko
            ? "A 와 D 가 이어졌나요? A 의 줄을 끝까지 봐야 없다는 것을 압니다."
            : "Are A and D joined? Only at the end of the row of A do we know they are not.",
        ),
      ],
    },
    {
      label: ko ? "표" : "A table",
      frames: [
        f(
          { view: "table", lines: 0 },
          ko
            ? "이번에는 모든 짝의 칸을 만듭니다. 점이 넷이니 열여섯 칸입니다."
            : "This time there is a cell for every pair. Four dots make sixteen cells.",
        ),
        f(
          { view: "table", lines: 1, last: first },
          ko
            ? "선 A-B 는 두 칸에 1 을 적습니다. A 줄의 B 칸과 B 줄의 A 칸입니다."
            : "The line A-B puts a 1 in two cells: row A under B, and row B under A.",
        ),
        f(
          { view: "table" },
          ko
            ? "네 선을 모두 적었습니다. 나머지 여덟 칸은 0 인 채로 자리를 차지합니다."
            : "All four lines are in. The other eight cells stay 0 and still take up room.",
        ),
        f(
          { view: "table", ask: ["A", "D"] },
          ko
            ? "A 와 D 가 이어졌나요? 칸 하나만 봅니다. 0 이니 아닙니다."
            : "Are A and D joined? Look at one cell. It says 0, so they are not.",
        ),
        f(
          { view: "table", row: "D" },
          ko
            ? "D 의 이웃은 하나뿐이지만, 찾으려면 D 줄의 네 칸을 다 봐야 합니다."
            : "D has just one neighbor, but finding it means reading all four cells of its row.",
        ),
      ],
    },
    {
      label: ko ? "커지면" : "As it grows",
      frames: [
        f(
          { view: "size", rows: 0 },
          ko
            ? "점마다 이웃이 열이라고 하고, 두 방법이 쓰는 칸을 셉니다."
            : "Say every dot has ten neighbors. Count the cells that each way needs.",
        ),
        f(
          { view: "size", rows: 1 },
          ko
            ? "점이 백 개면 목록은 천 칸, 표는 만 칸입니다."
            : "With a hundred dots, the lists take a thousand cells and the table ten thousand.",
        ),
        f(
          { view: "size", rows: 2 },
          ko
            ? "점이 만 개면 십만 칸과 일억 칸입니다. 벌써 천 배 차이입니다."
            : "Ten thousand dots: a hundred thousand against a hundred million, a thousand times as many.",
        ),
        f(
          { view: "size", rows: 3 },
          ko
            ? "점이 백만 개면 표는 일조 칸입니다. 성긴 그래프는 이웃 목록으로 담습니다."
            : "At a million dots the table needs a trillion cells. Sparse graphs use lists.",
        ),
      ],
    },
  ];
}

export function describe(s: StoreState): string {
  if (s.view === "size")
    return `cells for lists and table: ${
      SIZES.slice(0, s.rows)
        .map((x) => `${x.dots} dots ${x.list} / ${x.table}`)
        .join(", ") || "not counted yet"
    }`;
  const g: Graph = { dots: SMALL.dots, lines: SMALL.lines.slice(0, s.lines) };
  const body =
    s.view === "list"
      ? g.dots.map((id) => `${id}: ${neighbors(g, id).join(" ") || "nothing"}`).join(", ")
      : g.dots
          .map((a) => `${a} ${g.dots.map((b) => (joined(g, a, b) ? 1 : 0)).join("")}`)
          .join(", ");
  return `${s.view}: ${body}${s.last ? `; new ${s.last}` : ""}${s.row ? `; reading row ${s.row}` : ""}${s.ask ? `; asking ${s.ask.join(" and ")}` : ""}`;
}
