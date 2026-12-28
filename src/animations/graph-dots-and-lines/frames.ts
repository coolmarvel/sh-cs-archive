// 그래프: 점과 선 (DSA-001). 점의 자리는 뜻이 없고 누가 누구와 이어졌는지만 뜻이 있다. 선에는 방향과 무게가 붙을 수 있다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";
import { PEOPLE, lineId, neighbors, type Id } from "./graph";

export type Shape = "house" | "ring" | "levels" | "square";

export interface DrawState {
  /** 점을 놓는 모양 */
  shape: Shape;
  dots: readonly Id[];
  /** 그은 선. 앞의 것에서 뒤의 것으로 간다(방향이 있을 때) */
  lines: readonly (readonly [Id, Id])[];
  /** 지금 보는 점과 그 이웃 */
  at: Id | null;
  near: readonly Id[];
  /** 밝힌 선. 앞의 것은 초록, 뒤의 것은 주황 */
  good: readonly string[];
  other: readonly string[];
  /** 점마다 이웃의 수를 적나 */
  degree: boolean;
  /** 선에 방향이 있나, 무게를 적나 */
  oneWay: boolean;
  cost: boolean;
  /** 아래에 적는 셈 */
  sum: string | null;
}

/** 네 곳 사이의 일방통행 길과 걸리는 시간 */
export const ROADS: readonly (readonly [Id, Id, number])[] = [
  ["A", "B", 3],
  ["B", "C", 4],
  ["A", "C", 9],
  ["C", "D", 2],
  ["D", "A", 5],
];

export const costOf = (path: readonly Id[]) =>
  path.slice(1).reduce((sum, to, i) => {
    const road = ROADS.find(([a, b]) => a === path[i] && b === to);
    if (!road) throw new Error(`no road from ${path[i]} to ${to}`);
    return sum + road[2];
  }, 0);

const linesOf = (path: readonly Id[]) => path.slice(1).map((to, i) => lineId(path[i], to));

