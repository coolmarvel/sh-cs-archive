// 위상 정렬 (DSA-002). 김밥을 만드는 일 일곱 가지를 먼저 할 것부터 한 줄로 세운다.
// 방법은 둘이다: 기다리는 것이 없는 일부터 꺼내기, 깊이 우선으로 돌며 나온 차례를 뒤집기.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";
import type { Id } from "../graph-dots-and-lines/graph";
import { walkFrom, type WalkStep } from "../dfs-one-way-down/walk";

export const JOBS = ["shop", "rice", "table", "fry", "roll", "slice", "eat"] as const;
export type Arrow = readonly [Id, Id];

/** 앞의 일이 끝나야 뒤의 일을 할 수 있다 */
export const ARROWS: readonly Arrow[] = [
  ["shop", "fry"],
  ["rice", "roll"],
  ["fry", "roll"],
  ["roll", "slice"],
  ["slice", "eat"],
  ["table", "eat"],
];
/** 잘못 적은 화살표. 넣으면 볶기, 말기, 썰기가 돌고 돈다 */
export const WRONG: Arrow = ["slice", "fry"];

export const NAMES: Readonly<Record<Id, { ko: string; en: string }>> = {
  shop: { ko: "장보기", en: "Shop" },
  rice: { ko: "밥", en: "Rice" },
  table: { ko: "상", en: "Table" },
  fry: { ko: "볶기", en: "Fry" },
  roll: { ko: "말기", en: "Roll" },
  slice: { ko: "썰기", en: "Slice" },
  eat: { ko: "먹기", en: "Eat" },
};

export const nexts = (arrows: readonly Arrow[], v: Id): Id[] =>
  JOBS.filter((w) => arrows.some(([a, b]) => a === v && b === w));

export interface CountStep {
  /** 방금 꺼낸 일 */
  out: Id | null;
  /** 줄을 선 일. 기다리는 것이 없다 */
  ready: readonly Id[];
  /** 아직 기다리는 앞일의 수 */
  waits: Readonly<Record<Id, number>>;
  /** 꺼낸 차례 */
  order: readonly Id[];
}

/** 기다리는 것이 없는 일부터 꺼낸다 */
export function byCount(jobs: readonly Id[], arrows: readonly Arrow[]): CountStep[] {
  let waits: Record<Id, number> = Object.fromEntries(
    jobs.map((j) => [j, arrows.filter(([, b]) => b === j).length]),
  );
  let ready = jobs.filter((j) => waits[j] === 0);
  let order: Id[] = [];
  const steps: CountStep[] = [{ out: null, ready, waits, order }];
  while (ready.length) {
    const [v, ...rest] = ready;
    const after = arrows.filter(([a]) => a === v).map(([, b]) => b);
    waits = { ...waits };
    for (const w of after) waits[w]--;
    ready = [...rest, ...jobs.filter((j) => after.includes(j) && waits[j] === 0)];
    order = [...order, v];
    steps.push({ out: v, ready, waits, order });
  }
  return steps;
}

/** 표시 없는 일이 남아 있는 동안 깊이 우선으로 돈다 */
export function byExit(jobs: readonly Id[], arrows: readonly Arrow[]): WalkStep[] {
  const steps: WalkStep[] = [];
  for (const j of jobs) {
    const last = steps[steps.length - 1];
    if (last?.seen.includes(j)) continue;
    steps.push(
      ...walkFrom(
        (v) => jobs.filter((w) => arrows.some(([a, b]) => a === v && b === w)),
        j,
        last?.seen,
        last?.left,
      ),
    );
  }
  return steps;
}

/** 모든 화살표가 앞에서 뒤로 가는가 */
export const fits = (order: readonly Id[], arrows: readonly Arrow[]) =>
  arrows.every(([a, b]) => order.indexOf(a) < order.indexOf(b));

export const COUNT = byCount(JOBS, ARROWS);
export const EXIT = byExit(JOBS, ARROWS);
export const STUCK = byCount(JOBS, [...ARROWS, WRONG]);

export interface OrderState {
  view: "count" | "exit" | "stuck";
  out: Id | null;
  ready: readonly Id[];
  waits: Readonly<Record<Id, number>>;
  path: readonly Id[];
  /** 줄에 놓인 일. 빈자리는 null */
  line: readonly (Id | null)[];
  /** 줄을 다 읽었다 */
  end: boolean;
  /** 돌고 도는 셋을 짚는다 */
  loop: boolean;
}

export const LOOP: readonly Id[] = ["fry", "roll", "slice"];

