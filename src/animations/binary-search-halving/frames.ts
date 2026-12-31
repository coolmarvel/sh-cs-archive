// 이진 탐색: 반씩 버리기 (DSA-007). 정렬된 배열의 가운데를 보고 반을 버리는 일을 실제로 돌려 단계를 만든다.
// 셋째 시나리오는 정렬하지 않은 배열에 같은 일을 하면 있는 값을 없다고 답한다는 것을 보인다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import { josa } from "@/lib/josa";
import { number, numbers, sceneInput } from "@/lib/player/input";
import type { Frame } from "@/lib/player/player";

export const SORTED = [3, 8, 12, 17, 21, 26, 30, 34, 39, 45, 51, 58, 62, 70, 77] as const;
export const UNSORTED = [34, 8, 51, 17, 62, 3, 45] as const;

export interface Look {
  lo: number;
  hi: number;
  mid: number;
  sign: "small" | "large" | "same";
}

/** 양 끝을 포함하는 구간 lo..hi 로 찾는다. 본 칸을 차례로 돌려준다 */
export function search(a: readonly number[], key: number): { at: number | null; looks: Look[] } {
  const looks: Look[] = [];
  let lo = 0;
  let hi = a.length - 1;
  while (lo <= hi) {
    const mid = lo + Math.floor((hi - lo) / 2);
    const sign = a[mid] < key ? "small" : a[mid] > key ? "large" : "same";
    looks.push({ lo, hi, mid, sign });
    if (sign === "same") return { at: mid, looks };
    if (sign === "small") lo = mid + 1;
    else hi = mid - 1;
  }
  return { at: null, looks };
}

export interface HalvingState {
  values: readonly number[];
  key: number;
  /** 남은 후보. lo 가 hi 보다 크면 후보가 없다 */
  lo: number;
  hi: number;
  /** 지금까지 본 칸. 마지막이 지금 보는 칸이다 */
  looked: readonly number[];
  sign: Look["sign"] | null;
  /** 끝났나. 찾은 번호, 없으면 -1 */
  answer: number | null;
  /** 버린 쪽에 있던 찾는 값의 번호. 정렬하지 않은 시나리오에서만 */
  lost: number | null;
}

export const left = (s: Pick<HalvingState, "lo" | "hi">) => Math.max(0, s.hi - s.lo + 1);

/** 아직 아무 칸도 보지 않은 모습 */
const begin = (values: readonly number[], key: number): HalvingState => ({
  values,
  key,
  lo: 0,
  hi: values.length - 1,
  looked: [],
  sign: null,
  answer: null,
  lost: null,
});

/** n 번째 칸까지 보고 반을 버린 뒤의 모습 */
function after(values: readonly number[], key: number, n: number): HalvingState {
  const { at, looks } = search(values, key);
  const last = looks[n - 1];
  const lo = last.sign === "small" ? last.mid + 1 : last.lo;
  const hi = last.sign === "large" ? last.mid - 1 : last.hi;
  const over = n === looks.length;
  const kept = values.some((value, i) => value === key && i >= lo && i <= hi);
  const real = values.indexOf(key);
  return {
    values,
    key,
    lo: last.sign === "same" ? last.mid : lo,
    hi: last.sign === "same" ? last.mid : hi,
    looked: looks.slice(0, n).map((l) => l.mid),
    sign: last.sign,
    answer: over ? (at ?? -1) : null,
    lost: real >= 0 && !kept ? real : null,
  };
}

const at = (state: HalvingState, caption: string): Frame<HalvingState> => ({ state, caption });

