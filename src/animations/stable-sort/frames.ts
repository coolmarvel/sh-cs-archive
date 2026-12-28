// 안정 정렬 (DSA-005). 값이 같은 것끼리 처음 차례를 지키는가. 이름 차례로 놓인 과일을 값으로 다시 놓는다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";
import { insertionSort, type Before, type Card } from "../insertion-sort/cards";

/** 과일의 값. 카드의 key 가 값이고 label 이 이름이다 */
export const PRICES = { apple: 3, fig: 1, kiwi: 3, lime: 2, plum: 1 } as const;
type Fruit = keyof typeof PRICES;
const fruit = (name: Fruit): Card => ({ id: name, key: PRICES[name], label: name });

export const BY_NAME: readonly Card[] = (["apple", "fig", "kiwi", "lime", "plum"] as const).map(
  fruit,
);
export const JUMBLED: readonly Card[] = (["plum", "kiwi", "fig", "apple", "lime"] as const).map(
  fruit,
);

const byName: Before = (a, b) => a.id < b.id;

/** 남은 것 가운데 가장 작은 것을 찾아 맨 앞과 맞바꾼다. 차례를 지키지 않는 정렬의 예 */
export function selectionSort(cards: readonly Card[]) {
  const line = [...cards];
  const steps: { line: Card[]; swapped: [string, string] | null }[] = [];
  for (let i = 0; i < line.length - 1; i++) {
    let min = i;
    for (let j = i + 1; j < line.length; j++) if (line[j].key < line[min].key) min = j;
    const pair: [string, string] | null = min === i ? null : [line[min].id, line[i].id];
    [line[i], line[min]] = [line[min], line[i]];
    steps.push({ line: [...line], swapped: pair });
  }
  return { line, steps };
}

/** 값이 같은 것끼리 처음 차례가 그대로인가 */
export function keepsOrder(before: readonly Card[], after: readonly Card[]): boolean {
  const at = new Map(before.map((c, i) => [c.id, i]));
  return after.every(
    (c, i) => i === 0 || after[i - 1].key !== c.key || at.get(after[i - 1].id)! < at.get(c.id)!,
  );
}

export interface StableState {
  line: readonly Card[];
  /** 값이 같은 짝을 색으로 묶어 보이나 */
  ties: boolean;
  /** 방금 맞바꾼 둘 */
  swapped: readonly string[];
  /** 위에 적는 말: 지금 견주는 기준이나 마지막 판정 */
  note: "busy" | "name" | "price" | "kept" | "lost" | "both" | null;
}

export function scenarios(locale: Locale): Scenario<StableState>[] {
  const ko = locale === "ko";
  const f = (
    line: readonly Card[],
    caption: string,
    s: Partial<StableState> = {},
  ): Frame<StableState> => ({
    state: { line, ties: false, swapped: [], note: null, ...s },
    caption,
  });
  const stable = insertionSort(BY_NAME).line;
  const swaps = selectionSort(BY_NAME).steps;
  const named = insertionSort(JUMBLED, byName).line;
  const twice = insertionSort(named).line;
  return [
    {
      label: ko ? "차례를 지킴" : "Order kept",
      frames: [
        f(
          BY_NAME,
          ko
            ? "이름 차례로 놓인 과일입니다. 아래의 수는 값입니다. 싼 것부터 다시 놓으려 합니다."
            : "Fruit lined up by name, with the price below. We want the cheapest first instead.",
        ),
        f(
          BY_NAME,
          ko
            ? "값이 같은 짝이 둘 있습니다. fig 와 plum 은 1, apple 과 kiwi 는 3 입니다."
            : "Two pairs cost the same: fig and plum are 1, apple and kiwi are 3.",
          { ties: true },
        ),
        f(
          stable,
          ko
            ? "값으로 정렬했습니다. fig 는 여전히 plum 앞에, apple 은 kiwi 앞에 있습니다."
            : "Now sorted by price. fig is still in front of plum, and apple in front of kiwi.",
          { ties: true, note: "price" },
        ),
        f(
          stable,
          ko
            ? "값이 같은 것끼리 처음 차례를 지켰습니다. 이런 정렬을 안정 정렬이라고 합니다."
            : "Among equal prices, the first order was kept. A sort that does this is called stable.",
          { ties: true, note: "kept" },
        ),
      ],
    },
    {
      label: ko ? "차례를 잃음" : "Order lost",
      frames: [
        f(
          BY_NAME,
          ko
            ? "이번 정렬은 남은 것 가운데 가장 싼 것을 찾아 맨 앞의 것과 맞바꿉니다."
            : "This sort finds the cheapest of what is left and swaps it with the one in front.",
        ),
        f(
          swaps[0].line,
          ko ? "fig 를 맨 앞의 apple 과 맞바꿉니다." : "fig swaps places with apple at the front.",
          { swapped: swaps[0].swapped ?? [], note: "busy" },
        ),
        f(
          swaps[1].line,
          ko
            ? "plum 을 apple 과 맞바꿉니다. apple 이 kiwi 를 뛰어넘어 맨 뒤로 갔습니다."
            : "plum swaps with apple, which jumps over kiwi to the very end.",
          { swapped: swaps[1].swapped ?? [], note: "busy" },
        ),
        f(
          swaps[2].line,
          ko
            ? "lime 을 kiwi 와 맞바꿉니다. 이제 값은 작은 것부터 놓였습니다."
            : "lime swaps with kiwi. Now the prices run from low to high.",
          { swapped: swaps[2].swapped ?? [], note: "price" },
        ),
        f(
          swaps[2].line,
          ko
            ? "그런데 kiwi 가 apple 앞에 있습니다. 처음 차례가 뒤집혔으니 안정 정렬이 아닙니다."
            : "But kiwi is in front of apple. Their first order was turned around, so this sort is not stable.",
          { ties: true, note: "lost" },
        ),
      ],
    },
    {
      label: ko ? "두 번 정렬" : "Sorting twice",
      frames: [
        f(
          JUMBLED,
          ko
            ? "뒤섞인 과일입니다. 싼 것부터 놓되, 값이 같으면 이름 차례로 놓고 싶습니다."
            : "Fruit in no order. We want the cheapest first, and equal prices ordered by name.",
        ),
        f(
          named,
          ko
            ? "덜 중요한 기준인 이름으로 먼저 정렬합니다."
            : "First we sort by the less important criterion, the name.",
          { note: "name" },
        ),
        f(
          twice,
          ko
            ? "그다음 중요한 기준인 값으로 안정 정렬합니다."
            : "Then comes a stable sort by the important one, the price.",
          { note: "price" },
        ),
        f(
          twice,
          ko
            ? "값이 같은 것끼리는 앞에서 맞춘 이름 차례가 남았습니다. 두 기준이 다 맞습니다."
            : "Among equal prices, the order by name is still there. Both criteria are met.",
          { ties: true, note: "both" },
        ),
      ],
    },
  ];
}

export function describe(s: StableState): string {
  const row = s.line.map((c) => `${c.id} ${c.key}`).join(", ");
  const swapped = s.swapped.length ? `, swapped ${s.swapped.join(" and ")}` : "";
  return `${row}${s.ties ? ", equal prices marked" : ""}${swapped}${s.note ? `, ${s.note}` : ""}`;
}
