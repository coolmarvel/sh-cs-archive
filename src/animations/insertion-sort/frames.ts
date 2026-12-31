// 삽입 정렬 (DSA-005). 왼쪽의 정렬된 줄에 카드를 한 장씩 끼운다. 큰 카드만 한 칸씩 민다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import { josa } from "@/lib/josa";
import { numbers, sceneInput } from "@/lib/player/input";
import type { Frame } from "@/lib/player/player";
import { cardsOf, insertionSort, nameOf, type Card } from "./cards";

export const MIXED = [6, 2, 8, 4, 3] as const;
export const NEARLY = [1, 2, 4, 3, 5, 6] as const;
export const REVERSED = [6, 5, 4, 3, 2, 1] as const;

export interface InsertState {
  /** 칸마다 놓인 카드. 든 카드의 칸은 비어 있다 */
  slots: readonly (Card | null)[];
  /** 정렬된 줄의 길이. 든 카드의 빈칸도 센다 */
  sorted: number;
  /** 손에 든 카드와 그 카드가 떠 있는 칸 */
  held: { card: Card; at: number } | null;
  /** 든 카드와 견준 카드들 */
  compared: readonly string[];
  /** 방금 끼운 카드 */
  placed: string | null;
  /** 지금까지 견준 횟수 */
  count: number;
}

const f = (
  slots: readonly (Card | null)[],
  sorted: number,
  count: number,
  caption: string,
  s: Partial<InsertState> = {},
): Frame<InsertState> => ({
  state: { slots, sorted, count, held: null, compared: [], placed: null, ...s },
  caption,
});

/** 끝까지 끼운 일과, k 번째 카드를 든 채로 멈춘 그림에 쓸 값 */
function run(keys: readonly number[]) {
  const start = cardsOf(keys);
  const { steps } = insertionSort(start);
  const counts = steps.map((_, k) =>
    steps.slice(0, k + 1).reduce((a, s) => a + s.compared.length, 0),
  );
  const hand = (k: number) => {
    const { line, at, compared } = steps[k];
    return {
      slots: line.map((c, i) => (i === at ? null : c)),
      held: { card: line[at], at },
      compared: compared.map((c) => c.id),
    };
  };
  return { start, steps, counts, hand };
}

/** 직접 입력: 카드 한 장에 한 단계. 밀 것이 없으면 제자리에 둔 그림, 있으면 들고 있는 그림이다 */
export const input = sceneInput({
  fields: [
    numbers({
      label: { ko: "카드", en: "Cards" },
      start: "5 3 8 1 4",
      count: [2, 8],
      range: [0, 99],
    }),
  ],
  samples: [
    ["2 1"],
    ["99 98 97 96 95 94 93 92"],
    ["10 11 12 13 14 15 16 17"],
    ["7 7 7"],
    ["40 7 40 99 7 0"],
  ],
  frames: (locale, keys) => {
    const say = (ko: string, en: string) => (locale === "ko" ? ko : en);
    const { start, steps, counts, hand } = run(keys);
    const n = keys.length;
    const each = steps.map((step, k) => {
      const card = start[k + 1];
      const { key } = card;
      const stop = step.at > 0 ? step.line[step.at - 1].key : null;
      if (step.shifted === 0)
        return f(
          step.line,
          k + 2,
          counts[k],
          say(
            `왼쪽의 ${josa(stop!, "이", "가")} ${key} 보다 크지 않습니다. 한 번만 견주고 제자리에 둡니다.`,
            `The ${stop} on its left is not larger than the ${key}. One comparison, and the ${key} stays.`,
          ),
          { placed: card.id, compared: step.compared.map((c) => c.id) },
        );
      const { slots, held, compared } = hand(k);
      const m = step.shifted;
      return f(
        slots,
        k + 2,
        counts[k],
        stop === null
          ? say(
              `${josa(key, "을", "를")} 듭니다. 왼쪽의 ${m === 1 ? "카드가 더 커서 한 칸" : `${m}장이 모두 더 커서 한 칸씩`} 밀고 맨 앞에 끼웁니다.`,
              `Pick up the ${key}. ${m === 1 ? "The card on its left is larger, so it moves" : `${m === 2 ? "Both" : `All ${m}`} cards on its left are larger, so they move`} along, and the ${key} goes first.`,
            )
          : say(
              `${josa(key, "을", "를")} 듭니다. 더 큰 ${m === 1 ? "한 장을 한 칸" : `${m}장을 한 칸씩`} 밀고, 크지 않은 ${josa(stop, "을", "를")} 만나 멈춥니다.`,
              `Pick up the ${key}. It moves ${m === 1 ? "one larger card" : `${m} larger cards`} along and stops at the ${stop}, which is not larger.`,
            ),
        { held, compared },
      );
    });
    const total = counts[counts.length - 1];
    return [
      f(
        start,
        1,
        0,
        say(
          `맨 왼쪽의 한 장은 이미 정렬된 줄입니다. 나머지 ${n === 2 ? "한 장을" : `${n - 1}장을 한 장씩`} 끼웁니다.`,
          `The first card on its own is a sorted line. We slot in the other ${n === 2 ? "one" : `${n - 1} one by one`}.`,
        ),
      ),
      ...each,
      f(
        steps[steps.length - 1].line,
        n,
        total,
        n === 2
          ? say(
              "두 장이 정렬되었습니다. 한 번만 견줬습니다.",
              "Both cards are in order now, after one comparison.",
            )
          : say(
              `${n}장이 정렬되었습니다. 모두 ${total}번 견줬습니다.`,
              `All ${n} cards are in order now, after ${total} comparisons.`,
            ),
        { placed: start[n - 1].id },
      ),
    ];
  },
});

