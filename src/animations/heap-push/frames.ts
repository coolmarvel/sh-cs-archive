// 넣기 (DSA-004). 맨 끝에 붙이고, 부모보다 작은 동안 바꿔 올린다. 견주는 단계와 바꾼 단계를 나누어 보인다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import { josa, plural, times } from "@/lib/josa";
import { numbers, sceneInput } from "@/lib/player/input";
import type { Frame } from "@/lib/player/player";
import { itemsOf, keysOf, parentOf, push, type Item } from "../heap-in-an-array/heap";

export const START = [1, 3, 2, 7, 4, 5] as const;
export const BIG = [2, 5, 3, 9, 6, 4, 8, 12, 10, 7, 11, 15, 13, 14] as const;

export interface PushState {
  items: readonly Item[];
  /** 아직 밖에 있는 새 값 */
  waiting: Item | null;
  /** 새 값이 있는 칸 */
  at: number | null;
  /** 견주는 부모 칸 */
  other: number | null;
  /** 새 값이 지나온 칸 */
  path: readonly number[];
  looked: number;
  moved: number;
  done: boolean;
}

const f = (items: readonly Item[], s: Partial<PushState>, caption: string): Frame<PushState> => ({
  state: {
    items: [...items],
    waiting: null,
    at: null,
    other: null,
    path: [],
    looked: 0,
    moved: 0,
    done: false,
    ...s,
  },
  caption,
});

/** 직접 입력: 빈 힙에 적은 차례대로 넣는다. 맨 끝에 붙일 때와 한 번 바꿀 때마다 한 단계다 */
export const input = sceneInput({
  fields: [
    numbers({
      label: { ko: "넣을 값", en: "Values to add" },
      start: "5 3 8 1 9 2",
      count: [2, 7],
      range: [0, 99],
    }),
  ],
  samples: [["2 1"], ["99 98 97 96 95 94 93"], ["1 2 3 4 5 6 7"], ["5 5 5"], ["40 10 30 5 20"]],
  frames: (locale, keys) => {
    const say = (ko: string, en: string) => (locale === "ko" ? ko : en);
    const all = itemsOf(keys);
    const heap: Item[] = [];
    let looked = 0;
    let moved = 0;
    const steps = all.flatMap((item, i) => {
      const { key } = item;
      const before = [...heap, item];
      const swaps = push(heap, item).filter((look) => look.swapped);
      const next = all[i + 1] ?? null;
      const other = i === 0 ? null : parentOf(i);
      const parent = other === null ? null : before[other].key;
      looked += i === 0 ? 0 : 1;
      const added = f(
        before,
        {
          at: i,
          other,
          waiting: swaps.length ? null : next,
          looked,
          moved,
          done: swaps.length === 0,
        },
        parent === null
          ? say(
              `첫 값 ${josa(key, "은", "는")} 0번에 놓습니다. 하나뿐이니 그대로 힙입니다.`,
              `The first value, ${key}, goes to number 0. On its own it is a heap already.`,
            )
          : swaps.length
            ? say(
                `${josa(key, "을", "를")} 맨 끝인 ${i}번에 붙입니다. 부모 ${parent} 보다 작아 규칙에 어긋납니다.`,
                `The ${key} goes to the end, number ${i}. It is smaller than its parent, ${parent}, against the rule.`,
              )
            : say(
                `${josa(key, "을", "를")} 맨 끝인 ${i}번에 붙입니다. 부모 ${parent} 보다 작지 않으니 그대로 둡니다.`,
                `The ${key} goes to the end, number ${i}. It is not smaller than its parent, ${parent}, so it stays.`,
              ),
      );
      return [
        added,
        ...swaps.map((look, k) => {
          const over = k === swaps.length - 1;
          // 바꾼 다음에는 새 부모와 견준다. 맨 위면 견줄 부모가 없다
          const up = look.other === 0 ? null : parentOf(look.other);
          moved += 1;
          looked += up === null ? 0 : 1;
          const down = look.after[look.at].key;
          const above = up === null ? null : look.after[up].key;
          return f(
            look.after,
            {
              at: look.other,
              other: up,
              path: swaps.slice(0, k + 1).map((x) => x.at),
              waiting: over ? next : null,
              looked,
              moved,
              done: over,
            },
            above === null
              ? say(
                  `${josa(down, "과", "와")} 바꾸니 맨 위입니다. ${josa(key, "이", "가")} 지금까지 넣은 값 가운데 가장 작습니다.`,
                  `It swaps with the ${down} and is at the top. ${key} is the smallest value so far.`,
                )
              : over
                ? say(
                    `${josa(down, "과", "와")} 바꿉니다. 새 부모 ${above} 보다는 작지 않으니 여기서 멈춥니다.`,
                    `It swaps with the ${down}. It is not smaller than its new parent, ${above}, so it stops here.`,
                  )
                : say(
                    `${josa(down, "과", "와")} 바꿉니다. 그런데 새 부모 ${above} 보다도 작습니다.`,
                    `It swaps with the ${down}. But it is smaller than its new parent, ${above}, as well.`,
                  ),
          );
        }),
      ];
    });
    return [
      f(
        [],
        { waiting: all[0] },
        say(
          `빈 힙에 ${keys.length}개를 적은 차례대로 넣습니다. 새 값은 늘 맨 끝에 붙습니다.`,
          `We put the ${keys.length} values into an empty heap, in the order you typed. Each goes to the end first.`,
        ),
      ),
      ...steps,
      f(
        heap,
        { looked, moved, done: true },
        say(
          `${keys.length}개가 든 힙입니다. ${looked === 1 ? "" : "모두 "}${times(looked)} 견주고 ` +
            (moved ? `${times(moved)} 바꿨습니다.` : "한 번도 바꾸지 않았습니다."),
          `A heap of ${keys.length} values, after ${plural(looked, "comparison")} and ` +
            (moved ? `${plural(moved, "swap")}.` : "not a single swap."),
        ),
      ),
    ];
  },
});

