// 힙 정렬 (DSA-004). 큰 값이 위인 힙을 만들고, 맨 위를 맨 끝과 바꾸며 힙을 한 칸씩 줄인다. 배열 하나만 쓴다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";
import { heapify, itemsOf, keysOf, larger, siftDown, type Item } from "../heap-in-an-array/heap";

export const START = [4, 7, 2, 6, 1, 5, 3] as const;
/** 값이 같은 둘. 먼저 온 것이 5A 다 */
export const TIES: readonly Item[] = [
  { id: "t0", key: 5, label: "5A" },
  { id: "t1", key: 5, label: "5B" },
  { id: "t2", key: 3, label: "3" },
];

export interface SortState {
  items: readonly Item[];
  /** 앞의 몇 칸이 힙인가. 그 뒤는 정렬이 끝난 칸이다 */
  size: number;
  /** 방금 맨 뒤로 보낸 값 */
  sent: string | null;
  /** 방금 맨 위로 온 값 */
  raised: string | null;
}

export interface Round {
  /** 바꾸기만 한 배열 */
  swapped: Item[];
  /** 내려서 고친 배열 */
  fixed: Item[];
  size: number;
}

/** 힙이 된 배열에서 맨 위를 하나씩 뒤로 보낸다 */
export function sortDown(heap: readonly Item[]): Round[] {
  const items = [...heap];
  const rounds: Round[] = [];
  for (let size = items.length - 1; size > 0; size--) {
    [items[0], items[size]] = [items[size], items[0]];
    const swapped = [...items];
    siftDown(items, 0, size, larger);
    rounds.push({ swapped, fixed: [...items], size });
  }
  return rounds;
}

export function heapSort(start: readonly Item[]): { heap: Item[]; rounds: Round[] } {
  const heap = [...start];
  heapify(heap, larger);
  return { heap, rounds: sortDown(heap) };
}

export function scenarios(locale: Locale): Scenario<SortState>[] {
  const ko = locale === "ko";
  const f = (
    items: readonly Item[],
    size: number,
    caption: string,
    s: Partial<SortState> = {},
  ): Frame<SortState> => ({ state: { items, size, sent: null, raised: null, ...s }, caption });
  const start = itemsOf(START);
  const n = start.length;
  const { heap, rounds } = heapSort(start);
  const tie = heapSort(TIES);
  return [
    {
      label: ko ? "배열 하나로" : "In one array",
      frames: [
        f(
          start,
          n,
          ko
            ? "뒤섞인 일곱 값입니다. 이번에는 큰 값이 위로 오는 힙을 씁니다."
            : "Seven values in no order. This time we use a heap with large values at the top.",
        ),
        f(
          heap,
          n,
          ko
            ? "한꺼번에 힙으로 만들었습니다. 가장 큰 7 이 맨 위, 곧 0번에 있습니다."
            : "All at once it is made into a heap. The largest, 7, is at the top, which is number 0.",
          { raised: heap[0].id },
        ),
        f(
          rounds[0].swapped,
          rounds[0].size,
          ko
            ? "7 을 맨 끝의 3 과 바꿉니다. 7 은 제자리에 왔으니 힙에서 뺍니다."
            : "The 7 swaps with the 3 at the end. The 7 is in its place now and leaves the heap.",
          { sent: heap[0].id },
        ),
        f(
          rounds[0].fixed,
          rounds[0].size,
          ko
            ? "맨 위로 온 3 을 내려 힙을 고칩니다. 남은 여섯 가운데 가장 큰 6 이 올라옵니다."
            : "The 3 on top moves down to repair the heap. The largest of the six left, the 6, comes up.",
          { raised: rounds[0].fixed[0].id },
        ),
        f(
          rounds[1].fixed,
          rounds[1].size,
          ko
            ? "6 도 똑같이 합니다. 힙은 한 칸 줄고, 정렬된 쪽은 한 칸 늘었습니다."
            : "The same for the 6. The heap is one cell shorter, the sorted part one cell longer.",
          { sent: rounds[0].fixed[0].id, raised: rounds[1].fixed[0].id },
        ),
        f(
          rounds[3].fixed,
          rounds[3].size,
          ko
            ? "5 와 4 도 뒤로 갔습니다. 힙에는 셋이 남았습니다."
            : "The 5 and the 4 have gone to the back too. Three are left in the heap.",
          { raised: rounds[3].fixed[0].id },
        ),
        f(
          rounds[5].fixed,
          0,
          ko
            ? "끝까지 하니 작은 것부터 놓였습니다. 배열을 하나 더 쓰지 않았습니다."
            : "At the end, the smallest comes first. No second array was needed.",
        ),
      ],
    },
    {
      label: ko ? "값이 같으면" : "Equal values",
      frames: [
        f(
          TIES,
          3,
          ko
            ? "5 가 둘 있습니다. 앞에 있던 것이 5A, 뒤가 5B 입니다. 이대로 이미 힙입니다."
            : "There are two 5s. The one in front is 5A, the one behind is 5B. This is a heap already.",
        ),
        f(
          tie.rounds[0].swapped,
          2,
          ko ? "맨 위의 5A 를 맨 끝으로 보냅니다." : "The 5A at the top goes to the very end.",
          { sent: "t0" },
        ),
        f(
          tie.rounds[0].fixed,
          2,
          ko
            ? "3 이 내려가고 5B 가 맨 위로 왔습니다."
            : "The 3 moves down, and the 5B is at the top.",
          { raised: "t1" },
        ),
        f(
          tie.rounds[1].fixed,
          0,
          ko
            ? "5B 는 5A 의 앞에 놓입니다. 값이 같은 둘의 차례가 뒤집혔습니다."
            : "The 5B lands in front of the 5A. The two equal values have changed their order.",
        ),
      ],
    },
  ];
}

const nameOf = (x: Item) => x.label ?? String(x.key);

export function describe(s: SortState): string {
  const heap = s.items.slice(0, s.size).map(nameOf).join(" ");
  const sorted = s.items.slice(s.size).map(nameOf).join(" ");
  const sent = s.sent === null ? "" : ", one just sent to the back";
  const raised = s.raised === null ? "" : ", largest on top";
  return `heap ${heap || "empty"}, sorted ${sorted || "none"}${sent}${raised}, ${keysOf(s.items).length} cells`;
}
