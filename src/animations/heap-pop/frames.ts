// 꺼내기 (DSA-004). 맨 위를 꺼내고 맨 끝의 값을 맨 위로 옮긴 뒤, 더 작은 자식과 바꾸며 내린다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";
import { itemsOf, keysOf, pop, type Item } from "../heap-in-an-array/heap";

export const START = [1, 3, 2, 7, 4, 5, 6] as const;

export interface PopState {
  items: readonly Item[];
  /** 꺼낸 값들 */
  out: readonly Item[];
  /** 내려가는 값이 있는 칸 */
  at: number | null;
  /** 살펴보는 자식 칸 */
  kids: readonly number[];
  /** 그 가운데 고른 칸 */
  chosen: number | null;
  /** 규칙을 지킨 것으로 확인한 선 (자식의 번호) */
  good: readonly number[];
  /** 규칙을 어긴 선 (자식의 번호) */
  bad: number | null;
  done: boolean;
}

/** 맨 끝을 맨 위로 옮기기만 한 배열 */
export function moved(items: readonly Item[]): Item[] {
  const rest = items.slice(0, -1);
  rest[0] = items[items.length - 1];
  return rest;
}

export function scenarios(locale: Locale): Scenario<PopState>[] {
  const ko = locale === "ko";
  const f = (items: readonly Item[], s: Partial<PopState>, caption: string): Frame<PopState> => ({
    state: {
      items: [...items],
      out: [],
      at: null,
      kids: [],
      chosen: null,
      good: [],
      bad: null,
      done: false,
      ...s,
    },
    caption,
  });
  const start = itemsOf(START);
  const top = moved(start);
  const work = [...start];
  const { out: one, looks } = pop(work);
  const wrong = [...top];
  [wrong[0], wrong[1]] = [wrong[1], wrong[0]];
  // 끝까지 꺼내기: 꺼낼 때마다의 힙과 꺼낸 값
  const rounds: { items: Item[]; out: Item[] }[] = [{ items: [...start], out: [] }];
  const all = [...start];
  const taken: Item[] = [];
  while (all.length) {
    taken.push(pop(all).out);
    rounds.push({ items: [...all], out: [...taken] });
  }
  return [
    {
      label: ko ? "맨 위를 꺼낸다" : "Take the top",
      frames: [
        f(
          start,
          { at: 0 },
          ko
            ? "가장 작은 값은 맨 위에 있으니 찾을 것도 없습니다. 1 을 꺼냅니다."
            : "The smallest value is at the top, so there is nothing to search. We take out the 1.",
        ),
        f(
          top,
          { out: [one], at: 0 },
          ko
            ? "빈자리는 맨 끝의 6 으로 메웁니다. 사라진 칸은 맨 끝 하나뿐입니다."
            : "The 6 from the very end fills the gap. The only cell that is gone is the last one.",
        ),
        f(
          top,
          { out: [one], at: 0, kids: [1, 2], chosen: 2 },
          ko
            ? "두 자식 3 과 2 를 견주니 2 가 작습니다. 6 은 그 2 보다도 큽니다."
            : "Of the two children, 3 and 2, the 2 is smaller. And the 6 is larger than that 2.",
        ),
        f(
          looks[0].after,
          { out: [one], at: 2, kids: [5], chosen: 5 },
          ko
            ? "둘을 바꿨습니다. 6 의 자식은 이제 5 하나이고, 5 가 더 작습니다."
            : "They swapped. The 6 now has one child, the 5, and it is smaller.",
        ),
        f(
          looks[1].after,
          { out: [one], at: 5, done: true },
          ko
            ? "또 바꾸니 아래에 자식이 없습니다. 끝입니다. 다음으로 작은 2 가 맨 위에 있습니다."
            : "One more swap, and nothing is below. Done. The next smallest, 2, is at the top.",
        ),
      ],
    },
    {
      label: ko ? "큰 자식과 바꾸면" : "The larger child",
      frames: [
        f(
          top,
          { out: [one], at: 0, kids: [1, 2], chosen: 1 },
          ko
            ? "6 이 맨 위로 온 때로 돌아갑니다. 이번에는 큰 쪽인 3 과 바꿔 봅니다."
            : "Back to when the 6 came to the top. This time we swap it with the larger child, the 3.",
        ),
        f(
          wrong,
          { out: [one], at: 1, bad: 2 },
          ko
            ? "3 이 맨 위로 갔는데, 옆에 남은 2 가 더 작습니다. 규칙이 깨졌습니다."
            : "The 3 is at the top now, but the 2 that stayed is smaller. The rule is broken.",
        ),
        f(
          top,
          { out: [one], at: 0, kids: [1, 2], chosen: 2 },
          ko
            ? "다시 돌아가 작은 쪽인 2 를 고릅니다."
            : "Back once more, and we pick the smaller one, the 2.",
        ),
        f(
          looks[0].after,
          { out: [one], at: 2, good: [1, 2] },
          ko
            ? "2 는 3 보다도 6 보다도 작습니다. 맨 위에는 셋 가운데 가장 작은 값이 와야 합니다."
            : "The 2 is smaller than both the 3 and the 6. The smallest of the three has to be on top.",
        ),
      ],
    },
    {
      label: ko ? "끝까지 꺼내면" : "Until it is empty",
      frames: [
        f(
          rounds[0].items,
          {},
          ko
            ? "같은 힙에서 하나도 남지 않을 때까지 꺼내 봅니다."
            : "The same heap, and we keep taking until nothing is left.",
        ),
        f(rounds[1].items, { out: rounds[1].out }, ko ? "처음은 1 입니다." : "The first one is 1."),
        f(
          rounds[3].items,
          { out: rounds[3].out },
          ko
            ? "이어서 2 와 3 입니다. 꺼낼 때마다 남은 것 가운데 가장 작은 값이 올라옵니다."
            : "Then 2 and 3. Each time, the smallest of the rest has come to the top.",
        ),
        f(
          rounds[5].items,
          { out: rounds[5].out },
          ko ? "4 와 5 도 나왔습니다. 둘 남았습니다." : "Then 4 and 5. Two are left.",
        ),
        f(
          rounds[7].items,
          { out: rounds[7].out, done: true },
          ko
            ? "꺼낸 차례로 놓으니 정렬되어 있습니다. 이것을 살린 것이 힙 정렬입니다."
            : "In the order they came out, they are sorted. Heapsort makes use of this.",
        ),
      ],
    },
  ];
}

export function describe(s: PopState): string {
  const out = s.out.length ? `, taken ${keysOf(s.out).join(" ")}` : "";
  const at = s.at === null ? "" : `, value at ${s.at}`;
  const kids = s.kids.length ? `, looking at ${s.kids.join(" ")}` : "";
  const chosen = s.chosen === null ? "" : `, chosen ${s.chosen}`;
  const good = s.good.length ? `, good at ${s.good.join(" ")}` : "";
  const bad = s.bad === null ? "" : `, broken at ${s.bad}`;
  return `heap ${s.items.length ? keysOf(s.items).join(" ") : "empty"}${out}${at}${kids}${chosen}${good}${bad}`;
}
