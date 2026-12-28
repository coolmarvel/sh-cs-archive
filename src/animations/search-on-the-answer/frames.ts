// 답으로 이진 탐색 (DSA-007). 배열이 없어도 "안 됨, 안 됨, 됨, 됨" 처럼 한 번만 바뀌는 줄이면 바뀌는 자리를 찾는다.
// 첫 시나리오는 처음 고장 난 판, 둘째는 사흘 안에 짐을 나를 수 있는 가장 작은 트럭이다. 둘 다 실제로 돌린다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";

/** 1번 판부터 16번 판까지. 이 번호부터 고장이다 */
export const VERSIONS = 16;
export const BROKEN_FROM = 11;
/** 짐의 무게. 이 차례대로 싣는다 */
export const LOADS = [3, 2, 2, 4, 1, 4] as const;
export const DAYS = 3;
export const SMALLEST = Math.max(...LOADS);
export const LARGEST = LOADS.reduce((a, b) => a + b, 0);

export interface Try {
  /** 아직 답일 수 있는 구간(양 끝 포함) */
  lo: number;
  hi: number;
  /** 이번에 시험한 값과 결과 */
  mid: number | null;
  ok: boolean | null;
}

/** ok 가 처음으로 참이 되는 값. hi 에서는 참이라고 안다 */
export function firstTrue(lo: number, hi: number, ok: (x: number) => boolean): Try[] {
  const steps: Try[] = [{ lo, hi, mid: null, ok: null }];
  while (lo < hi) {
    const mid = lo + Math.floor((hi - lo) / 2);
    const yes = ok(mid);
    if (yes) hi = mid;
    else lo = mid + 1;
    steps.push({ lo, hi, mid, ok: yes });
  }
  return steps;
}

/** 트럭에 담을 수 있는 무게가 room 일 때 날마다 싣는 짐 */
export function pack(room: number, loads: readonly number[] = LOADS): number[][] {
  const days: number[][] = [[]];
  let left = room;
  for (const x of loads) {
    if (x > left) {
      days.push([]);
      left = room;
    }
    days.at(-1)!.push(x);
    left -= x;
  }
  return days;
}

export interface AnswerState extends Try {
  kind: "versions" | "truck";
  from: number;
  to: number;
  /** 트럭을 시험할 때 날마다 실은 짐 */
  days: readonly (readonly number[])[];
}

export function scenarios(locale: Locale): Scenario<AnswerState>[] {
  const ko = locale === "ko";
  const frames = (
    kind: AnswerState["kind"],
    steps: readonly Try[],
    captions: readonly string[],
  ): Frame<AnswerState>[] => {
    if (steps.length !== captions.length)
      throw new Error(`${kind}: ${steps.length} steps, ${captions.length} captions`);
    return steps.map((s, i) => ({
      state: {
        ...s,
        kind,
        from: steps[0].lo,
        to: steps[0].hi,
        days: kind === "truck" && s.mid !== null ? pack(s.mid) : [],
      },
      caption: captions[i],
    }));
  };
  return [
    {
      label: ko ? "처음 고장 난 판" : "First broken version",
      frames: frames(
        "versions",
        firstTrue(1, VERSIONS, (n) => n >= BROKEN_FROM),
        ko
          ? [
              "프로그램의 판이 열여섯입니다. 16번이 고장입니다. 어느 판부터 고장일까요?",
              "8번을 돌려 보니 멀쩡합니다. 그 앞은 볼 것도 없이 멀쩡합니다. 9번부터 남았습니다.",
              "12번은 고장입니다. 뒤는 모두 고장이니, 답은 12번이거나 그 앞입니다.",
              "10번은 멀쩡합니다. 11번과 12번이 남았습니다.",
              "11번이 고장입니다. 10번은 멀쩡했으니 11번에서 처음 고장 났습니다. 네 판만 돌려 봤습니다.",
            ]
          : [
              "There are sixteen versions of a program. Number 16 is broken. Since which version?",
              "Number 8 runs fine, and so must everything before it. Numbers 9 and up are left.",
              "Number 12 is broken. All after it are broken too, so the answer is 12 or before it.",
              "Number 10 is fine. Numbers 11 and 12 are left.",
              "Number 11 is broken, and 10 was fine. So it broke at 11, found with only four test runs.",
            ],
      ),
    },
    {
      label: ko ? "가장 작은 트럭" : "Smallest truck",
      frames: frames(
        "truck",
        firstTrue(SMALLEST, LARGEST, (room) => pack(room).length <= DAYS),
        ko
          ? [
              "짐 3, 2, 2, 4, 1, 4 를 차례대로 사흘 안에 나릅니다. 얼마를 싣는 트럭이면 될까요?",
              "10 을 싣는 트럭이면 이틀에 끝납니다. 됩니다. 더 작은 것을 찾아봅니다.",
              "7 이면 사흘에 끝납니다. 이것도 됩니다.",
              "5 면 나흘이 걸려 안 됩니다. 5 보다 작은 것은 해 볼 것도 없습니다.",
              "6 이면 사흘에 됩니다. 5 는 안 됐으니 답은 6 입니다. 열세 가지 가운데 넷만 해 봤습니다.",
            ]
          : [
              "Loads 3, 2, 2, 4, 1, 4 have to go in this order within three days. How large a truck does it take?",
              "With room for 10 it takes two days. That works. We look for something smaller.",
              "With 7 it takes three days. That works too.",
              "With 5 it takes four days, which is too long. Nothing smaller needs a try.",
              "With 6 it takes three days. 5 was too small, so the answer is 6, after trying four sizes of thirteen.",
            ],
      ),
    },
  ];
}

export function describe(s: AnswerState): string {
  const tried = s.mid === null ? "nothing tried" : `tried ${s.mid}: ${s.ok ? "yes" : "no"}`;
  const days = s.days.length ? `, days ${s.days.map((d) => d.join("+")).join(" | ")}` : "";
  return `${s.kind}: ${tried}${days}, answer in ${s.lo} to ${s.hi}`;
}
