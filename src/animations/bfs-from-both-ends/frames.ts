// 양쪽에서 찾기 (DSA-001). 출발점과 도착점에서 함께 번지면 저마다 절반만 가고 가운데에서 만난다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";
import { cells, open, spread, type Cell } from "../bfs-on-a-grid/grid";

export const FIELD = open(16, 13);
export const S: Cell = "6,6";
export const T: Cell = "12,6";
export const FROM_S = spread(FIELD, [S]).dist;
export const FROM_T = spread(FIELD, [T]).dist;
export const APART = FROM_S.get(T)!;

/** x 에서 r 걸음 안의 칸 */
export const within = (dist: ReadonlyMap<Cell, number>, r: number) =>
  cells(FIELD).filter((x) => dist.get(x)! <= r);

/** S 에서 a 걸음, T 에서 b 걸음까지 번졌을 때 찾은 칸. b 가 -1 이면 T 에서는 시작하지 않았다 */
export const found = (a: number, b: number) =>
  new Set([...within(FROM_S, a), ...within(FROM_T, b)]);

/** 저마다 새로운 사람 열 명을 알 때 n 걸음까지 찾은 사람 */
export const crowd = (n: number) =>
  Array.from({ length: n + 1 }, (_, i) => 10 ** i).reduce((a, b) => a + b, 0);

/** 두 사람 사이의 다리 */
export const LINKS = 6;

/** 양쪽에서 a 다리와 b 다리까지 찾은 사람. 가운데에서 만난 한 사람은 한 번만 센다 */
export const together = (a: number, b: number) =>
  b < 0 ? crowd(a) : crowd(a) + crowd(b) - (a + b === LINKS ? 1 : 0);

export interface EndsState {
  view: "field" | "crowd";
  /** S 와 T 에서 번진 걸음. -1 이면 그쪽에서는 시작하지 않았다 */
  a: number;
  b: number;
  /** 양쪽이 만난 칸 */
  meet: Cell | null;
}

export function scenarios(locale: Locale): Scenario<EndsState>[] {
  const ko = locale === "ko";
  const field = (a: number, b: number, caption: string, meet: Cell | null = null) => ({
    state: { view: "field", a, b, meet } as EndsState,
    caption,
  });
  const people = (a: number, b: number, caption: string): Frame<EndsState> => ({
    state: { view: "crowd", a, b, meet: null },
    caption,
  });
  return [
    {
      label: ko ? "한쪽에서" : "From one end",
      frames: [
        field(
          0,
          -1,
          ko
            ? "벽 없는 넓은 판입니다. S 에서 여섯 걸음 떨어진 T 를 찾습니다."
            : "A wide field without walls. T is six steps away from S, and we want to find it.",
        ),
        field(
          2,
          -1,
          ko
            ? "S 에서 두 걸음 번지니 13칸입니다. T 가 어느 쪽인지 모르니 사방으로 번집니다."
            : "Two steps from S make 13 cells. Not knowing where T is, it spreads all around.",
        ),
        field(
          4,
          -1,
          ko
            ? "네 걸음이면 41칸입니다. 걸음이 두 배면 넓이는 세 배가 넘습니다."
            : "Four steps make 41 cells. Twice the steps, more than three times the area.",
        ),
        field(
          6,
          -1,
          ko
            ? "여섯 걸음 만에 T 에 닿았습니다. 그동안 찾은 칸이 85 입니다."
            : "After six steps it reaches T. By then it has found 85 cells.",
          T,
        ),
      ],
    },
    {
      label: ko ? "양쪽에서" : "From both ends",
      frames: [
        field(
          0,
          0,
          ko
            ? "이번에는 S 와 T 에서 함께 시작합니다. 줄도 표시도 양쪽이 따로 씁니다."
            : "Now we start from S and T together. Each side has its own queue and its own marks.",
        ),
        field(
          1,
          1,
          ko
            ? "양쪽이 번갈아 한 겹씩 번집니다. 아직 10칸입니다."
            : "The two sides take turns, one ring at a time. That is 10 cells so far.",
        ),
        field(
          2,
          2,
          ko
            ? "두 걸음씩 번져 26칸입니다. 사이에 한 칸이 남았습니다."
            : "Two steps each make 26 cells. There is one cell left between them.",
        ),
        field(
          3,
          3,
          ko
            ? "세 걸음씩 번지니 가운데에서 만났습니다. 49칸으로 끝났습니다."
            : "After three steps each, they meet in the middle. It took just 49 cells.",
          "9,6",
        ),
      ],
    },
    {
      label: ko ? "아는 사람" : "People you know",
      frames: [
        people(
          0,
          -1,
          ko
            ? "사람마다 새로운 열 명을 안다고 합시다. 여섯 다리 건너인 사람을 찾습니다."
            : "Say everyone knows ten new people. We are looking for someone six links away.",
        ),
        people(
          3,
          -1,
          ko
            ? "한 다리마다 열 배씩 늘어, 세 다리면 천 명입니다."
            : "Every link means ten times as many. Three links away, there are a thousand people.",
        ),
        people(
          6,
          -1,
          ko
            ? "여섯 다리면 백만 명입니다. 모두 더하면 백십만 명이 넘습니다."
            : "Six links away it is a million. All together, that is more than 1.1 million people.",
        ),
        people(
          3,
          3,
          ko
            ? "양쪽에서 세 다리씩이면 오백분의 일인 2,221명입니다. 만난 사람은 한 번만 셌습니다."
            : "Three links from each side: 2,221 people, one five-hundredth. Whoever is in the middle counts once.",
        ),
      ],
    },
  ];
}

export function describe(s: EndsState): string {
  if (s.view === "field")
    return `S ${s.a} steps, T ${s.b < 0 ? "not started" : `${s.b} steps`}: ${found(s.a, s.b).size} cells${s.meet ? `, met at ${s.meet}` : ""}`;
  return `S ${s.a} links, T ${s.b < 0 ? "not started" : `${s.b} links`}: ${together(s.a, s.b)} people`;
}
