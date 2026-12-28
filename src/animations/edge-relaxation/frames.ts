// 완화 (DSA-003). 길 하나를 볼 때마다 견주고 고쳐 적는다. 보는 차례가 나쁘면 같은 길을 또 봐야 한다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";
import type { Id } from "../graph-dots-and-lines/graph";
import { TOWN, relax, roadCost, startNotes, type Notes } from "../weighted-paths/roads";

export interface RelaxState {
  view: "fix" | "order" | "settled";
  notes: Notes;
  /** 방금 본 길. 앞에서 뒤로 */
  look: readonly [Id, Id] | null;
  /** 이번 단계에 적거나 고친 곳과 앞의 값 */
  fixed: Readonly<Record<Id, number | null>>;
  /** 지금까지 본 길의 수 */
  looks: number;
  /** 더 고칠 것이 없다고 확인한 길의 수 */
  checked: number;
}

type Look = readonly [Id, Id];
/** 고치기에 좋은 차례와 나쁜 차례 */
export const GOOD: readonly Look[] = [
  ["A", "B"],
  ["A", "C"],
  ["C", "B"],
  ["C", "D"],
  ["B", "D"],
  ["D", "E"],
];
export const BAD: readonly Look[] = [
  ["A", "B"],
  ["B", "D"],
  ["D", "E"],
  ["A", "C"],
  ["C", "B"],
  ["B", "D"],
  ["D", "E"],
];

/** 차례대로 본 뒤마다 적힌 것. 첫째는 아무것도 보기 전이다 */
export function run(order: readonly Look[]): Notes[] {
  const all = [startNotes("A")];
  for (const [a, b] of order) all.push(relax(all[all.length - 1], TOWN, a, b));
  return all;
}

/** 어느 길을 어느 쪽에서 봐도 더 줄지 않는가 */
export const finished = (notes: Notes) =>
  TOWN.roads.every(
    ([a, b]) => relax(notes, TOWN, a, b) === notes && relax(notes, TOWN, b, a) === notes,
  );

/** 앞의 것에서 뒤의 것으로 바뀐 곳과 앞의 값 */
const changed = (before: Notes, after: Notes) =>
  Object.fromEntries(
    TOWN.dots
      .filter((id) => id in after && before[id]?.cost !== after[id].cost)
      .map((id) => [id, before[id]?.cost ?? null]),
  );

