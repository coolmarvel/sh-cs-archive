// 한꺼번에 만들기 (DSA-004). 마지막 부모부터 거꾸로 내리는 길과 하나씩 넣어 올리는 길의 옮긴 횟수를 견준다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import { josa, plural, times } from "@/lib/josa";
import { numbers, sceneInput } from "@/lib/player/input";
import type { Frame } from "@/lib/player/player";
import {
  childToUse,
  depthOf,
  itemsOf,
  keysOf,
  leftOf,
  parentOf,
  push,
  rightOf,
  siftDown,
  swapsIn,
  type Item,
} from "../heap-in-an-array/heap";

/** 가장 많이 옮겨야 하는 차례 */
export const START = [7, 6, 5, 4, 3, 2, 1] as const;

export interface HeapifyState {
  items: readonly Item[];
  /** 앞의 몇 칸이 나무에 들어 있나 */
  size: number;
  /** 이번에 움직이기 시작한 값 */
  moving: string | null;
  /** 그 값이 지나온 칸 */
  path: readonly number[];
  /** 그 값이 지나온 선. 아래쪽 칸의 번호로 적는다 */
  lines: readonly number[];
  /** 이미 힙인 칸 */
  ready: readonly number[];
  moved: number;
  /** 값 대신 적는 수: 많아야 몇 층을 움직이나 */
  steps: readonly number[] | null;
}

/** i 번의 값이 아래로 내려갈 수 있는 층 수 */
export function roomBelow(i: number, n: number): number {
  let steps = 0;
  for (let c = leftOf(i); c < n; c = leftOf(c)) steps += 1;
  return steps;
}

export const downSteps = (n: number) => Array.from({ length: n }, (_, i) => roomBelow(i, n));
export const upSteps = (n: number) => Array.from({ length: n }, (_, i) => depthOf(i));
export const sum = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0);

/** 하나씩 넣기. 넣을 때마다의 배열과 옮긴 횟수 */
export function oneByOne(keys: readonly number[]) {
  const all = itemsOf(keys);
  const heap: Item[] = [];
  let moved = 0;
  return all.map((item, i) => {
    const looks = push(heap, item);
    moved += swapsIn(looks);
    return {
      items: [...heap, ...all.slice(i + 1)],
      moved,
      path: looks.filter((l) => l.swapped).map((l) => l.at),
      lines: looks.filter((l) => l.swapped).map((l) => l.at),
    };
  });
}

/** 마지막 부모부터 거꾸로 내리기. 부모 하나를 끝낼 때마다의 배열과 옮긴 횟수 */
export function bottomUp(keys: readonly number[]) {
  const items = itemsOf(keys);
  let moved = 0;
  const rounds: {
    at: number;
    id: string;
    items: Item[];
    moved: number;
    path: number[];
    lines: number[];
  }[] = [];
  for (let i = parentOf(items.length - 1); i >= 0; i--) {
    const id = items[i].id;
    const looks = siftDown(items, i);
    moved += swapsIn(looks);
    rounds.push({
      at: i,
      lines: looks.filter((l) => l.swapped).map((l) => l.other),
      id,
      items: [...items],
      moved,
      path: looks.filter((l) => l.swapped).map((l) => l.at),
    });
  }
  return rounds;
}

const f = (
  items: readonly Item[],
  s: Partial<HeapifyState>,
  caption: string,
): Frame<HeapifyState> => ({
  state: {
    items,
    size: items.length,
    moving: null,
    path: [],
    lines: [],
    ready: [],
    moved: 0,
    steps: null,
    ...s,
  },
  caption,
});

/** i 번부터 끝까지 */
const since = (i: number, n: number) => Array.from({ length: n - i }, (_, k) => i + k);

