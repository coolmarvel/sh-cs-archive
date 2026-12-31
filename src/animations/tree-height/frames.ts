// 높이 (DSA-009). 같은 값도 넣는 차례에 따라 한 줄이 되기도 하고 고르게 퍼지기도 한다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import { josa, plural } from "@/lib/josa";
import { numbers, sceneInput } from "@/lib/player/input";
import type { Frame } from "@/lib/player/player";
import {
  build,
  height,
  inOrder,
  insert,
  pathTo,
  spotsOf,
  type Spot,
} from "../bst-find-and-insert/tree";

export const SORTED = [10, 20, 30, 40, 50, 60] as const;
export const MIXED = [40, 20, 60, 10, 30, 50] as const;
/** 층마다 꽉 찬 나무를 만드는 차례 */
export const FULL = [40, 20, 60, 10, 30, 50, 70] as const;
export const TARGET = 60;

export interface HeightState {
  spots: readonly Spot[];
  columns: readonly string[];
  /** 아직 넣지 않은 값 */
  waiting: readonly number[];
  /** 넣을 값은 모두 몇 개인가 */
  total: number;
  /** 이번 단계에 넣은 노드 */
  fresh: readonly string[];
  /** 찾으며 견준 노드. 찾는 값이 없으면 맨 위에서 가장 깊은 노드까지의 길 */
  path: readonly string[];
  target: number | null;
  height: number;
  /** 이 시나리오에서 자리를 잡아 둘 층 수 */
  levels: number;
  /** 층이 height 개일 때 들어가는 수. 층을 세는 시나리오에서만 */
  room: number | null;
}

/** 층이 h 개면 들어가는 노드 수 */
export const roomFor = (h: number) => 2 ** h - 1;

/** 앞의 count 개를 넣은 모습. 그 가운데 끝의 fresh 개가 이번에 넣은 것이다 */
const step = (
  keys: readonly number[],
  count: number,
  fresh: number,
  caption: string,
  extra: Partial<HeightState> = {},
): Frame<HeightState> => {
  const tree = build(...keys.slice(0, count));
  return {
    state: {
      spots: spotsOf(tree),
      columns: inOrder(build(...keys)).map((n) => n.id),
      waiting: keys.slice(count),
      total: keys.length,
      fresh: keys.slice(count - fresh, count).map((k) => `n${k}`),
      path: [],
      target: null,
      height: height(tree),
      levels: height(build(...keys)),
      room: null,
      ...extra,
    },
    caption,
  };
};

/** 직접 입력: 적은 차례대로 하나씩 넣고, 끝에 가장 깊은 길을 짚어 높이를 센다 */
export const input = sceneInput({
  fields: [
    numbers({
      label: { ko: "넣을 값", en: "Values to insert" },
      start: "40 20 60 10 30 50 70",
      count: [2, 7],
      range: [0, 99],
    }),
  ],
  samples: [
    ["2 1"],
    ["10 20 30 40 50 60 70"],
    ["99 98 97 96 95 94 93"],
    ["10 90 20 80 30 70 40"],
    ["5 5 5"],
    ["30 10 30 50 10"],
  ],
  frames: (locale, keys) => {
    const say = (ko: string, en: string) => (locale === "ko" ? ko : en);
    const tree = build(...keys);
    const n = inOrder(tree).length;
    const tall = height(tree);
    /** 이만큼을 담는 가장 낮은 높이 */
    const least = Math.ceil(Math.log2(n + 1));
    const deepest = spotsOf(tree).find((s) => s.depth === tall - 1)!;
    return [
      ...keys.map((key, i) => {
        if (i === 0)
          return step(
            keys,
            1,
            1,
            say(
              `${keys.length}개를 적은 차례대로 넣습니다. 먼저 ${josa(key, "이", "가")} 맨 위에 놓입니다.`,
              `Your ${keys.length} values go in, in the order you typed. First, ${key} takes the top.`,
            ),
          );
        const before = build(...keys.slice(0, i));
        const up = pathTo(before, key).at(-1)!;
        if (up.key === key)
          return step(
            keys,
            i + 1,
            1,
            say(
              `${josa(key, "은", "는")} 이미 있습니다. 같은 값은 또 넣지 않습니다.`,
              `${key} is already there. The same value does not go in twice.`,
            ),
          );
        const now = height(insert(before, key));
        return step(
          keys,
          i + 1,
          1,
          say(
            `${josa(key, "은", "는")} ${up.key} 의 ${key < up.key ? "왼쪽" : "오른쪽"} 아래에 놓입니다. ` +
              (now > height(before)
                ? `층이 하나 늘어 높이가 ${now} 입니다.`
                : `높이는 그대로 ${now} 입니다.`),
            `${key} goes below ${up.key}, on the ${key < up.key ? "left" : "right"}. ` +
              (now > height(before)
                ? `That is a new level: the height is ${now}.`
                : `The height is still ${now}.`),
          ),
        );
      }),
      step(
        keys,
        keys.length,
        0,
        say(
          `가장 깊은 길에 ${tall}개가 있으니 높이는 ${tall} 입니다. ` +
            (tall === least
              ? `${n}개를 담는 가장 낮은 높이입니다.`
              : `고르게 퍼졌다면 높이 ${least} 이면 됩니다.`),
          `The deepest path has ${plural(tall, "node")}, so the height is ${tall}. ` +
            (tall === least
              ? `A tree of ${n} cannot be lower.`
              : `Spread evenly, ${n} nodes need only ${least} levels.`),
        ),
        { path: pathTo(tree, deepest.key).map((x) => x.id) },
      ),
    ];
  },
});