export function scenarios(locale: Locale): Scenario<RelaxState>[] {
  const ko = locale === "ko";
  const good = run(GOOD);
  const bad = run(BAD);
  const f = (
    s: Omit<RelaxState, "checked"> & { checked?: number },
    caption: string,
  ): Frame<RelaxState> => ({
    state: { checked: 0, ...s },
    caption,
  });
  const at = (
    view: RelaxState["view"],
    order: readonly Look[],
    notes: readonly Notes[],
    from: number,
    to: number,
    caption: string,
  ) =>
    f(
      {
        view,
        notes: notes[to],
        look: to ? order[to - 1] : null,
        fixed: changed(notes[from], notes[to]),
        looks: to,
      },
      caption,
    );
  const fix = (i: number, caption: string) => at("fix", GOOD, good, Math.max(0, i - 1), i, caption);
  const order = (from: number, to: number, caption: string) =>
    at("order", BAD, bad, from, to, caption);
  const settled = (look: Look | null, checked: number, caption: string) =>
    f(
      { view: "settled", notes: good[good.length - 1], look, fixed: {}, looks: 0, checked },
      caption,
    );
  return [
    {
      label: ko ? "견주고 고쳐 적기" : "Compare and fix",
      frames: [
        fix(
          0,
          ko
            ? "A 에서 떠나니 A 는 0 입니다. 나머지는 아직 아는 경로가 없어 물음표입니다."
            : "We leave from A, so A gets a 0. For the others we know no path yet: question marks.",
        ),
        fix(
          1,
          ko
            ? "A 에서 B 로 가는 길을 봅니다. 0 에 4 를 더해 B 에 4 를 적습니다."
            : "Look at the road from A to B. 0 plus 4 is 4, so B gets a 4.",
        ),
        fix(2, ko ? "C 에는 0 에 1 을 더한 1 을 적습니다." : "C gets 0 plus 1, which is 1."),
        fix(
          3,
          ko
            ? "C 에서 B 로 가면 1 + 2 = 3 입니다. 적힌 4 보다 작으니 3 으로 고칩니다."
            : "From C to B it is 1 + 2 = 3. That is less than the 4 written there, so we fix it.",
        ),
        fix(4, ko ? "C 에서 D 로 가면 1 + 8 = 9 입니다." : "From C to D it is 1 + 8 = 9."),
        fix(
          5,
          ko
            ? "B 에서 D 로 가면 3 + 5 = 8 입니다. 9 보다 작으니 또 고칩니다."
            : "From B to D it is 3 + 5 = 8. That is less than 9, so we fix it again.",
        ),
        fix(
          6,
          ko
            ? "E 는 8 + 3 = 11 입니다. 이제 적힌 것이 모두 가장 작은 값입니다."
            : "E gets 8 + 3 = 11. Now every number is the smallest there is.",
        ),
      ],
    },
    {
      label: ko ? "차례가 나쁘면" : "A bad order",
      frames: [
        order(
          0,
          0,
          ko
            ? "이번에는 A 에서 B, D, E 로 이어지는 길부터 봅니다."
            : "This time we start with the roads from A by B and D to E.",
        ),
        order(
          0,
          3,
          ko
            ? "길 셋을 보고 B 에 4, D 에 9, E 에 12 를 적었습니다."
            : "After three roads there is a 4 at B, a 9 at D and a 12 at E.",
        ),
        order(
          3,
          5,
          ko
            ? "이제야 C 쪽을 봅니다. C 는 1 이고, 거기서 오면 B 가 4 에서 3 으로 줍니다."
            : "Only now do we look at C. It gets a 1, and from there B drops from 4 to 3.",
        ),
        order(
          5,
          6,
          ko
            ? "D 의 9 는 B 가 4 일 때 적은 것입니다. 본 길을 또 봐서 8 로 고칩니다."
            : "The 9 at D was written when B had a 4. We look at that road again and write 8.",
        ),
        order(
          6,
          7,
          ko
            ? "E 로 가는 길도 또 봅니다. 답은 같은데, 앞에서 여섯 번 보던 것을 일곱 번 봤습니다."
            : "The road to E, once more. The answers match, but the other order took six looks, not seven.",
        ),
      ],
    },
    {
      label: ko ? "더 고칠 것이 없으면" : "Nothing left to fix",
      frames: [
        settled(
          null,
          0,
          ko
            ? "다 고친 뒤입니다. 정말 가장 작은 값인지 길마다 확인해 봅니다."
            : "All fixed. To make sure these are the smallest values, we check every road.",
        ),
        settled(
          ["A", "B"],
          1,
          ko
            ? "A 에서 B 로 바로 가면 0 + 4 = 4 입니다. 3 보다 작지 않으니 그대로 둡니다."
            : "Straight from A to B it is 0 + 4 = 4. That is not less than 3, so nothing changes.",
        ),
        settled(
          ["C", "D"],
          2,
          ko
            ? "C 에서 D 로 바로 가면 1 + 8 = 9 입니다. 8 보다 작지 않습니다."
            : "Straight from C to D it is 1 + 8 = 9. That is not less than 8.",
        ),
        settled(
          null,
          TOWN.roads.length,
          ko
            ? "나머지도 그렇습니다. 어느 길로도 더 줄지 않으면 모두 가장 작은 값입니다."
            : "The rest are the same. If no road makes a number smaller, all of them are the smallest.",
        ),
      ],
    },
  ];
}

/** 방금 본 길의 셈 */
export function lookSum(s: RelaxState) {
  if (!s.look) return null;
  const [a, b] = s.look;
  const cost = roadCost(TOWN, a, b);
  return { from: s.notes[a].cost, cost, total: s.notes[a].cost + cost, to: b };
}

export function describe(s: RelaxState): string {
  const notes = TOWN.dots.map((id) => `${id} ${s.notes[id]?.cost ?? "?"}`).join(", ");
  const sum = lookSum(s);
  const parts = [`${s.view}: ${notes}`];
  if (sum) parts.push(`${s.look!.join(" to ")}: ${sum.from} + ${sum.cost} = ${sum.total}`);
  const fixed = Object.entries(s.fixed).map(([id, old]) => `${id} was ${old ?? "?"}`);
  if (fixed.length) parts.push(fixed.join(", "));
  if (s.looks) parts.push(`${s.looks} looks`);
  if (s.checked) parts.push(`${s.checked} of ${TOWN.roads.length} checked`);
  return parts.join("; ");
}
