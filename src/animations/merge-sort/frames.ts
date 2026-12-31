// 병합 정렬 (DSA-005). 한 장짜리 줄에서 시작해 옆끼리 합치면 줄이 두 배씩 길어진다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import { josa, times } from "@/lib/josa";
import { numbers, sceneInput } from "@/lib/player/input";
import type { Frame } from "@/lib/player/player";
import { cardsOf, nameOf, type Card } from "../insertion-sort/cards";
import { merge, mergeSort } from "../merge-two-runs/merge";

export const START = [6, 3, 8, 1, 7, 2, 5, 4] as const;
export const SORT = mergeSort(cardsOf(START));

export interface SortState {
  /** 층마다 보이는 줄들. 맨 위가 한 장짜리다 */
  levels: readonly (readonly (readonly Card[])[])[];
  /** 눈여겨볼 줄들. "층-번호" 로 적는다. 방금 합친 줄이거나 짝이 없어 기다리는 줄이다 */
  fresh: readonly string[];
  /** 오른쪽에 옮긴 장수를 적을 자리를 비워 두나 */
  tally: boolean;
  /** 몇 층까지 옮긴 장수를 적었나 */
  counted: number;
  /** 위에 적는 셈 */
  sum: string | null;
}

/** n 장을 합치는 층의 수. 두 배씩 늘려 n 에 닿을 때까지 센다 */
export function passesOf(n: number): number {
  let passes = 0;
  for (let run = 1; run < n; run *= 2) passes++;
  return passes;
}

/** n 장일 때 level 층의 줄 수 */
export const linesAt = (n: number, level: number) => Math.ceil(n / 2 ** level);
/** level 층의 group 번 줄이, 앞 층에서 짝이 없어 그대로 남은 것인가 */
export const isLeft = (n: number, level: number, group: number) =>
  level > 0 && group * 2 + 1 >= linesAt(n, level - 1);

/** 층마다 앞의 shown 줄까지 보이는 모습. 마지막 층의 끝 fresh 줄이 방금 생긴 것이다 */
const shot =
  (levels: SortState["levels"]) =>
  (
    shown: readonly number[],
    fresh: number,
    caption: string,
    s: Partial<SortState> = {},
  ): Frame<SortState> => {
    const lines = shown.map((k, level) => levels[level].slice(0, k));
    const last = lines.length - 1;
    return {
      state: {
        levels: lines,
        fresh: Array.from({ length: fresh }, (_, i) => `${last}-${lines[last].length - 1 - i}`),
        tally: false,
        counted: 0,
        sum: null,
        ...s,
      },
      caption,
    };
  };

/** 직접 입력: 한 번 합칠 때마다 한 단계. 짝이 없는 줄이 생기면 그것도 한 단계로 알린다 */
export const input = sceneInput({
  fields: [
    numbers({
      label: { ko: "카드", en: "Cards" },
      start: "5 2 9 1 7 3",
      count: [2, 8],
      range: [0, 99],
    }),
  ],
  samples: [
    ["2 1"],
    ["30 20 10"],
    ["50 40 30 20 10"],
    ["99 98 97 96 95 94 93 92"],
    ["7 7 7 7 7 7"],
    ["12 40 3 88 61 5 27"],
  ],
  frames: (locale, keys) => {
    const say = (ko: string, en: string) => (locale === "ko" ? ko : en);
    const { levels, compares } = mergeSort(cardsOf(keys));
    const f = shot(levels);
    const n = keys.length;
    const total = compares.reduce((a, b) => a + b, 0);
    const steps = levels.slice(1).flatMap((lines, k) =>
      lines.flatMap((line, g) => {
        const [left, right] = [levels[k][g * 2], levels[k][g * 2 + 1]];
        const shown = [...levels.slice(0, k + 1).map((level) => level.length), g + 1];
        if (!right) {
          // 짝이 없는 줄은 처음 생긴 자리에서 기다린다. 처음 한 번만 알린다
          if (isLeft(n, k, g * 2)) return [];
          const caption = say(
            `짝이 없는 ${left.length}장짜리 줄은 그대로 두고, 합칠 짝이 생길 때까지 기다립니다.`,
            `This line of ${left.length} has no partner. It stays as it is and waits for one.`,
          );
          return [f(shown, 0, caption, { fresh: [`${k}-${g * 2}`] })];
        }
        const { compares: c } = merge(left, right);
        const [a, b, len] = [left.length, right.length, line.length];
        const caption =
          n === 2
            ? say(
                "한 장과 한 장을 합쳐 두 장이 정렬되었습니다. 한 번만 견줬습니다.",
                "The two single cards are merged, and both are sorted after one comparison.",
              )
            : len === n
              ? say(
                  `마지막으로 ${a}장과 ${b}장을 합쳐 ${n}장이 정렬되었습니다. 모두 ${total}번 견줬습니다.`,
                  `The last merge joins lines of ${a} and ${b}. All ${n} are sorted, after ${total} comparisons in total.`,
                )
              : len === 2
                ? say(
                    `옆끼리 합칩니다. ${josa(left[0].key, "과", "와")} ${josa(right[0].key, "을", "를")} 견주어 두 장짜리 줄을 만듭니다.`,
                    `Neighbors are merged. We compare ${left[0].key} and ${right[0].key} and get a line of two.`,
                  )
                : say(
                    `${a}장과 ${b}장을 합칩니다. 맨 앞끼리 ${times(c)} 견주니 ${len}장짜리 줄이 됩니다.`,
                    `Lines of ${a} and ${b} are merged. ${c === 1 ? "One comparison of the front cards makes" : `${c} comparisons of the front cards make`} a line of ${len}.`,
                  );
        return [f(shown, 1, caption)];
      }),
    );
    return [
      f(
        [n],
        0,
        say(
          `카드 한 장은 이미 정렬된 줄입니다. 정렬된 줄이 ${n}개 있는 셈입니다.`,
          `A single card is a sorted line. So what we have is ${n} sorted lines.`,
        ),
      ),
      ...steps,
    ];
  },
});