export function scenarios(locale: Locale): Scenario<OrderState>[] {
  const ko = locale === "ko";
  const pad = (xs: readonly Id[], from: "left" | "right"): (Id | null)[] => {
    const empty = Array<null>(JOBS.length - xs.length).fill(null);
    return from === "left" ? [...xs, ...empty] : [...empty, ...xs];
  };
  const count = (
    view: "count" | "stuck",
    i: number,
    caption: string,
    more: Partial<OrderState> = {},
  ): Frame<OrderState> => {
    const s = (view === "count" ? COUNT : STUCK)[i];
    return {
      state: {
        view,
        out: s.out,
        ready: s.ready,
        waits: s.waits,
        path: [],
        line: pad(s.order, "left"),
        end: false,
        loop: false,
        ...more,
      },
      caption,
    };
  };
  const exit = (
    who: Id,
    kind: "in" | "out",
    caption: string,
    more: Partial<OrderState> = {},
  ): Frame<OrderState> => {
    const s = EXIT.find((x) => x.who === who && x.kind === kind)!;
    return {
      state: {
        view: "exit",
        out: kind === "out" ? who : null,
        ready: [],
        waits: {},
        path: s.path,
        line: pad([...s.left].reverse(), "right"),
        end: false,
        loop: false,
        ...more,
      },
      caption,
    };
  };
  return [
    {
      label: ko ? "기다릴 것 없는 일부터" : "Nothing to wait for",
      frames: [
        count(
          "count",
          0,
          ko
            ? "숫자는 먼저 끝나야 하는 일의 수입니다. 0 인 셋은 지금 바로 할 수 있습니다."
            : "The number counts the jobs that must be done first. The three with 0 can start now.",
        ),
        count(
          "count",
          1,
          ko
            ? "장보기를 꺼내 줄에 놓습니다. 볶기의 1 이 0 이 되어 할 수 있게 됐습니다."
            : "Take Shop and put it in the line. Fry goes from 1 to 0, so it is ready.",
        ),
        count(
          "count",
          2,
          ko
            ? "밥을 꺼냅니다. 말기의 2 가 1 이 됐습니다. 아직 볶기를 기다립니다."
            : "Take Rice. Roll goes from 2 to 1. It is still waiting for Fry.",
        ),
        count(
          "count",
          3,
          ko ? "상을 꺼냅니다. 먹기의 2 가 1 이 됐습니다." : "Take Table. Eat goes from 2 to 1.",
        ),
        count(
          "count",
          4,
          ko ? "볶기를 꺼냅니다. 말기가 0 이 됐습니다." : "Take Fry. Roll is down to 0.",
        ),
        count(
          "count",
          7,
          ko
            ? "말기, 썰기, 먹기가 차례로 0 이 되어 나왔습니다. 화살표는 모두 앞에서 뒤로 갑니다."
            : "Roll, Slice and Eat reach 0 in turn. Every arrow now runs from left to right.",
          { end: true },
        ),
      ],
    },
    {
      label: ko ? "나온 차례 뒤집기" : "Reverse the exits",
      frames: [
        exit(
          "eat",
          "in",
          ko
            ? "장보기에서 화살표를 따라 막힐 때까지 갑니다. 먹기에서 막혔습니다."
            : "From Shop, follow the arrows until we are stuck. That happens at Eat.",
        ),
        exit(
          "eat",
          "out",
          ko
            ? "맨 먼저 나온 먹기를 줄의 맨 끝에 놓습니다. 뒤에 할 일이 없다는 뜻입니다."
            : "Eat is the first one we leave. It goes to the far end: nothing comes after it.",
        ),
        exit(
          "shop",
          "out",
          ko
            ? "썰기, 말기, 볶기, 장보기가 차례로 나옵니다. 나올 때마다 그 앞에 놓습니다."
            : "Then we leave Slice, Roll, Fry and Shop. Each goes in front of the ones before.",
        ),
        exit(
          "rice",
          "out",
          ko
            ? "아직 안 간 밥에서 다시 돕니다. 말기에서는 이미 나왔으니 밥도 바로 나와 맨 앞에 놓입니다."
            : "Rice is still unseen, so start there. Roll is done, so Rice goes straight to the front.",
        ),
        exit(
          "table",
          "out",
          ko
            ? "상도 마찬가지입니다. 앞의 것과 차례는 다르지만 화살표는 모두 앞에서 뒤로 갑니다."
            : "The same for Table. The order differs from before, yet every arrow runs left to right.",
          { end: true },
        ),
      ],
    },
    {
      label: ko ? "돌고 돌면" : "Going in circles",
      frames: [
        count(
          "stuck",
          0,
          ko
            ? "누가 '볶기 전에 썰기'라는 화살표를 더했습니다. 채소 썰기를 말한 것이었습니다."
            : "Someone added: slice before you fry. They meant slicing the vegetables.",
        ),
        count(
          "stuck",
          3,
          ko
            ? "장보기, 밥, 상은 그대로 나옵니다. 그런데 0 이 된 일이 하나도 없습니다."
            : "Shop, Rice and Table come out as before. But now no job has reached 0.",
        ),
        count(
          "stuck",
          3,
          ko
            ? "볶기는 썰기를, 썰기는 말기를, 말기는 볶기를 기다립니다. 사이클입니다."
            : "Fry waits for Slice, Slice for Roll, and Roll for Fry. That is a cycle.",
          { loop: true },
        ),
        count(
          "stuck",
          3,
          ko
            ? "일곱 가운데 셋만 나왔습니다. 다 나오지 못했다면 어딘가에 사이클이 있습니다."
            : "Only three of the seven came out. If some are left over, there is a cycle somewhere.",
          { loop: true, end: true },
        ),
      ],
    },
  ];
}

export function describe(s: OrderState): string {
  const line = s.line.map((x) => x ?? "_").join(" ");
  if (s.view === "exit") return `exit: path ${s.path.join(" ") || "none"}, line ${line}`;
  return `${s.view}: waits ${JOBS.map((j) => `${j} ${s.waits[j]}`).join(", ")}; ready ${
    s.ready.join(" ") || "none"
  }; line ${line}${s.loop ? `; cycle ${LOOP.join(" ")}` : ""}${s.end ? "; done" : ""}`;
}