/** 직접 입력: 가운데를 볼 때와 반을 버릴 때를 나누어 보인다. 정렬하지 않은 배열도 그대로 받아, 틀리는 답까지 보인다 */
export const input = sceneInput({
  fields: [
    numbers({
      label: { ko: "배열", en: "Array" },
      start: "2 5 9 14 20 33 41 58",
      count: [2, 15],
      range: [0, 99],
    }),
    number({ label: { ko: "찾는 값", en: "Look for" }, start: "33", range: [0, 99] }),
  ],
  samples: [
    ["1 2", "2"],
    ["10 11 12 13 14 15 16 17 18 19 20 21 22 23 24", "24"],
    ["10 20 30 40 50 60 70 80 90 99", "5"],
    ["7 7 7", "7"],
    ["34 8 51 17 62 3 45", "3"],
    ["9 1 8 2 7 3 6 4", "5"],
    ["30 10 20", "10"],
  ],
  // 무작위로는 정렬된 배열을 채우고, 찾는 값은 네 번에 세 번쯤 그 안에서 고른다
  any: (below) => {
    const keys = Array.from({ length: 8 + below(8) }, () => below(100)).sort((a, b) => a - b);
    return [keys.join(" "), String(below(4) ? keys[below(keys.length)] : below(100))];
  },
  frames: (locale, values, key) => {
    const say = (ko: string, en: string) => (locale === "ko" ? ko : en);
    const n = values.length;
    const sorted = values.every((value, i) => i === 0 || values[i - 1] <= value);
    const { looks } = search(values, key);
    const steps = looks.flatMap(({ lo, hi, mid, sign }, k) => {
      const value = values[mid];
      const before = k === 0 ? begin(values, key) : after(values, key, k);
      const next = after(values, key, k + 1);
      const first = k === 0;
      const room = hi - lo + 1;
      // 남은 칸이 짝수면 가운데가 둘이고, 그 가운데 앞의 것을 본다
      const place =
        room === 1
          ? say(`하나 남은 ${mid}번`, `number ${mid}, the only one left`)
          : room === 2
            ? say(
                `${first ? "" : "남은 "}두 칸 중 앞의 ${mid}번`,
                `number ${mid}, the first of the two${first ? "" : " left"}`,
              )
            : room % 2 === 0
              ? say(
                  `${first ? "가운데 두 칸" : "남은 칸의 가운데 둘"} 중 앞의 ${mid}번`,
                  `number ${mid}, the first of the middle two`,
                )
              : first
                ? say(`한가운데인 ${mid}번`, `number ${mid}, right in the middle`)
                : say(`남은 칸의 가운데인 ${mid}번`, `number ${mid}, the middle of what is left`);
      if (sign === "same")
        return [
          at(
            next,
            !sorted
              ? say(
                  `${mid}번에서 ${josa(key, "을", "를")} 찾았습니다. 작은 것부터 놓인 칸이 아니니 운이 좋았을 뿐입니다.`,
                  `There is ${key}, at number ${mid}. The cells do not run from smallest to largest, so that was just luck.`,
                )
              : looks.length < n
                ? say(
                    `${place}이 바로 ${key} 입니다. ${n}칸 가운데 ${looks.length}칸만 보고 찾았습니다.`,
                    `We look at ${place}. It holds ${key}, found after looking at only ${looks.length} of ${n} cells.`,
                  )
                : say(
                    `${place}이 바로 ${key} 입니다. ${n}칸을 모두 보고 찾았습니다.`,
                    `We look at ${place}. It holds ${key}, found after looking at ${n === 2 ? "both" : `all ${n}`} cells.`,
                  ),
          ),
        ];
      const small = sign === "small";
      const gone = small ? mid - lo + 1 : hi - mid + 1;
      const dropped = small ? values.slice(lo, mid + 1) : values.slice(mid, hi + 1);
      const look = at(
        { ...before, looked: next.looked, sign },
        say(
          `${place}을 봅니다. ${josa(value, "은", "는")} ${key} 보다 ${small ? "작습니다" : "큽니다"}.`,
          `We look at ${place}. ${value} is ${small ? "less" : "greater"} than ${key}.`,
        ),
      );
      const cells =
        gone === 1
          ? say(`${mid}번 한 칸`, `number ${mid}`)
          : small
            ? say(`${mid}번까지 ${gone}칸`, `the ${gone} cells up to number ${mid}`)
            : say(`${mid}번부터 ${gone}칸`, `the ${gone} cells from number ${mid} on`);
      if (next.answer !== null)
        return [
          look,
          at(
            next,
            next.lost !== null
              ? say(
                  `${cells}을 버리니 남은 칸이 없어 ${josa(key, "이", "가")} 없다고 답합니다. 실은 ${next.lost}번에 있으니 틀린 답입니다.`,
                  `We drop ${cells}. None is left, so the answer is that ${key} is missing. But it is at number ${next.lost}.`,
                )
              : sorted
                ? say(
                    `${cells}을 버리니 남은 칸이 없습니다. ${josa(key, "은", "는")} 없는 값입니다.`,
                    `We drop ${cells}, and nothing is left. ${key} is not in this array.`,
                  )
                : say(
                    `${cells}을 버리니 남은 칸이 없어 없다고 답합니다. 이번에는 ${josa(key, "이", "가")} 정말로 없습니다.`,
                    `We drop ${cells}. None is left, so the answer is that ${key} is missing. This time it really is.`,
                  ),
          ),
        ];
      return [
        look,
        at(
          next,
          gone === 1
            ? say(`${cells}만 버리고 남은 쪽으로 갑니다.`, `Only ${cells} goes, and we move on.`)
            : sorted
              ? say(
                  `정렬되어 있으니 ${cells}은 모두 ${key} 보다 ${small ? "작습니다" : "큽니다"}. 한꺼번에 버립니다.`,
                  `They are sorted, so ${cells} are ${gone === 2 ? "both" : "all"} ${small ? "less" : "greater"} than ${key}. Out they go.`,
                )
              : before.lost !== null
                ? say(
                    `${cells}을 버립니다. ${josa(key, "은", "는")} 앞에서 이미 버렸으니 남은 쪽에는 없습니다.`,
                    `We drop ${cells}. The ${key} went earlier, so it cannot be in what is left.`,
                  )
                : next.lost !== null
                  ? say(
                      `${cells}을 버립니다. 그런데 찾는 ${josa(key, "이", "가")} 바로 그 속에 있었습니다.`,
                      `We drop ${cells}. But the ${key} we look for was right there.`,
                    )
                  : dropped.includes(key)
                    ? say(
                        `${cells}을 버립니다. 그 속에 ${josa(key, "이", "가")} 있었지만, 남은 쪽에도 있습니다.`,
                        `We drop ${cells}. The ${key} was among them, but there is another in what is left.`,
                      )
                    : say(
                        `${cells}을 버립니다. 그 속에 ${josa(key, "이", "가")} 없었다는 보장은 없습니다.`,
                        `We drop ${cells}, with no guarantee that ${key} was not among them.`,
                      ),
        ),
      ];
    });
    return [
      at(
        begin(values, key),
        sorted
          ? say(
              `정렬된 ${n}칸에서 ${josa(key, "을", "를")} 찾습니다. 아직은 어느 칸에나 있을 수 있습니다.`,
              `We look for ${key} in ${n} sorted cells. So far it could be in any of them.`,
            )
          : say(
              `이 ${n}칸은 작은 것부터 놓여 있지 않습니다. 그래도 똑같이 반씩 버리면 어떻게 되는지 봅니다.`,
              `These ${n} cells do not run from smallest to largest. Let us see what happens if we drop half each time anyway.`,
            ),
      ),
      ...steps,
    ];
  },
});

