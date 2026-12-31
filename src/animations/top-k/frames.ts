// 가장 큰 k 개 (DSA-004). 작은 값이 위인 힙에 k 개만 둔다. 맨 위가 문지기라 새 값은 그 하나와만 견준다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";
import { heapify, keysOf, push, siftDown, type Item } from "../heap-in-an-array/heap";

export const STREAM = [4, 9, 2, 7, 3, 8, 5, 6] as const;
export const K = 3;

export interface TopState {
  /** 지금까지 지나간 개수 */
  seen: number;
  /** 방금 온 값 (흐름의 번호) */
  now: number | null;
  heap: readonly Item[];
  verdict: "in" | "away" | null;
  /** 살펴봐야 하는 칸 */
  search: readonly number[];
  /** 큰 값이 위인 힙을 쓰는 시나리오 */
  upsideDown: boolean;
  away: number;
}

const itemAt = (i: number): Item => ({ id: `v${i}`, key: STREAM[i] });

/** 값이 하나 올 때마다의 힙. 문지기보다 클 때만 문지기를 밀어내고 들어간다 */
export function keepLargest(stream: readonly number[], k: number) {
  const heap: Item[] = [];
  let away = 0;
  return stream.map((key, i) => {
    const item: Item = { id: `v${i}`, key };
    let verdict: "in" | "away" = "in";
    if (heap.length < k) push(heap, item);
    else if (key > heap[0].key) {
      heap[0] = item;
      siftDown(heap, 0);
      away += 1;
    } else {
      verdict = "away";
      away += 1;
    }
    return { heap: [...heap], verdict, away };
  });
}

export function scenarios(locale: Locale): Scenario<TopState>[] {
  const ko = locale === "ko";
  const steps = keepLargest(STREAM, K);
  const f = (s: Partial<TopState>, caption: string): Frame<TopState> => ({
    state: {
      seen: 0,
      now: null,
      heap: [],
      verdict: null,
      search: [],
      upsideDown: false,
      away: 0,
      ...s,
    },
    caption,
  });
  const after = (i: number, now = true): Partial<TopState> => ({
    seen: i + 1,
    now: now ? i : null,
    heap: steps[i].heap,
    verdict: now ? steps[i].verdict : null,
    away: steps[i].away,
  });
  const three = [1, 0, 3].map(itemAt);
  const right = [...three];
  heapify(right);
  return [
    {
      label: ko ? "가장 큰 셋" : "The largest three",
      frames: [
        f(
          {},
          ko
            ? "여덟 값이 하나씩 지나갑니다. 가장 큰 셋만 남기려고 합니다."
            : "Eight values pass by, one at a time. We want to keep only the largest three.",
        ),
        f(
          after(2, false),
          ko
            ? "처음 셋은 그냥 들입니다. 맨 위의 2 가 셋 가운데 가장 작은 문지기입니다."
            : "The first three just go in. The 2 at the top, the smallest of them, is the gatekeeper.",
        ),
        f(
          after(3),
          ko
            ? "7 이 왔습니다. 문지기 2 보다 크니 2 를 내보내고 들어갑니다. 새 문지기는 4 입니다."
            : "Here comes a 7. It is larger than the gatekeeper 2, which has to go. The new one is 4.",
        ),
        f(
          after(4),
          ko
            ? "3 은 문지기 4 보다 작습니다. 한 번 견주고 돌려보냅니다."
            : "The 3 is smaller than the gatekeeper 4. One comparison, and it is sent away.",
        ),
        f(
          after(5),
          ko
            ? "8 은 4 를 밀어냅니다. 이제 7 보다 커야 들어올 수 있습니다."
            : "The 8 pushes out the 4. From now on, only values larger than 7 get in.",
        ),
        f(
          after(7),
          ko
            ? "5 와 6 도 돌아갔습니다. 여덟이 지나는 동안 셋보다 많이 기억한 적이 없습니다."
            : "The 5 and the 6 were sent away too. We never had to remember more than three values.",
        ),
      ],
    },
    {
      label: ko ? "큰 값을 위에 두면" : "Largest on top",
      frames: [
        f(
          { seen: 5, heap: three, upsideDown: true, away: 2 },
          ko
            ? "다섯 값이 지난 때로 돌아갑니다. 남긴 셋은 그대로 두고 가장 큰 9 를 위에 둡니다."
            : "Back to when five values had passed. The same three are kept, but the largest, 9, is on top.",
        ),
        f(
          { seen: 6, now: 5, heap: three, upsideDown: true, away: 2 },
          ko
            ? "8 이 왔습니다. 9 보다 작다는 것만으로는 들일지 말지 알 수 없습니다."
            : "An 8 arrives. It is smaller than the 9, but that does not tell us whether to let it in.",
        ),
        f(
          { seen: 6, now: 5, heap: three, upsideDown: true, search: [1, 2], away: 2 },
          ko
            ? "내보낼 가장 작은 값을 찾으려면 아래를 모두 봐야 합니다."
            : "To find the smallest one, which has to go, we must look at everything below.",
        ),
        f(
          { seen: 6, now: 5, heap: right, search: [0], away: 2 },
          ko
            ? "작은 값이 위에 있으면 맨 위 하나만 보면 됩니다. 그래서 거꾸로 둡니다."
            : "With the smallest on top, one look at the top is enough. That is why it is this way around.",
        ),
      ],
    },
  ];
}

export function describe(s: TopState): string {
  const now = s.now === null ? "" : `, now ${STREAM[s.now]}`;
  const verdict = s.verdict === null ? "" : s.verdict === "in" ? " let in" : " sent away";
  const search = s.search.length ? `, looking at ${s.search.join(" ")}` : "";
  return `${s.seen} of ${STREAM.length} seen${now}${verdict}, ${s.upsideDown ? "largest" : "smallest"} on top, kept ${
    s.heap.length ? keysOf(s.heap).join(" ") : "nothing"
  }${search}, ${s.away} gone`;
}