/** 직접 입력: 한 번 바꿀 때마다 한 단계. 바꿀 것이 없는 부모도 한 단계다 */
export const input = sceneInput({
  fields: [
    numbers({
      label: { ko: "값", en: "Values" },
      start: "9 4 7 1 8 2 5",
      count: [2, 7],
      range: [0, 99],
    }),
  ],
  samples: [["2 1"], ["99 98 97 96 95 94 93"], ["1 2 3 4 5 6 7"], ["5 5 5 5"], ["40 10 30 5 20"]],
  frames: (locale, keys) => {
    const say = (ko: string, en: string) => (locale === "ko" ? ko : en);
    const n = keys.length;
    const start = itemsOf(keys);
    const leaf = parentOf(n - 1) + 1;
    const now = [...start];
    let moved = 0;
    const steps: Frame<HeapifyState>[] = [];
    for (let i = leaf - 1; i >= 0; i--) {
      const { id, key } = now[i];
      const both = rightOf(i) < n;
      // 두 자식이 같으면 "더 작은 자식" 이 없다
      const twins = both && now[leftOf(i)].key === now[rightOf(i)].key;
      const child = now[childToUse(now, i, n)].key;
      const swaps = siftDown(now, i).filter((look) => look.swapped);
      if (swaps.length === 0)
        steps.push(
          f(
            [...now],
            { moving: id, ready: since(i, n), moved },
            twins
              ? say(
                  `${i}번의 ${josa(key, "은", "는")} 두 자식 어느 쪽보다도 크지 않습니다. 그대로 둡니다.`,
                  `The ${key} at number ${i} is not larger than either of its children. It stays.`,
                )
              : say(
                  `${i}번의 ${josa(key, "은", "는")} ${both ? "더 작은 " : ""}자식 ${child} 보다 크지 않습니다. 그대로 둡니다.`,
                  `The ${key} at number ${i} is not larger than its ${both ? "smaller " : ""}child, ${child}. It stays.`,
                ),
          ),
        );
      swaps.forEach((look, k) => {
        const { key: other } = look.after[look.at];
        moved += 1;
        steps.push(
          f(
            look.after,
            {
              moving: id,
              path: swaps.slice(0, k + 1).map((x) => x.at),
              lines: swaps.slice(0, k + 1).map((x) => x.other),
              ready: since(i, n),
              moved,
            },
            k > 0
              ? say(
                  `내려온 ${look.at}번에서도 자식 ${josa(other, "이", "가")} 더 작습니다. 한 번 더 바꿉니다.`,
                  `At number ${look.at}, too, there is a smaller child, ${other}. One more swap.`,
                )
              : !both
                ? say(
                    `${i}번의 ${josa(key, "은", "는")} 하나뿐인 자식 ${other} 보다 큽니다. 둘을 바꿉니다.`,
                    `The ${key} at number ${i} is larger than its only child, ${other}, so the two swap.`,
                  )
                : twins
                  ? say(
                      `${i}번의 ${josa(key, "을", "를")} 자식 ${josa(other, "과", "와")} 바꿉니다. 두 자식이 같아 어느 쪽이든 됩니다.`,
                      `The ${key} at number ${i} swaps with a child, ${other}. The two children are equal, so either will do.`,
                    )
                  : say(
                      `${i}번의 ${josa(key, "을", "를")} 두 자식 가운데 작은 ${josa(other, "과", "와")} 바꿉니다.`,
                      `The ${key} at number ${i} swaps with the smaller of its children, ${other}.`,
                    ),
          ),
        );
      });
    }
    const first = now[0].key;
    return [
      f(
        start,
        {},
        say(
          `값 ${n}개를 적은 차례대로 놓았습니다. 아직은 힙이라는 보장이 없습니다.`,
          `The ${n} values stand in the order you typed them. Nothing says this is a heap yet.`,
        ),
      ),
      f(
        start,
        { ready: since(leaf, n) },
        leaf === n - 1
          ? say(
              `${leaf}번은 자식이 없습니다. 값 하나로 된 힙이니 손댈 것이 없습니다.`,
              `Number ${leaf} has no children. It is a heap of one, so there is nothing to do.`,
            )
          : say(
              `${leaf}번부터 ${n - 1}번까지는 자식이 없습니다. 저마다 값 하나로 된 힙이니 손댈 것이 없습니다.`,
              `Numbers ${leaf} to ${n - 1} have no children. Each is a heap of one, so there is nothing to do.`,
            ),
      ),
      ...steps,
      f(
        [...now],
        { ready: since(0, n), moved },
        moved === 0
          ? say(
              `한 번도 바꾸지 않았습니다. 처음부터 힙이었고, 맨 위의 ${josa(first, "이", "가")} 가장 작습니다.`,
              `Not a single swap. It was a heap all along, with the smallest value, ${first}, at the top.`,
            )
          : say(
              `${moved === 1 ? "" : "모두 "}${times(moved)} 바꿔 힙이 되었습니다. 맨 위의 ${josa(first, "이", "가")} 가장 작습니다.`,
              `It is a heap now, after ${plural(moved, "swap")}. The smallest value, ${first}, is at the top.`,
            ),
      ),
    ];
  },
});