export function scenarios(locale: Locale): Scenario<HalvingState>[] {
  const ko = locale === "ko";
  const first = { ...begin(SORTED, 62), looked: [7], sign: "small" as const };
  return [
    {
      label: ko ? "62 찾기" : "Finding 62",
      frames: [
        at(
          begin(SORTED, 62),
          ko
            ? "정렬된 열다섯 칸에서 62 를 찾습니다. 아직은 어느 칸에나 있을 수 있습니다."
            : "We look for 62 in fifteen sorted cells. So far it could be in any of them.",
        ),
        at(
          first,
          ko
            ? "한가운데인 7번을 봅니다. 34 는 62 보다 작습니다."
            : "We look at number 7, right in the middle. 34 is less than 62.",
        ),
        at(
          after(SORTED, 62, 1),
          ko
            ? "정렬되어 있으니 7번의 왼쪽은 보지 않아도 모두 작습니다. 한 번에 여덟 칸을 버립니다."
            : "The cells are sorted, so all to the left of 7 are less too. Eight cells go at once.",
        ),
        at(
          after(SORTED, 62, 2),
          ko
            ? "남은 일곱 칸의 가운데는 11번입니다. 58 도 작아서 왼쪽 네 칸을 버립니다."
            : "The middle of the seven left is number 11. Its 58 is less as well, so four cells on the left go.",
        ),
        at(
          after(SORTED, 62, 3),
          ko
            ? "남은 셋의 가운데는 13번이고 70 입니다. 이번에는 커서 오른쪽 두 칸을 버립니다."
            : "The middle of the three left is number 13. Its 70 is greater, so this time two on the right go.",
        ),
        at(
          after(SORTED, 62, 4),
          ko
            ? "하나 남은 12번이 62 입니다. 열다섯 칸 가운데 네 칸만 보고 찾았습니다."
            : "The one cell left, number 12, holds 62. We found it by looking at only four of fifteen cells.",
        ),
      ],
    },
    {
      label: ko ? "없는 값 40" : "40 is missing",
      frames: [
        at(
          after(SORTED, 40, 1),
          ko
            ? "이번에는 40 을 찾습니다. 7번의 34 가 40 보다 작아 오른쪽 일곱 칸이 남았습니다."
            : "Now we look for 40. The 34 at number 7 is less than 40, so the seven cells on the right are left.",
        ),
        at(
          after(SORTED, 40, 2),
          ko
            ? "11번의 58 은 40 보다 큽니다. 오른쪽을 버려 세 칸이 남았습니다."
            : "The 58 at number 11 is greater than 40. The right side goes, and three cells are left.",
        ),
        at(
          after(SORTED, 40, 3),
          ko
            ? "9번의 45 도 큽니다. 8번 한 칸만 남았습니다."
            : "The 45 at number 9 is greater too. Only number 8 is left.",
        ),
        at(
          after(SORTED, 40, 4),
          ko
            ? "8번은 39 라 작습니다. 남은 칸이 없으니 40 은 없습니다. 있었다면 39 와 45 사이입니다."
            : "Number 8 holds 39, which is less. Nothing is left, so 40 is not here. It would be between 39 and 45.",
        ),
      ],
    },
    {
      label: ko ? "정렬하지 않으면" : "Not sorted",
      frames: [
        at(
          begin(UNSORTED, 3),
          ko
            ? "뒤섞인 일곱 칸에서 3 을 찾습니다. 우리 눈에는 5번에 있는 것이 보입니다."
            : "We look for 3 in seven mixed-up cells. We can see that it is at number 5.",
        ),
        at(
          after(UNSORTED, 3, 1),
          ko
            ? "가운데 3번의 17 은 3 보다 큽니다. 오른쪽을 버리는데, 3 은 바로 그쪽에 있었습니다."
            : "The 17 at number 3 is greater than 3. The right side goes, and that is just where the 3 was.",
        ),
        at(
          after(UNSORTED, 3, 2),
          ko
            ? "1번의 8 도 커서 또 오른쪽을 버립니다. 0번만 남았습니다."
            : "The 8 at number 1 is greater too, so the right side goes again. Only number 0 is left.",
        ),
        at(
          after(UNSORTED, 3, 3),
          ko
            ? "0번은 34 입니다. 남은 칸이 없어 없다고 답합니다. 오류도 나지 않는 틀린 답입니다."
            : "Number 0 holds 34. Nothing is left, so the answer is that 3 is missing. It is wrong, and no error is raised.",
        ),
      ],
    },
  ];
}

export function describe(s: HalvingState): string {
  const now = s.looked.at(-1);
  const what =
    s.answer === null
      ? `${left(s)} cells left`
      : s.answer < 0
        ? "not found"
        : `found at ${s.answer}`;
  return `looking for ${s.key}: ${now === undefined ? "nothing looked at" : `looked at ${s.looked.join(" ")}, last value ${s.values[now]}`}, ${what}`;
}