export function scenarios(locale: Locale): Scenario<HeightState>[] {
  const ko = locale === "ko";
  const find = (keys: readonly number[], caption: string) =>
    step(keys, keys.length, 0, caption, {
      path: pathTo(build(...keys), TARGET).map((n) => n.id),
      target: TARGET,
    });
  return [
    {
      label: ko ? "작은 것부터 넣으면" : "Smallest first",
      frames: [
        step(
          SORTED,
          1,
          1,
          ko
            ? "여섯 값을 작은 것부터 차례로 넣습니다. 먼저 10 이 맨 위에 놓입니다."
            : "Six values go in, smallest first. To begin with, 10 takes the top.",
        ),
        step(
          SORTED,
          2,
          1,
          ko
            ? "20 은 10 보다 크니 오른쪽 아래입니다."
            : "20 is greater than 10, so it goes below to the right.",
        ),
        step(
          SORTED,
          3,
          1,
          ko
            ? "30 은 10 보다도, 20 보다도 큽니다. 또 오른쪽 아래입니다."
            : "30 is greater than 10 and greater than 20. Below to the right again.",
        ),
        step(
          SORTED,
          6,
          3,
          ko
            ? "새 값이 늘 가장 크니 오른쪽으로만 이어집니다. 갈림길이 하나도 없습니다."
            : "Each new value is the greatest so far, so it only grows to the right. There is no fork at all.",
        ),
        find(
          SORTED,
          ko
            ? "60 을 찾으려면 여섯 개를 모두 견줍니다. 한 번에 하나밖에 버리지 못합니다."
            : "Finding 60 now takes all six comparisons. Each one rules out just a single node.",
        ),
      ],
    },
    {
      label: ko ? "섞어 넣으면" : "In mixed order",
      frames: [
        step(
          MIXED,
          1,
          1,
          ko
            ? "똑같은 여섯 값을 차례만 바꿔 넣습니다. 이번에는 40 이 먼저입니다."
            : "The same six values, in another order. This time 40 goes first.",
        ),
        step(
          MIXED,
          3,
          2,
          ko
            ? "20 은 왼쪽, 60 은 오른쪽으로 갑니다. 처음부터 양쪽으로 갈라졌습니다."
            : "20 goes left and 60 goes right. It forks from the very start.",
        ),
        step(
          MIXED,
          6,
          3,
          ko
            ? "나머지 셋도 빈자리를 찾아 들어갑니다. 높이는 3 입니다."
            : "The other three find their places too. The height is 3.",
        ),
        find(
          MIXED,
          ko
            ? "60 을 찾는 데 두 개만 견줍니다. 값은 같은데 넣은 차례가 모양을 바꾸었습니다."
            : "Finding 60 takes two comparisons. Same values, but the order they came in changed the shape.",
        ),
      ],
    },
    {
      label: ko ? "층마다 두 배" : "Twice per level",
      frames: [
        step(
          FULL,
          1,
          1,
          ko ? "맨 위층에는 하나만 들어갑니다." : "The top level has room for just one.",
          {
            waiting: [],
            room: roomFor(1),
          },
        ),
        step(
          FULL,
          3,
          2,
          ko
            ? "둘째 층에는 둘입니다. 하나마다 자식 자리가 둘씩 있기 때문입니다."
            : "The second level takes two, because each node has places for two children.",
          { waiting: [], room: roomFor(2) },
        ),
        step(
          FULL,
          7,
          4,
          ko
            ? "셋째 층에는 넷입니다. 세 층이 꽉 차면 모두 일곱입니다."
            : "The third takes four. Three full levels make seven in all.",
          { waiting: [], room: roomFor(3) },
        ),
        step(
          FULL,
          7,
          0,
          ko
            ? "층이 하나 늘면 두 배보다 하나 더 들어갑니다. 스무 층이면 백만 개가 넘습니다."
            : "Each extra level makes room for twice as many, plus one. Twenty levels hold more than a million.",
          { waiting: [], height: 20, room: roomFor(20) },
        ),
      ],
    },
  ];
}

export function describe(s: HeightState): string {
  return `${s.spots.length} nodes, height ${s.height}, waiting ${s.waiting.join(" ") || "none"}${s.path.length ? `, ${s.target === null ? "deepest path" : "compared"} ${s.path.length}` : ""}${s.room === null ? "" : `, room for ${s.room}`}`;
}
