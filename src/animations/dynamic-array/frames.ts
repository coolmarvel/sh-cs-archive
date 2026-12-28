// 늘어나는 배열: 가득 차면 더 큰 곳으로 옮긴다 (DSA-010). 두 배로 늘리기와 한 칸씩 늘리기를 실제로 돌려 옮긴 수를 센다.
// 첫 시나리오는 네 칸이 가득 찬 배열에 하나를 더하는 일, 나머지 둘은 한 칸에서 시작해 넣을 때마다 옮긴 수다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";

export const START = ["A", "B", "C", "D"] as const;
export const MORE = ["E", "F", "G", "H"] as const;

export interface GrowState {
  kind: "grow";
  /** 옛 배열의 칸. 버렸으면 null */
  old: readonly (string | null)[] | null;
  /** 새 배열의 칸. 아직 없으면 null */
  fresh: readonly (string | null)[] | null;
  /** 넣으려고 기다리는 것 */
  waiting: string | null;
  copied: number;
  /** 다시 가득 찼나 */
  full: boolean;
}

export type Policy = "double" | "one";

/** 한 칸에서 시작해 n 개를 하나씩 넣을 때, 넣을 때마다 옮긴 개수 */
export function copiesPerAdd(n: number, policy: Policy): number[] {
  let capacity = 1;
  const out: number[] = [];
  for (let size = 0; size < n; size++) {
    let copied = 0;
    if (size === capacity) {
      copied = size;
      capacity = policy === "double" ? capacity * 2 : capacity + 1;
    }
    out.push(copied);
  }
  return out;
}
export const total = (list: readonly number[]) => list.reduce((a, b) => a + b, 0);
/** 소수점 아래 한 자리까지의 평균 글 */
export const averageText = (sum: number, n: number) => (sum / n).toFixed(1);

export interface CostState {
  kind: "cost";
  policy: Policy;
  /** 넣을 때마다 옮긴 개수 */
  costs: readonly number[];
  /** 평균을 보여 주나 */
  average: boolean;
  /** 천 번 넣었을 때의 두 합을 견주나 */
  compare: boolean;
}

export type DynamicState = GrowState | CostState;
/** 그래프에 그리는 넣기의 수, 멀리 견주는 수 */
export const COLUMNS = 9;
export const FAR = 1000;