export function scenarios(locale: Locale): Scenario<InsertState>[] {
  const ko = locale === "ko";
  const a = run(MIXED);
  const b = run(NEARLY);
  const c = run(REVERSED);
  const held = (r: typeof a, k: number, caption: string) => {
    const h = r.hand(k);
    return f(h.slots, k + 2, r.counts[k], caption, { held: h.held, compared: h.compared });
  };
  return [
    {
      label: ko ? "끼우기" : "Slotting in",
      frames: [
        f(
          a.start,
          1,
          0,
          ko
            ? "맨 왼쪽의 한 장은 이미 정렬된 줄입니다. 오른쪽에서 한 장씩 가져와 끼웁니다."
            : "The first card on its own is a sorted line. We take the others one by one and slot them in.",
        ),
        held(
          a,
          0,
          ko
            ? "2 를 듭니다. 왼쪽의 6 이 더 크니 한 칸 밀고, 그 자리에 끼웁니다."
            : "Pick up the 2. The 6 on its left is larger, so it moves one place, and the 2 fits in there.",
        ),
        f(
          a.steps[1].line,
          3,
          a.counts[1],
          ko
            ? "8 은 바로 왼쪽의 6 보다 큽니다. 한 번만 견주고 제자리에 둡니다."
            : "The 8 is larger than the 6 to its left. One comparison, and it stays where it is.",
          { placed: a.start[2].id, compared: a.steps[1].compared.map((x) => x.id) },
        ),
        held(
          a,
          2,
          ko
            ? "4 는 8 과 6 을 한 칸씩 밀고, 자기보다 작은 2 를 만나 멈춥니다."
            : "The 4 moves the 8 and the 6 along, then stops at the 2, which is smaller.",
        ),
        held(
          a,
          3,
          ko
            ? "3 은 8, 6, 4 를 밀고 2 앞에서 멈춥니다. 네 번 견줬습니다."
            : "The 3 moves the 8, the 6 and the 4 and stops at the 2. That took four comparisons.",
        ),
        f(
          a.steps[3].line,
          5,
          a.counts[3],
          ko
            ? "다섯 장이 정렬되었습니다. 모두 아홉 번 견줬습니다."
            : "All five cards are in order now, after nine comparisons in total.",
          { placed: a.start[4].id },
        ),
      ],
    },
    {
      label: ko ? "거의 정렬됨" : "Almost in order",
      frames: [
        f(
          b.start,
          1,
          0,
          ko
            ? "여섯 장 가운데 이웃한 4 와 3 만 뒤바뀌어 있습니다."
            : "Among these six cards, only the neighbors 4 and 3 are the wrong way around.",
        ),
        f(
          b.steps[1].line,
          3,
          b.counts[1],
          ko
            ? "2 와 4 는 왼쪽 카드보다 큽니다. 한 번씩만 견주고 지나갑니다."
            : "The 2 and the 4 are larger than the card to their left. One comparison each is enough.",
          { placed: b.start[2].id, compared: b.steps[1].compared.map((x) => x.id) },
        ),
        held(
          b,
          2,
          ko
            ? "3 은 4 를 한 칸 밀고 2 앞에서 멈춥니다. 민 카드는 이 한 장뿐입니다."
            : "The 3 moves the 4 one place and stops at the 2. This is the only card that has to move.",
        ),
        f(
          b.steps[4].line,
          6,
          b.counts[4],
          ko
            ? "5 와 6 도 한 번씩입니다. 여섯 번 견주고 끝났습니다."
            : "The 5 and the 6 take one comparison each. Six comparisons, and we are done.",
          { placed: b.start[5].id },
        ),
      ],
    },
    {
      label: ko ? "거꾸로 놓임" : "Reversed",
      frames: [
        f(
          c.start,
          1,
          0,
          ko
            ? "이번에는 큰 것부터 거꾸로 놓인 여섯 장입니다."
            : "Now six cards in reverse order, with the largest first.",
        ),
        held(
          c,
          0,
          ko
            ? "5 는 6 을 밀고 맨 앞으로 갑니다. 한 번 견줬습니다."
            : "The 5 moves the 6 and goes to the very front. One comparison.",
        ),
        held(
          c,
          2,
          ko
            ? "4 는 둘을, 3 은 셋을 밀었습니다. 뒤로 갈수록 더 많이 밀어야 합니다."
            : "The 4 had to move two cards and the 3 three. It gets worse with every card.",
        ),
        held(
          c,
          4,
          ko
            ? "마지막 1 은 다섯을 모두 밉니다. 1 + 2 + 3 + 4 + 5, 모두 열다섯 번입니다."
            : "The last card, 1, moves all five. 1 + 2 + 3 + 4 + 5 makes fifteen comparisons.",
        ),
        f(
          c.steps[4].line,
          6,
          c.counts[4],
          ko
            ? "순서는 맞았지만 가장 오래 걸린 경우입니다. 카드가 두 배면 일은 네 배쯤 됩니다."
            : "It is in order, but this was the slowest case. Twice the cards mean about four times the work.",
        ),
      ],
    },
  ];
}

export function describe(s: InsertState): string {
  const row = s.slots.map((c) => (c ? nameOf(c) : "gap")).join(" ");
  const held = s.held ? `, holding ${nameOf(s.held.card)} above cell ${s.held.at}` : "";
  const placed = s.placed ? ", one just placed" : "";
  return `cards ${row}, first ${s.sorted} sorted${held}${placed}, ${s.count} compared`;
}
