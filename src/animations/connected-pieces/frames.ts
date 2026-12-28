// 이어진 덩어리 세기 (DSA-002). 번호 없는 곳에서 돌기 시작할 때마다 새 번호를 쓴다. 번호가 같으면 이어져 있다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";
import { neighbors, type Graph, type Id } from "../graph-dots-and-lines/graph";
import { around, at, cell, cells, read, type Cell, type Grid } from "../bfs-on-a-grid/grid";
import { entered, walkFrom, type Near } from "../dfs-one-way-down/walk";

export const PARTS: Graph = {
  dots: ["A", "B", "C", "D", "E", "F", "G", "H"],
  lines: [
    ["A", "B"],
    ["A", "C"],
    ["B", "C"],
    ["D", "E"],
    ["F", "G"],
    ["G", "H"],
  ],
};

/** 땅은 점, 물은 # 으로 적는다 */
export const SEA: Grid = read(["..###.#", ".###..#", "##.####", "#.###..", "#.####."]);

/** 비스듬한 칸까지 이웃으로 친다 */
export function aroundAll(g: Grid, x: Cell): Cell[] {
  const [c, r] = at(x);
  return [-1, 0, 1]
    .flatMap((dr) => [-1, 0, 1].map((dc) => cell(c + dc, r + dr)))
    .filter((y) => y !== x && cells(g).includes(y));
}

/** 앞에서부터 훑으며, 번호 없는 곳을 만날 때마다 거기서 돌며 새 번호를 쓴다 */
export function pieces(all: readonly Id[], near: Near): Id[][] {
  const found: Id[][] = [];
  for (const x of all) {
    const seen = found.flat();
    if (seen.includes(x)) continue;
    found.push(entered(walkFrom(near, x, seen)));
  }
  return found;
}

export const PIECES = pieces(PARTS.dots, (v) => neighbors(PARTS, v));
export const ISLANDS = pieces(cells(SEA), (x) => around(SEA, x));
export const WIDER = pieces(cells(SEA), (x) => aroundAll(SEA, x));

/** 직접 센 값(스물네 번의 평균): 점 백만 개에 선을 아무렇게나 그었을 때 가장 큰 덩어리의 크기 */
export const DOTS = 1_000_000;
export const GROWTH: readonly (readonly [lines: number, biggest: number])[] = [
  [100_000, 12],
  [400_000, 183],
  [500_000, 8_370],
  [600_000, 314_109],
  [1_000_000, 796_881],
  [2_000_000, 980_161],
];

export interface PieceState {
  view: "number" | "islands" | "growth";
  /** 지금까지 붙인 번호의 수. growth 에서는 보인 막대의 수 */
  found: number;
  /** 비스듬한 칸도 이웃이다 */
  wide: boolean;
  /** 견주는 두 곳 */
  ask: readonly [Id, Id, Id] | null;
}

