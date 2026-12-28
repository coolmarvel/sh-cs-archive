// 제자리로 돌아오는 길 찾기 (DSA-002). 아직 나오지 않은 곳을 다시 만나면 사이클이고, 다 보고 나온 곳을 만나면 아니다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";
import type { Id } from "../graph-dots-and-lines/graph";

export interface Arrows {
  dots: readonly Id[];
  /** 화살표. 방향이 없는 그래프에서는 선이다 */
  lines: readonly (readonly [Id, Id])[];
  oneWay: boolean;
}

/** C, D, E 가 돌고 도는 그래프. B 는 막다른 곳이다 */
export const ROUND: Arrows = {
  dots: ["A", "B", "C", "D", "E"],
  lines: [
    ["A", "B"],
    ["A", "C"],
    ["C", "D"],
    ["D", "E"],
    ["E", "B"],
    ["E", "C"],
  ],
  oneWay: true,
};

/** 두 길로 D 에 닿지만 돌아오는 길은 없다 */
export const DIAMOND: Arrows = {
  dots: ["A", "B", "C", "D"],
  lines: [
    ["A", "B"],
    ["A", "C"],
    ["B", "D"],
    ["C", "D"],
  ],
  oneWay: true,
};

/** 방향이 없는 그래프. B, C, D 가 세모로 이어졌다 */
export const PLAIN: Arrows = {
  dots: ["A", "B", "C", "D"],
  lines: [
    ["A", "B"],
    ["B", "C"],
    ["B", "D"],
    ["C", "D"],
  ],
  oneWay: false,
};

export const nexts = (g: Arrows, v: Id): Id[] =>
  g.dots.filter((w) =>
    g.lines.some(([a, b]) => (a === v && b === w) || (!g.oneWay && a === w && b === v)),
  );

export type Found =
  | "new" // 처음 보는 곳이라 들어간다
  | "left" // 이미 다 보고 나온 곳이라 지나친다
  | "came" // 방금 온 선이라 지나친다
  | "cycle"; // 아직 나오지 않은 곳이다

export interface Look {
  /** 지금까지 온 길. 끝이 지금 서 있는 곳이다 */
  path: readonly Id[];
  left: readonly Id[];
  /** 보고 있는 화살표 */
  look: readonly [Id, Id] | null;
  found: Found | null;
}

/** 사이클을 처음 만날 때까지, 또는 다 돌 때까지의 걸음 */
export function search(g: Arrows, start: Id): Look[] {
  const steps: Look[] = [];
  let seen: Id[] = [start];
  let left: Id[] = [];
  const go = (path: readonly Id[]): boolean => {
    const v = path[path.length - 1];
    const from = path[path.length - 2];
    steps.push({ path, left, look: null, found: null });
    for (const w of nexts(g, v)) {
      const found: Found = !seen.includes(w)
        ? "new"
        : !g.oneWay && w === from
          ? "came"
          : path.includes(w)
            ? "cycle"
            : "left";
      steps.push({ path, left, look: [v, w], found });
      if (found === "cycle") return true;
      if (found !== "new") continue;
      seen = [...seen, w];
      if (go([...path, w])) return true;
    }
    left = [...left, v];
    steps.push({ path: path.slice(0, -1), left, look: null, found: null });
    return false;
  };
  go([start]);
  return steps;
}

/** 찾은 사이클의 점들. 없으면 빈 줄이다 */
export function cycleOf(s: Look): Id[] {
  if (s.found !== "cycle" || !s.look) return [];
  return s.path.slice(s.path.indexOf(s.look[1])) as Id[];
}

export interface CycleState extends Look {
  view: "round" | "diamond" | "plain";
}

export const GRAPH: Readonly<Record<CycleState["view"], Arrows>> = {
  round: ROUND,
  diamond: DIAMOND,
  plain: PLAIN,
};

export const RUN: Readonly<Record<CycleState["view"], Look[]>> = {
  round: search(ROUND, "A"),
  diamond: search(DIAMOND, "A"),
  plain: search(PLAIN, "A"),
};