export function scenarios(locale: Locale): Scenario<DynamicState>[] {
  const ko = locale === "ko";
  const pad = (list: readonly string[], n: number) =>
    Array.from({ length: n }, (_, i) => list[i] ?? null);
  const grow = (s: Omit<GrowState, "kind">, caption: string): Frame<DynamicState> => ({
    state: { kind: "grow", ...s },
    caption,
  });
  const cost = (
    policy: Policy,
    n: number,
    caption: string,
    more: { average?: boolean; compare?: boolean } = {},
  ): Frame<DynamicState> => ({
    state: {
      kind: "cost",
      policy,
      costs: copiesPerAdd(n, policy),
      average: false,
      compare: false,
      ...more,
    },
    caption,
  });
  const four = pad(START, 4);
  const sums = (n: number) => ({
    double: total(copiesPerAdd(n, "double")),
    one: total(copiesPerAdd(n, "one")),
  });
  const num = (n: number) => n.toLocaleString("en-US");
  return [
    {
      label: ko ? "옮기기" : "Moving house",
      frames: [
        grow(
          { old: four, fresh: null, waiting: "E", copied: 0, full: true },
          ko
            ? "네 칸짜리 배열이 가득 찼습니다. 하나 더 넣으려는데 바로 뒤에는 다른 값이 있을 수 있습니다."
            : "An array of four cells is full. One more is to go in, but other data may stand right behind it.",
        ),
        grow(
          { old: four, fresh: pad([], 8), waiting: "E", copied: 0, full: false },
          ko
            ? "그래서 다른 곳에 두 배인 여덟 칸을 새로 얻습니다."
            : "So a new array with twice as many cells, eight, is taken somewhere else.",
        ),
        grow(
          { old: four, fresh: pad(START, 8), waiting: "E", copied: 4, full: false },
          ko
            ? "든 것 네 개를 모두 옮겨 적습니다. 늘릴 때 드는 비용이 이것입니다."
            : "All four values are copied over. This is what growing costs.",
        ),
        grow(
          { old: null, fresh: pad([...START, "E"], 8), waiting: null, copied: 4, full: false },
          ko
            ? "E 를 넣고 옛 배열은 버립니다. 든 것은 다섯, 칸은 여덟입니다."
            : "E goes in and the old array is thrown away. It holds five values and has eight cells.",
        ),
        grow(
          { old: null, fresh: pad([...START, ...MORE], 8), waiting: null, copied: 0, full: true },
          ko
            ? "F, G, H 는 빈 칸에 적기만 했습니다. 다시 가득 찼으니 다음에는 여덟 개를 옮깁니다."
            : "F, G and H just went into free cells. It is full again, so next time eight values move.",
        ),
      ],
    },
    {
      label: ko ? "두 배로 늘리면" : "Doubling",
      frames: [
        cost(
          "double",
          1,
          ko
            ? "한 칸에서 시작해 하나씩 넣습니다. 기둥은 넣을 때마다 옮긴 개수입니다."
            : "Starting with one cell, values go in one by one. A column shows how many were copied then.",
        ),
        cost(
          "double",
          4,
          ko
            ? "둘째에 1개, 셋째에 2개를 옮겼습니다. 넷째는 빈 칸이 있어 0 입니다."
            : "The second copied 1 and the third 2. The fourth found a free cell and copied 0.",
        ),
        cost(
          "double",
          8,
          ko
            ? "다섯째에 4개를 옮깁니다. 그 덕에 여섯째부터 여덟째까지는 0 입니다."
            : "The fifth copies 4. Thanks to that, the sixth to the eighth copy 0.",
        ),
        cost(
          "double",
          COLUMNS,
          ko
            ? `아홉째에 8개를 옮깁니다. 아홉 번에 옮긴 것은 모두 ${sums(COLUMNS).double}개입니다.`
            : `The ninth copies 8. In nine rounds, ${sums(COLUMNS).double} values were copied in all.`,
        ),
        cost(
          "double",
          COLUMNS,
          ko
            ? `한 번 평균은 ${averageText(sums(COLUMNS).double, COLUMNS)}개입니다. 아무리 많이 넣어도 평균은 2 를 넘지 않습니다.`
            : `That is ${averageText(sums(COLUMNS).double, COLUMNS)} per round. However many go in, the average never goes above 2.`,
          { average: true },
        ),
      ],
    },
    {
      label: ko ? "한 칸씩 늘리면" : "One cell at a time",
      frames: [
        cost(
          "one",
          1,
          ko
            ? "이번에는 가득 찰 때마다 딱 한 칸만 늘립니다."
            : "This time the array grows by just one cell whenever it is full.",
        ),
        cost(
          "one",
          4,
          ko
            ? "남는 칸이 없으니 넣을 때마다 든 것을 모두 옮깁니다."
            : "There is never a spare cell, so every round copies everything held so far.",
        ),
        cost(
          "one",
          COLUMNS,
          ko
            ? `아홉 번에 ${sums(COLUMNS).one}개입니다. 두 배로 늘릴 때는 ${sums(COLUMNS).double}개였습니다.`
            : `That is ${sums(COLUMNS).one} in nine rounds. With doubling it was ${sums(COLUMNS).double}.`,
        ),
        cost(
          "one",
          COLUMNS,
          ko
            ? `천 번이면 ${num(sums(FAR).one)}개와 ${num(sums(FAR).double)}개입니다. 넣을수록 벌어집니다.`
            : `After a thousand rounds it is ${num(sums(FAR).one)} against ${num(sums(FAR).double)}. The gap keeps growing.`,
          { compare: true },
        ),
      ],
    },
  ];
}

export function describe(s: DynamicState): string {
  if (s.kind === "cost")
    return `${s.policy === "double" ? "doubling" : "one cell at a time"}: copies ${s.costs.join(" ")}, total ${total(s.costs)}`;
  const show = (a: readonly (string | null)[] | null) =>
    a ? `[${a.map((c) => c ?? "-").join(" ")}]` : "none";
  return `old ${show(s.old)}, new ${show(s.fresh)}, copied ${s.copied}${s.waiting ? `, ${s.waiting} waiting` : ""}`;
}
