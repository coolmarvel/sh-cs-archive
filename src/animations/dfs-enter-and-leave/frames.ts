// 들어갈 때와 나올 때 (DSA-002). 폴더 일곱을 돌며 번호를 적고, 나올 때 크기를 더하고, 두 번호로 안에 있는지 답한다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";
import type { Id } from "../graph-dots-and-lines/graph";
import { walkFrom, type WalkStep } from "../dfs-one-way-down/walk";

/** 폴더와 그 안에 바로 든 폴더 */
export const INSIDE: Readonly<Record<Id, readonly Id[]>> = {
  A: ["B", "C"],
  B: ["D", "E"],
  C: ["F", "G"],
  D: [],
  E: [],
  F: [],
  G: [],
};
export const FOLDERS = Object.keys(INSIDE);

/** 폴더에 바로 든 파일의 크기 (MB) */
export const OWN: Readonly<Record<Id, number>> = { A: 1, B: 2, C: 1, D: 5, E: 3, F: 4, G: 2 };

export const STEPS: WalkStep[] = walkFrom((v) => INSIDE[v], "A");

/** 들어간 번호와 나온 번호. 걸음마다 번호가 하나씩 오른다 */
export const NUMBERS: Readonly<Record<Id, readonly [number, number]>> = Object.fromEntries(
  FOLDERS.map((id) => [
    id,
    [
      STEPS.findIndex((s) => s.kind === "in" && s.who === id) + 1,
      STEPS.findIndex((s) => s.kind === "out" && s.who === id) + 1,
    ],
  ]),
);

/** 나온 차례로 더하면 안쪽 폴더의 합이 늘 먼저 나와 있다 */
export const TOTAL: Readonly<Record<Id, number>> = STEPS.filter((s) => s.kind === "out").reduce<
  Record<Id, number>
>((sum, { who }) => ({ ...sum, [who]: INSIDE[who].reduce((n, x) => n + sum[x], OWN[who]) }), {});

/** outer 의 두 번호가 inner 의 두 번호를 품는가 */
export const holds = (outer: Id, inner: Id) =>
  NUMBERS[outer][0] < NUMBERS[inner][0] && NUMBERS[inner][1] < NUMBERS[outer][1];

export interface VisitState {
  view: "numbers" | "sizes" | "bars";
  /** 지금까지 적은 번호의 수 */
  clock: number;
  path: readonly Id[];
  left: readonly Id[];
  /** 안에 있는지 묻는 두 폴더: 바깥쪽, 안쪽 */
  ask: readonly [Id, Id] | null;
  /** 다 알아본 뒤 */
  end: boolean;
}