export function scenarios(locale: Locale): Scenario<PushState>[] {
  const ko = locale === "ko";
  const start = itemsOf(START);
  const zero: Item = { id: "new", key: 0 };
  const climbed = [...start];
  const up = push(climbed, zero);
  const eight: Item = { id: "new", key: 8 };
  const stayed = [...start];
  const stop = push(stayed, eight);
  const big = itemsOf(BIG);
  const one: Item = { id: "new", key: 1 };
  const tall = [...big];
  const far = push(tall, one);
  const last = big.length;
  const way = [last, ...far.map((l) => l.other)];
  return [
    {
      label: ko ? "맨 위까지" : "Up to the top",
      frames: [
        f(
          start,
          { waiting: zero },
          ko
            ? "여섯 값이 든 힙에 0 을 넣습니다. 다음 빈 칸은 6번입니다."
            : "A heap of six values. We put in a 0. The next free cell is number 6.",
        ),
        f(
          [...start, zero],
          { at: 6 },
          ko
            ? "맨 끝에 붙입니다. 다른 데 끼우면 뒤의 값을 모두 밀어야 합니다."
            : "It goes to the very end. Anywhere else, all the values behind it would have to shift.",
        ),
        f(
          [...start, zero],
          { at: 6, other: 2, looked: 1 },
          ko
            ? "6번의 부모는 2번입니다. 0 이 2 보다 작으니 규칙에 어긋납니다."
            : "The parent of number 6 is number 2. The 0 is smaller than the 2, against the rule.",
        ),
        f(
          up[0].after,
          { at: 2, path: [6], looked: 1, moved: 1 },
          ko
            ? "둘을 바꿉니다. 0 이 한 층 올라갔습니다."
            : "The two swap. The 0 is one level higher.",
        ),
        f(
          up[0].after,
          { at: 2, other: 0, path: [6], looked: 2, moved: 1 },
          ko
            ? "새 부모는 맨 위의 1 입니다. 0 이 또 작습니다."
            : "The new parent is the 1 at the top. The 0 is smaller again.",
        ),
        f(
          up[1].after,
          { at: 0, path: [6, 2], looked: 2, moved: 2, done: true },
          ko
            ? "바꾸고 나니 맨 위입니다. 두 번 견주고 두 번 바꿔 끝났습니다."
            : "One more swap, and it is at the top. Two comparisons and two swaps did it.",
        ),
      ],
    },
    {
      label: ko ? "바로 멈추기" : "Stopping at once",
      frames: [
        f(
          start,
          { waiting: eight },
          ko ? "같은 힙에 이번에는 8 을 넣습니다." : "The same heap, and this time an 8 goes in.",
        ),
        f(
          stayed,
          { at: 6 },
          ko ? "역시 맨 끝인 6번에 붙입니다." : "Again it is added at the end, as number 6.",
        ),
        f(
          stayed,
          { at: 6, other: 2, looked: stop.length },
          ko
            ? "부모인 2번의 2 보다 큽니다. 규칙에 맞으니 올라갈 일이 없습니다."
            : "It is larger than its parent, the 2 at number 2. The rule holds, so it does not move up.",
        ),
        f(
          stayed,
          { at: 6, looked: stop.length, done: true },
          ko
            ? "그 위는 볼 것도 없습니다. 2 의 위에는 2 보다 큰 값이 없기 때문입니다."
            : "No need to look further up. Nothing above the 2 is larger than the 2.",
        ),
      ],
    },
    {
      label: ko ? "길 하나만" : "Just one path",
      frames: [
        f(
          big,
          { waiting: one },
          ko
            ? "값이 열넷인 힙에 1 을 넣습니다. 다음 빈 칸은 14번입니다."
            : "A heap of fourteen values. A 1 goes in, and the next free cell is number 14.",
        ),
        f(
          [...big, one],
          { at: last, path: way.slice(1) },
          ko
            ? "견줄 상대는 맨 위까지 가는 길에 있는 6번, 2번, 0번뿐입니다."
            : "It can meet only the values on its way to the top: numbers 6, 2 and 0.",
        ),
        f(
          far[1].after,
          { at: 2, path: [14, 6], looked: 2, moved: 2 },
          ko
            ? "8 과 바꾸고 3 과 바꿨습니다. 나머지 값은 쳐다보지도 않았습니다."
            : "It has swapped with the 8 and the 3. The other values were not even looked at.",
        ),
        f(
          far[2].after,
          { at: 0, path: [14, 6, 2], looked: 3, moved: 3, done: true },
          ko
            ? "2 와도 바꿔 맨 위입니다. 열넷 가운데 셋만 견줬습니다."
            : "It swaps with the 2 and is at the top. Of fourteen values, it met just three.",
        ),
      ],
    },
  ];
}

export function describe(s: PushState): string {
  const w = s.waiting ? `, ${s.waiting.key} waiting` : "";
  const at = s.at === null ? "" : `, new value at ${s.at}`;
  const other = s.other === null ? "" : `, compared with parent ${parentOf(s.at ?? 0)}`;
  return `heap ${keysOf(s.items).join(" ")}${w}${at}${other}, ${s.looked} comparisons, ${s.moved} swaps`;
}