export function scenarios(locale: Locale): Scenario<CycleState>[] {
  const ko = locale === "ko";
  const pick = (
    view: CycleState["view"],
    want: (s: Look) => boolean,
    caption: string,
  ): Frame<CycleState> => ({ state: { view, ...RUN[view].find(want)! }, caption });
  /** 길이 이 모양이고 아직 아무 화살표도 보지 않은 때 */
  const at =
    (path: string, left = "") =>
    (s: Look) =>
      s.path.join("") === path && s.left.join("") === left && s.look === null;
  /** 이 화살표를 보는 때 */
  const eye = (a: Id, b: Id) => (s: Look) => s.look?.[0] === a && s.look[1] === b;
  return [
    {
      label: ko ? "돌고 도는 길" : "Round and round",
      frames: [
        pick(
          "round",
          at("A"),
          ko
            ? "A 에서 시작합니다. 화살표가 가리키는 쪽으로만 갈 수 있습니다."
            : "Start at A. We can only go the way an arrow points.",
        ),
        pick(
          "round",
          at("A", "B"),
          ko
            ? "B 에는 나가는 화살표가 없습니다. 들어갔다 바로 나와 초록이 됐습니다."
            : "No arrow leaves B. We went in and came straight out, so it is green.",
        ),
        pick(
          "round",
          at("ACDE", "B"),
          ko
            ? "이번에는 C, D, E 로 들어갑니다. 보라는 아직 나오지 않은 곳입니다."
            : "Now into C, D and E. Purple places are the ones we have not left yet.",
        ),
        pick(
          "round",
          eye("E", "B"),
          ko
            ? "E 의 첫 화살표는 B 로 갑니다. 이미 다 보고 나온 곳이라 지나칩니다."
            : "The first arrow of E goes to B. We have left B already, so we pass it by.",
        ),
        pick(
          "round",
          eye("E", "C"),
          ko
            ? "다음 화살표는 C 로 갑니다. 아직 나오지 않은 곳, 곧 온 길 위입니다. 사이클입니다."
            : "The next arrow goes to C. We have not left it: it is on our way here. That is a cycle.",
        ),
      ],
    },
    {
      label: ko ? "마름모" : "A diamond",
      frames: [
        pick(
          "diamond",
          at("A"),
          ko
            ? "A 에서 B 로도 C 로도 가고, 둘 다 D 로 갑니다. 사이클일까요?"
            : "From A we can go to B or C, and both lead to D. Is this a cycle?",
        ),
        pick(
          "diamond",
          at("ABD"),
          ko ? "B 를 지나 D 까지 들어갑니다." : "We go in through B, down to D.",
        ),
        pick(
          "diamond",
          at("A", "DB"),
          ko
            ? "D 와 B 에서 나왔습니다. 둘 다 초록입니다."
            : "We have left D and B. Both of them are green.",
        ),
        pick(
          "diamond",
          eye("C", "D"),
          ko
            ? "C 의 화살표가 D 로 갑니다. 표시는 있지만 이미 나온 곳이라 사이클이 아닙니다."
            : "The arrow of C goes to D. It has a mark, but we have left it. This is no cycle.",
        ),
        pick(
          "diamond",
          at("", "DBCA"),
          ko
            ? "모두 나올 때까지 온 길로 돌아가는 화살표가 없었습니다. 사이클이 없습니다."
            : "We have left them all, and no arrow ever led back to our own way. There is no cycle.",
        ),
      ],
    },
    {
      label: ko ? "방향이 없으면" : "No directions",
      frames: [
        pick(
          "plain",
          at("AB"),
          ko
            ? "방향이 없는 그래프입니다. A 에서 B 로 왔습니다."
            : "A graph without directions. We came from A to B.",
        ),
        pick(
          "plain",
          eye("B", "A"),
          ko
            ? "B 에서 보면 A 에 표시가 있습니다. 방금 온 선이니 셈에 넣지 않습니다."
            : "Seen from B, A has a mark. That is the line we just came along, so it does not count.",
        ),
        pick(
          "plain",
          at("ABCD"),
          ko ? "C 를 지나 D 까지 들어갑니다." : "We go through C, on to D.",
        ),
        pick(
          "plain",
          eye("D", "B"),
          ko
            ? "D 의 이웃 B 에 표시가 있고, 온 선도 아닙니다. B, C, D 가 사이클입니다."
            : "B, a neighbor of D, has a mark, and we did not come from there. B, C, D is a cycle.",
        ),
      ],
    },
  ];
}

export function describe(s: CycleState): string {
  const loop = cycleOf(s);
  return `${s.view}: path ${s.path.join(" ") || "none"}, left ${s.left.join(" ") || "none"}${
    s.look ? `, looking at ${s.look.join(" to ")}: ${s.found}` : ""
  }${loop.length ? `, cycle ${loop.join(" ")}` : ""}`;
}