export function scenarios(locale: Locale): Scenario<DrawState>[] {
  const ko = locale === "ko";
  const base: DrawState = {
    shape: "house",
    dots: PEOPLE.dots,
    lines: PEOPLE.lines,
    at: null,
    near: [],
    good: [],
    other: [],
    degree: false,
    oneWay: false,
    cost: false,
    sum: null,
  };
  const roads: DrawState = {
    ...base,
    shape: "square",
    dots: ["A", "B", "C", "D"],
    lines: ROADS.map(([a, b]) => [a, b] as const),
  };
  const f = (from: DrawState, s: Partial<DrawState>, caption: string): Frame<DrawState> => ({
    state: { ...from, ...s },
    caption,
  });
  const total = PEOPLE.dots.reduce((n, id) => n + neighbors(PEOPLE, id).length, 0);
  const allLines = PEOPLE.lines.map(([a, b]) => lineId(a, b));
  return [
    {
      label: ko ? "점과 선" : "Dots and lines",
      frames: [
        f(
          base,
          { lines: [] },
          ko
            ? "다섯 사람입니다. 한 사람을 점 하나로 놓습니다."
            : "Five people. Each person becomes one dot.",
        ),
        f(
          base,
          { lines: PEOPLE.lines.slice(0, 1), good: allLines.slice(0, 1) },
          ko
            ? "Ann 과 Ben 은 아는 사이입니다. 둘을 선으로 잇습니다."
            : "Ann and Ben know each other. A line joins the two.",
        ),
        f(
          base,
          {},
          ko
            ? "아는 사이를 모두 이으니 선이 다섯입니다. 이것이 그래프입니다."
            : "With everyone who knows each other joined, there are five lines. This is a graph.",
        ),
        f(
          base,
          {
            at: "Cho",
            near: neighbors(PEOPLE, "Cho"),
            good: neighbors(PEOPLE, "Cho").map((w) => lineId("Cho", w)),
          },
          ko
            ? "Cho 와 선 하나로 이어진 Ann, Ben, Dan 이 Cho 의 이웃입니다."
            : "Ann, Ben and Dan are one line away from Cho. They are the neighbors of Cho.",
        ),
        f(
          base,
          { degree: true, sum: `2 + 2 + 3 + 2 + 1 = ${total}` },
          ko
            ? "점마다 이웃의 수를 적어 더하면 10 입니다. 선마다 양 끝에서 세니 선의 두 배입니다."
            : "The numbers of neighbors add up to 10. Each line is counted at both ends, so twice.",
        ),
      ],
    },
    {
      label: ko ? "자리 바꾸기" : "Moving the dots",
      frames: [
        f(
          base,
          {},
          ko
            ? "같은 다섯 사람입니다. 이제 점의 자리만 바꿔 봅니다."
            : "The same five people. Now we only move the dots.",
        ),
        f(
          base,
          { shape: "ring" },
          ko
            ? "둥글게 놓았습니다. 선이 엇갈려도 이어진 짝은 그대로 다섯입니다."
            : "In a circle, some lines cross. The five pairs they join are still the same.",
        ),
        f(
          base,
          { shape: "levels" },
          ko
            ? "Eve 를 맨 위에 두고 아래로 늘어놓았습니다. 이것도 같은 그래프입니다."
            : "Now Eve is on top and the others hang below. This is the same graph as well.",
        ),
        f(
          base,
          { shape: "levels", good: allLines },
          ko
            ? "뜻이 있는 것은 자리가 아니라 누가 누구와 이어졌는지입니다."
            : "What matters is not where the dots are, but who is joined to whom.",
        ),
      ],
    },
    {
      label: ko ? "방향과 무게" : "Direction, weight",
      frames: [
        f(
          roads,
          {},
          ko
            ? "네 곳과 그 사이의 길입니다. 그냥 선이면 양쪽으로 다닐 수 있습니다."
            : "Four places and the roads between them. A plain line can be used both ways.",
        ),
        f(
          roads,
          { oneWay: true },
          ko
            ? "한쪽으로만 다니는 길은 화살표로 그립니다. 방향이 있는 그래프입니다."
            : "A road that only goes one way is an arrow. This is a directed graph.",
        ),
        f(
          roads,
          { oneWay: true, good: linesOf(["C", "D", "A"]), other: linesOf(["A", "C"]) },
          ko
            ? "A 에서 C 로는 바로 가지만, C 에서 A 로는 D 를 거쳐야 합니다."
            : "From A to C there is a direct road. From C to A you have to go through D.",
        ),
        f(
          roads,
          { oneWay: true, cost: true },
          ko
            ? "길마다 걸리는 시간을 적었습니다. 무게가 있는 그래프입니다."
            : "Now each road has its travel time. This is a weighted graph.",
        ),
        f(
          roads,
          {
            oneWay: true,
            cost: true,
            good: linesOf(["A", "B", "C"]),
            other: linesOf(["A", "C"]),
            sum: `3 + 4 = ${costOf(["A", "B", "C"])}`,
          },
          ko
            ? "A 에서 C 까지 바로 가면 9, B 를 거치면 7 입니다. 더 건너는 길이 더 빠릅니다."
            : "Straight from A to C takes 9, through B it takes 7. The path with more roads is faster.",
        ),
      ],
    },
  ];
}

export function describe(s: DrawState): string {
  const mark = s.oneWay ? ">" : "-";
  const parts = [
    `${s.shape}: ${s.lines.map(([a, b]) => `${a}${mark}${b}`).join(" ") || s.dots.join(" ")}`,
  ];
  if (s.at) parts.push(`neighbors of ${s.at}: ${s.near.join(" ")}`);
  if (s.good.length) parts.push(`green ${s.good.join(" ")}`);
  if (s.other.length) parts.push(`orange ${s.other.join(" ")}`);
  if (s.cost) parts.push(`minutes ${ROADS.map(([a, b, c]) => `${a}>${b} ${c}`).join(", ")}`);
  if (s.sum) parts.push(s.sum);
  return parts.join("; ");
}
