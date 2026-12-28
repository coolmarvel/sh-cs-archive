// 이진 탐색: 반씩 버리기 (DSA-007). 정렬된 배열의 가운데를 보고 반을 버리는 일을 실제로 돌려 단계를 만든다.
// 셋째 시나리오는 정렬하지 않은 배열에 같은 일을 하면 있는 값을 없다고 답한다는 것을 보인다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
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

export function scenarios(locale: Locale): Scenario<HalvingState>[] {
  const ko = locale === "ko";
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
  const after = (values: readonly number[], key: number, n: number): HalvingState => {
    const { at, looks } = search(values, key);
    const last = looks[n - 1];
    const lo = last.sign === "small" ? last.mid + 1 : last.lo;
    const hi = last.sign === "large" ? last.mid - 1 : last.hi;
    const over = n === looks.length;
    const real = values.indexOf(key);
    return {
      values,
      key,
      lo: last.sign === "same" ? last.mid : lo,
      hi: last.sign === "same" ? last.mid : hi,
      looked: looks.slice(0, n).map((l) => l.mid),
      sign: last.sign,
      answer: over ? (at ?? -1) : null,
      lost: real >= 0 && (real < lo || real > hi) && last.sign !== "same" ? real : null,
    };
  };
  const at = (state: HalvingState, caption: string): Frame<HalvingState> => ({ state, caption });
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
            : "The middle of the seven left is number 11. 58 is less as well, so four cells on the left go.",
        ),
        at(
          after(SORTED, 62, 3),
          ko
            ? "남은 셋의 가운데는 13번이고 70 입니다. 이번에는 커서 오른쪽 두 칸을 버립니다."
            : "The middle of the three left is number 13. 70 is greater, so this time two on the right go.",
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