export function scenarios(locale: Locale): Scenario<VisitState>[] {
  const ko = locale === "ko";
  const f = (s: Partial<VisitState>, caption: string): Frame<VisitState> => ({
    state: { view: "numbers", clock: 0, path: [], left: [], ask: null, end: false, ...s },
    caption,
  });
  const after = (view: VisitState["view"], who: Id, kind: "in" | "out", caption: string) => {
    const i = STEPS.findIndex((s) => s.who === who && s.kind === kind);
    return f({ view, clock: i + 1, path: STEPS[i].path, left: STEPS[i].left }, caption);
  };
  const num = (who: Id, kind: "in" | "out", caption: string) =>
    after("numbers", who, kind, caption);
  const size = (who: Id, caption: string) => after("sizes", who, "out", caption);
  const bars = (ask: VisitState["ask"], end: boolean, caption: string) =>
    f({ view: "bars", clock: STEPS.length, left: STEPS[STEPS.length - 1].left, ask, end }, caption);
  return [
    {
      label: ko ? "두 번호" : "Two numbers",
      frames: [
        num(
          "A",
          "in",
          ko
            ? "폴더 A 에 들어가며 1 을 적습니다. 들어갈 때와 나올 때마다 번호가 하나씩 오릅니다."
            : "We enter folder A and write 1. The number goes up by one at every entry and every exit.",
        ),
        num(
          "B",
          "in",
          ko ? "안에 있는 B 로 들어갑니다. 2 입니다." : "Into B, which is inside A. That is 2.",
        ),
        num(
          "D",
          "in",
          ko ? "더 안쪽의 D 로 들어갑니다. 3 입니다." : "Further in, to D. That is 3.",
        ),
        num(
          "D",
          "out",
          ko
            ? "D 안에는 폴더가 없습니다. 나오며 4 를 적습니다."
            : "There are no folders inside D. On the way out we write 4.",
        ),
        num(
          "E",
          "out",
          ko ? "E 에 들어갔다 나오며 5 와 6 을 적습니다." : "In and out of E: we write 5 and 6.",
        ),
        num(
          "B",
          "out",
          ko
            ? "안의 둘이 끝났으니 B 에서 나옵니다. 7 입니다."
            : "Both folders inside are finished, so we leave B. That is 7.",
        ),
        num(
          "C",
          "out",
          ko
            ? "C 쪽도 똑같습니다. 8 에 들어가 13 에 나옵니다."
            : "The C side goes the same way. In at 8, out at 13.",
        ),
        num(
          "A",
          "out",
          ko
            ? "A 는 맨 먼저 들어가 맨 나중에 나옵니다. 일곱 폴더에 번호 열넷입니다."
            : "A is the first one in and the last one out. Seven folders, fourteen numbers.",
        ),
      ],
    },
    {
      label: ko ? "크기 더하기" : "Adding sizes",
      frames: [
        f(
          { view: "sizes" },
          ko
            ? "숫자는 폴더에 바로 든 파일의 크기입니다. A 는 안쪽까지 모두 얼마일까요?"
            : "The numbers are the files directly in each folder. How big is A with all that is inside?",
        ),
        size(
          "D",
          ko
            ? "D 에서 나옵니다. 안에 폴더가 없으니 5 그대로입니다."
            : "We leave D. It has no folders inside, so its total is just 5.",
        ),
        size("E", ko ? "E 에서 나옵니다. 3 입니다." : "We leave E. Its total is 3."),
        size(
          "B",
          ko
            ? "B 에서 나올 때는 안의 둘을 이미 압니다. 2 에 5 와 3 을 더해 10 입니다."
            : "When we leave B, both inner totals are known. 2 plus 5 plus 3 makes 10.",
        ),
        size(
          "C",
          ko
            ? "C 쪽도 나오며 더합니다. 1 에 4 와 2 를 더해 7 입니다."
            : "The C side adds up on the way out too. 1 plus 4 plus 2 makes 7.",
        ),
        size(
          "A",
          ko
            ? "마지막으로 A 입니다. 1 에 10 과 7 을 더해 모두 18MB 입니다."
            : "A comes last. 1 plus 10 plus 7 makes 18 MB in all.",
        ),
      ],
    },
    {
      label: ko ? "안에 있나" : "Is it inside?",
      frames: [
        bars(
          null,
          false,
          ko
            ? "들어간 번호부터 나온 번호까지 막대로 그렸습니다. 안에 든 폴더는 안쪽에 놓입니다."
            : "A bar runs from the entry number to the exit number. Inner folders sit under outer ones.",
        ),
        bars(
          ["B", "D"],
          false,
          ko
            ? "D 는 B 안에 있을까요? 2 ~ 7 이 3 ~ 4 를 품습니다. 안에 있습니다."
            : "Is D inside B? The bar 2 to 7 covers 3 to 4. Yes, it is.",
        ),
        bars(
          ["C", "E"],
          false,
          ko
            ? "E 는 C 안에 있을까요? 5 ~ 6 은 8 ~ 13 밖입니다. 안에 없습니다."
            : "Is E inside C? The bar 5 to 6 lies outside 8 to 13. No, it is not.",
        ),
        bars(
          null,
          true,
          ko
            ? "두 막대는 품거나 떨어져 있을 뿐, 걸치지 않습니다. 번호 넷만 견주면 답이 나옵니다."
            : "Two bars are nested or apart, never half and half. Comparing four numbers is enough.",
        ),
      ],
    },
  ];
}

export function describe(s: VisitState): string {
  if (s.view === "bars") {
    const [o, i] = s.ask ?? [];
    return o && i
      ? `bars: is ${i} inside ${o}? ${holds(o, i) ? "yes" : "no"}`
      : `bars: ${FOLDERS.map((x) => `${x} ${NUMBERS[x].join("-")}`).join(", ")}${s.end ? ", done" : ""}`;
  }
  const at = s.path[s.path.length - 1] ?? "outside";
  if (s.view === "sizes")
    return `sizes: at ${at}, totals ${s.left.map((x) => `${x} ${TOTAL[x]}`).join(", ") || "none"}`;
  return `numbers: at ${at}, last number ${s.clock}, left ${s.left.join(" ") || "none"}`;
}