export function scenarios(locale: Locale): Scenario<PieceState>[] {
  const ko = locale === "ko";
  const f = (
    view: PieceState["view"],
    found: number,
    caption: string,
    more: Partial<PieceState> = {},
  ): Frame<PieceState> => ({ state: { view, found, wide: false, ask: null, ...more }, caption });
  return [
    {
      label: ko ? "번호 붙이기" : "Handing out numbers",
      frames: [
        f(
          "number",
          0,
          ko
            ? "여덟 곳이 몇 덩어리로 나뉘어 있을까요? 아직 아무 곳에도 번호가 없습니다."
            : "How many pieces do these eight places form? None of them has a number yet.",
        ),
        f(
          "number",
          1,
          ko
            ? "A 에서 돕니다. 닿는 곳마다 1 을 적으니 A, B, C 가 1 입니다."
            : "Go around from A and write 1 wherever we get to. That is A, B and C.",
        ),
        f(
          "number",
          2,
          ko
            ? "번호 없는 곳을 앞에서부터 찾습니다. D 입니다. D 와 E 에 2 를 적습니다."
            : "Look for the first place without a number. It is D. D and E get a 2.",
        ),
        f(
          "number",
          3,
          ko
            ? "다음은 F 입니다. F, G, H 에 3 을 적으면 남은 곳이 없습니다. 세 덩어리입니다."
            : "Next is F. With a 3 on F, G and H, nothing is left. There are three pieces.",
        ),
        f(
          "number",
          3,
          ko
            ? "번호가 같으면 이어져 있습니다. A 와 C 는 둘 다 1 이고, A 와 D 는 1 과 2 입니다."
            : "The same number means connected. A and C both have 1. A and D have 1 and 2.",
          { ask: ["A", "C", "D"] },
        ),
      ],
    },
    {
      label: ko ? "섬 세기" : "Counting islands",
      frames: [
        f(
          "islands",
          0,
          ko
            ? "밝은 칸이 땅입니다. 섬이 몇 개인지 왼쪽 위부터 한 줄씩 훑으며 셉니다."
            : "The light cells are land. We scan row by row from the top left and count the islands.",
        ),
        f(
          "islands",
          1,
          ko
            ? "첫 땅을 만났습니다. 위아래와 양옆으로 번지며 세 칸에 1 을 적습니다."
            : "The first land. Spread up, down, left and right, and write 1 on three cells.",
        ),
        f(
          "islands",
          2,
          ko
            ? "이어서 훑다가 번호 없는 땅을 만났습니다. 여기서 번지며 2 를 적습니다."
            : "Scanning on, we meet land without a number. Spread from there and write 2.",
        ),
        f(
          "islands",
          5,
          ko
            ? "끝까지 훑으면 5 까지 나옵니다. 번지기를 다섯 번 시작했으니 섬은 다섯입니다."
            : "At the end of the scan we have reached 5. We started spreading five times: five islands.",
        ),
        f(
          "islands",
          4,
          ko
            ? "비스듬한 칸도 이웃으로 치면 가운데 두 섬이 하나로 붙어 넷입니다. 이웃부터 정합니다."
            : "If diagonal cells count as neighbors, the two middle islands become one: four. Define neighbors first.",
          { wide: true },
        ),
      ],
    },
    {
      label: ko ? "선을 더하면" : "Adding lines",
      frames: [
        f(
          "growth",
          2,
          ko
            ? "점 백만 개에 선을 아무렇게나 긋습니다. 40만 개를 그어도 가장 큰 덩어리가 180곳쯤입니다."
            : "A million dots, lines at random. After 400,000 lines the biggest piece has some 180 places.",
        ),
        f(
          "growth",
          3,
          ko
            ? "50만 개를 그으면 8천 곳쯤입니다. 그래도 전체의 1% 가 안 됩니다."
            : "After 500,000 lines it has about eight thousand. That is still less than 1% of them all.",
        ),
        f(
          "growth",
          4,
          ko
            ? "10만 개를 더 그으니 31만 곳이 한 덩어리가 됐습니다. 수십 배입니다."
            : "Another 100,000 lines, and 310,000 places are one piece. That is dozens of times as many.",
        ),
        f(
          "growth",
          5,
          ko
            ? "100만 개면 열에 여덟이 한 덩어리입니다."
            : "With a million lines, eight in ten are in one piece.",
        ),
        f(
          "growth",
          6,
          ko
            ? "200만 개면 98% 입니다. 선이 점의 절반을 넘어서면 큰 덩어리 하나가 나머지를 삼킵니다."
            : "With two million, 98%. Past half as many lines as dots, one giant piece swallows the rest.",
        ),
      ],
    },
  ];
}

export function describe(s: PieceState): string {
  if (s.view === "growth")
    return `growth: ${GROWTH.slice(0, s.found)
      .map(([n, big]) => `${n} lines ${big}`)
      .join(", ")}`;
  const all = s.view === "number" ? PIECES : s.wide ? WIDER : ISLANDS;
  return `${s.view}: ${s.found} numbered${s.wide ? " with diagonals" : ""}${all
    .slice(0, s.found)
    .map((p, i) => ` ${i + 1}=${p.length}`)
    .join("")}${s.ask ? `, compare ${s.ask.join(" ")}` : ""}`;
}
