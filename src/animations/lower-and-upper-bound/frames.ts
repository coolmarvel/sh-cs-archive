// 경계 찾기 (DSA-007). 배열을 왼쪽 편(물음에 "아니오")과 오른쪽 편("예")으로 나누는 자리를 이진 탐색으로 찾는다.
// 물음은 둘이다: "20 이상인가"(첫 자리)와 "20 보다 큰가"(끝난 다음 자리). 모르는 칸은 lo 부터 hi 앞까지다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";

export const VALUES = [10, 20, 20, 20, 30, 40, 40, 50] as const;
export type Ask = "atLeast" | "above";

export const yes = (ask: Ask, value: number, key: number) =>
  ask === "atLeast" ? value >= key : value > key;

export interface Cut {
  /** 0번부터 lo 앞까지는 "아니오", hi 부터 끝까지는 "예" */
  lo: number;
  hi: number;
  /** 이 단계에 본 칸 */
  mid: number | null;
}

/** 물음의 답이 "예" 로 바뀌는 첫 번호. 끝까지 "아니오" 면 배열의 길이다 */
export function cuts(a: readonly number[], ask: Ask, key: number): Cut[] {
  let lo = 0;
  let hi = a.length;
  const steps: Cut[] = [{ lo, hi, mid: null }];
  while (lo < hi) {
    const mid = lo + Math.floor((hi - lo) / 2);
    if (yes(ask, a[mid], key)) hi = mid;
    else lo = mid + 1;
    steps.push({ lo, hi, mid });
  }
  return steps;
}

export const boundary = (a: readonly number[], ask: Ask, key: number) =>
  cuts(a, ask, key).at(-1)!.lo;

export interface BoundState extends Cut {
  ask: Ask;
  key: number;
}

export function scenarios(locale: Locale): Scenario<BoundState>[] {
  const ko = locale === "ko";
  const frames = (ask: Ask, key: number, captions: readonly string[]): Frame<BoundState>[] => {
    const steps = cuts(VALUES, ask, key);
    if (steps.length !== captions.length)
      throw new Error(`${ask} ${key}: ${steps.length} steps, ${captions.length} captions`);
    return steps.map((s, i) => ({ state: { ...s, ask, key }, caption: captions[i] }));
  };
  return [
    {
      label: ko ? "20 의 첫 자리" : "First 20",
      frames: frames(
        "atLeast",
        20,
        ko
          ? [
              "20 이 셋입니다. 첫 20 을 찾으려고 칸마다 이렇게 묻습니다. 20 이상인가?",
              "4번은 30 이라 예입니다. 정렬되어 있으니 4번부터 끝까지 모두 예입니다.",
              "2번은 20 이라 예입니다. 찾았다고 멈추지 않습니다. 앞에 20 이 더 있을 수 있습니다.",
              "1번도 20 이라 예입니다. 아직 0번을 모릅니다.",
              "0번은 10 이라 아니오입니다. 모르는 칸이 없습니다. 예가 시작하는 1번이 첫 20 입니다.",
            ]
          : [
              "There are three 20s. To find the first one, we ask every cell: is it 20 or more?",
              "Number 4 is 30, so yes. The array is sorted, so it is yes from there to the end.",
              "Number 2 is 20, so yes. We do not stop here. There may be another 20 before it.",
              "Number 1 is 20 as well, so yes. We still do not know about number 0.",
              "Number 0 is 10, so no. No cell is unknown. Yes begins at number 1, and that is the first 20.",
            ],
      ),
    },
    {
      label: ko ? "20 의 다음 자리" : "Past the last 20",
      frames: frames(
        "above",
        20,
        ko
          ? [
              "이번에는 물음만 바꿉니다. 20 보다 큰가? 이제 20 은 아니오입니다.",
              "4번은 30 이라 예입니다.",
              "2번은 20 이라 아니오입니다. 그 왼쪽도 모두 아니오입니다.",
              "3번도 아니오입니다. 예는 4번에서 시작합니다. 첫 자리 1 을 빼면 20 은 셋입니다.",
            ]
          : [
              "Now only the question changes: is it more than 20? A 20 is now a no.",
              "Number 4 is 30, so yes.",
              "Number 2 is 20, so no. Everything to the left of it is a no as well.",
              "Number 3 is a no too. Yes begins at number 4. Take away the first place, 1: there are three 20s.",
            ],
      ),
    },
    {
      label: ko ? "없는 값 25" : "25 is missing",
      frames: frames(
        "atLeast",
        25,
        ko
          ? [
              "배열에 없는 25 로 물어봅니다. 25 이상인가?",
              "4번은 30 이라 예입니다.",
              "2번은 20 이라 아니오입니다.",
              "3번도 아니오라 답은 4번입니다. 25 는 없지만, 넣는다면 들어갈 자리가 바로 여기입니다.",
            ]
          : [
              "We ask about 25, which is not in the array: is it 25 or more?",
              "Number 4 is 30, so yes.",
              "Number 2 is 20, so no.",
              "Number 3 is a no too, so the answer is 4. There is no 25, but this is where it would go.",
            ],
      ),
    },
  ];
}

export function describe(s: BoundState): string {
  const ask = s.ask === "atLeast" ? `${s.key} or more` : `more than ${s.key}`;
  const now = s.mid === null ? "nothing looked at" : `looked at ${s.mid} (${VALUES[s.mid]})`;
  return `${ask}: ${now}, no before ${s.lo}, yes from ${s.hi}${s.lo === s.hi ? `, boundary ${s.lo}` : ""}`;
}