export function scenarios(locale: Locale): Scenario<HeapifyState>[] {
  const ko = locale === "ko";
  const n = START.length;
  const start = itemsOf(START);
  const [two, one, zero] = bottomUp(START);
  const ones = oneByOne(START);
  const upTo = (size: number) => Array.from({ length: size }, (_, k) => k);
  /** 앞의 size 개를 넣은 모습 */
  const added = (size: number, caption: string) =>
    f(
      ones[size - 1].items,
      {
        size,
        moving: `h${size - 1}`,
        path: ones[size - 1].path,
        lines: ones[size - 1].lines,
        ready: upTo(size),
        moved: ones[size - 1].moved,
      },
      caption,
    );
  return [
    {
      label: ko ? "아래에서부터" : "From the bottom",
      frames: [
        f(
          start,
          {},
          ko
            ? "큰 값부터 거꾸로 놓인 일곱 값입니다. 가장 많이 옮겨야 하는 경우입니다."
            : "Seven values, the largest first. This is the order that needs the most moves.",
        ),
        f(
          start,
          { ready: since(3, n) },
          ko
            ? "3번부터 6번까지는 자식이 없습니다. 저마다 값 하나로 된 힙이니 손댈 것이 없습니다."
            : "Numbers 3 to 6 have no children. Each is a heap of one, so there is nothing to do.",
        ),
        f(
          two.items,
          {
            moving: two.id,
            path: two.path,
            lines: two.lines,
            ready: since(2, n),
            moved: two.moved,
          },
          ko
            ? "자식이 있는 마지막 칸, 2번부터 합니다. 5 를 더 작은 자식 1 과 바꿉니다."
            : "We begin with number 2, the last one with children. The 5 swaps with its smaller child, 1.",
        ),
        f(
          one.items,
          {
            moving: one.id,
            path: one.path,
            lines: one.lines,
            ready: since(1, n),
            moved: one.moved,
          },
          ko
            ? "다음은 1번입니다. 6 을 3 과 바꿉니다. 이제 양쪽이 다 힙입니다."
            : "Then number 1. The 6 swaps with the 3. Now both sides are heaps.",
        ),
        f(
          zero.items,
          {
            moving: zero.id,
            path: zero.path,
            lines: zero.lines,
            ready: since(0, n),
            moved: zero.moved,
          },
          ko
            ? "맨 위의 7 이 1 과, 이어서 2 와 바꾸며 내려갑니다. 모두 네 번 옮겨 힙이 됐습니다."
            : "The 7 at the top goes down past the 1 and the 2. Four moves in all, and it is a heap.",
        ),
      ],
    },
    {
      label: ko ? "하나씩 넣으면" : "One by one",
      frames: [
        added(
          1,
          ko
            ? "같은 일곱 값을 앞에서부터 하나씩 넣습니다. 7 하나는 그대로 힙입니다."
            : "The same seven values go in one by one. The 7 alone is a heap already.",
        ),
        added(
          2,
          ko
            ? "6 을 넣으니 7 보다 작아 한 번 올라갑니다."
            : "The 6 goes in. It is smaller than the 7 and moves up once.",
        ),
        added(
          4,
          ko
            ? "5 는 한 번, 4 는 두 번 올라갔습니다. 넣는 값마다 맨 위까지 갑니다."
            : "The 5 moved up once, the 4 twice. Every new value goes all the way to the top.",
        ),
        added(
          7,
          ko
            ? "3, 2, 1 도 두 번씩 올라 모두 열 번입니다. 아래에서부터 할 때는 네 번이었습니다."
            : "The 3, 2 and 1 also moved up twice: ten moves in all. From the bottom it took four.",
        ),
      ],
    },
    {
      label: ko ? "왜 다른가" : "Why they differ",
      frames: [
        f(
          start,
          { steps: downSteps(n), path: [0] },
          ko
            ? "칸마다 많아야 몇 층을 내려가는지 적었습니다. 맨 위 하나만 두 층을 갑니다."
            : "Each cell shows how many levels it can move down at most. Only the top can go two.",
        ),
        f(
          start,
          { steps: downSteps(n), ready: since(3, n), moved: sum(downSteps(n)) },
          ko
            ? "가장 많은 맨 아래 넷은 0 입니다. 모두 더해도 4 입니다."
            : "The four at the bottom, the largest group, are 0. The sum is only 4.",
        ),
        f(
          start,
          { steps: upSteps(n), path: since(3, n) },
          ko
            ? "하나씩 넣으면 거꾸로 올라갑니다. 이번에는 맨 아래 넷이 두 층씩 갑니다."
            : "One by one, they move up instead. Now the four at the bottom go two levels each.",
        ),
        f(
          start,
          { steps: upSteps(n), path: since(3, n), moved: sum(upSteps(n)) },
          ko
            ? "가장 많은 쪽이 가장 멀리 가서 모두 10 입니다. 값이 많아질수록 더 벌어집니다."
            : "The largest group has the longest way, so the sum is 10. With more values the gap widens.",
        ),
      ],
    },
  ];
}

export function describe(s: HeapifyState): string {
  const what = s.steps
    ? `levels to move ${s.steps.join(" ")}`
    : `array ${keysOf(s.items).join(" ")}`;
  const moving =
    s.moving === null ? "" : `, moved value now at ${s.items.findIndex((x) => x.id === s.moving)}`;
  const path = s.path.length ? `, marked ${s.path.join(" ")}` : "";
  return `${what}, ${s.size} in the tree${moving}${path}, ready ${s.ready.length}, ${s.moved} moves`;
}