export function scenarios(locale: Locale): Scenario<SortState>[] {
  const ko = locale === "ko";
  const f = shot(SORT.levels);
  const all = [8, 4, 2, 1];
  const million = passesOf(1_000_000);
  return [
    {
      label: ko ? "두 배씩 합치기" : "Twice as long",
      frames: [
        f(
          [8],
          0,
          ko
            ? "카드 한 장은 이미 정렬된 줄입니다. 그러니 정렬된 줄이 여덟 있는 셈입니다."
            : "A single card is a sorted line. So what we have is eight sorted lines.",
        ),
        f(
          [8, 1],
          1,
          ko
            ? "옆끼리 합칩니다. 6 과 3 은 두 장짜리 줄 3 6 이 됩니다."
            : "Neighbors are merged. 6 and 3 become a line of two, 3 6.",
        ),
        f(
          [8, 4],
          3,
          ko
            ? "나머지도 둘씩 합칩니다. 두 장짜리 줄이 넷입니다."
            : "The others are merged in pairs as well. Now there are four lines of two.",
        ),
        f(
          [8, 4, 1],
          1,
          ko
            ? "또 옆끼리 합칩니다. 3 6 과 1 8 은 1 3 6 8 이 됩니다."
            : "Neighbors are merged again. 3 6 and 1 8 become 1 3 6 8.",
        ),
        f(
          [8, 4, 2],
          1,
          ko
            ? "오른쪽도 합치니 네 장짜리 줄이 둘입니다."
            : "With the right side merged too, there are two lines of four.",
        ),
        f(
          all,
          1,
          ko
            ? "마지막으로 둘을 합칩니다. 여덟 장이 한 줄로 정렬되었습니다."
            : "One last merge joins the two. All eight cards are in one sorted line.",
        ),
      ],
    },
    {
      label: ko ? "층마다 같은 일" : "Work per level",
      frames: [
        f(
          all,
          0,
          ko
            ? "줄의 길이는 1, 2, 4, 8 로 두 배씩 늘었습니다. 합친 층은 셋입니다."
            : "The lines grew from 1 to 2, 4 and 8, doubling each time. That took three levels of merging.",
          { tally: true },
        ),
        f(
          all,
          0,
          ko
            ? "첫 층에서는 여덟 장을 한 번씩 옮겼습니다."
            : "On the first level, each of the eight cards moved once.",
          { tally: true, counted: 1 },
        ),
        f(
          all,
          0,
          ko
            ? "어느 층이든 여덟 장을 모두 옮깁니다. 세 층이면 스물네 번입니다."
            : "On every level all eight cards move. Three levels make twenty-four moves.",
          { tally: true, counted: 3, sum: "8 x 3 = 24" },
        ),
        f(
          all,
          0,
          ko
            ? "카드가 두 배가 되어도 층은 하나만 늡니다. 백만 장이면 스무 층입니다."
            : "Twice as many cards add just one level. For a million cards it is twenty levels.",
          {
            tally: true,
            counted: 3,
            sum: `1,000,000 x ${million} = ${(1_000_000 * million).toLocaleString("en-US")}`,
          },
        ),
      ],
    },
  ];
}

export function describe(s: SortState): string {
  const lines = s.levels.map((level) => level.map((l) => l.map(nameOf).join("-")).join(" "));
  const counted = s.counted ? `, moves noted for ${s.counted} levels` : "";
  return `${lines.join(" | ")}${counted}${s.sum ? `, ${s.sum}` : ""}`;
}
