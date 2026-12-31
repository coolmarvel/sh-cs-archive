// 빅오: 끝에 남는 것만 적는다 (DSA-011). 걸음의 수 3n² + 20n + 100 에서 항마다의 몫, 4n² 이라는 선, 상수가 큰 방법과의 견줌.
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import { number, sceneInput } from "@/lib/player/input";
import type { Frame } from "@/lib/player/player";

/** a n² + b n + c */
export type Terms = readonly [a: number, b: number, c: number];
export const OURS: Terms = [3, 20, 100];

export const parts = ([a, b, c]: Terms, n: number) => [a * n * n, b * n, c] as const;
export const steps = (terms: Terms, n: number) => parts(terms, n).reduce((x, y) => x + y, 0);
/** n² 항의 몫(%) */
export const share = (terms: Terms, n: number) => (parts(terms, n)[0] / steps(terms, n)) * 100;

export interface ShareState {
  kind: "share";
  terms: Terms;
  /** 지금까지 보인 n */
  ns: readonly number[];
  done: boolean;
}
export interface CeilingState {
  kind: "ceiling";
  ns: readonly number[];
  done: boolean;
}
export interface RaceState {
  kind: "race";
  ns: readonly number[];
  done: boolean;
}
export type BigOState = ShareState | CeilingState | RaceState;

/** 선으로 삼은 4n² 의 계수와, 그 선을 다시 넘지 않는 첫 n */
export const CEILING = 4;
export const FROM = 25;
/** 상수가 큰 방법: n 마다 100 걸음 */
export const HEAVY = 100;

/** 몫을 보이는 n */
export const NS: readonly number[] = [1, 10, 100, 1_000, 10_000];
/** 선과 견주는 n */
export const LINE_NS: readonly number[] = [5, 10, 20, 25, 50, 100];
export const RACE_NS: readonly number[] = [10, 100, 1_000, 10_000];

const num = (n: number) => n.toLocaleString("en-US");
/** 몫의 글: 반올림해 100 이 되지 않게 소수점 아래를 필요한 만큼 적는다 */
export function shareText(percent: number): string {
  if (percent === 100) return "100%";
  const places = percent > 99.9 ? 2 : percent > 99 || percent < 1 ? 1 : 0;
  return `${Math.floor(percent * 10 ** places) / 10 ** places}%`;
}

/** n 을 열 배씩 늘리며 항마다의 몫을 본다. captions 가 없으면 값으로 설명을 만든다 */
export function shareFrames(terms: Terms, locale: Locale, captions: readonly string[] = []) {
  const ko = locale === "ko";
  const of = (count: number, done = false): ShareState => ({
    kind: "share",
    terms,
    ns: NS.slice(0, count),
    done,
  });
  const told = (n: number) => {
    const square = num(parts(terms, n)[0]);
    const word = square === "1" ? "step" : "steps";
    const percent = share(terms, n);
    if (percent < 0.1)
      return ko
        ? `n 이 ${num(n)} 이면 n² 항은 ${square} 걸음입니다. 전체의 0.1% 도 되지 않습니다.`
        : `With n at ${num(n)}, the n² term takes ${square} ${word}, less than 0.1% of the whole.`;
    return ko
      ? `n 이 ${num(n)} 이면 n² 항은 ${square} 걸음으로 전체의 ${shareText(percent)} 입니다.`
      : `With n at ${num(n)}, the n² term takes ${square} ${word}, ${shareText(percent)} of the whole.`;
  };
  return [
    ...NS.map((n, i): Frame<BigOState> => ({ state: of(i + 1), caption: captions[i] ?? told(n) })),
    {
      state: of(NS.length, true),
      caption:
        captions[NS.length] ??
        (ko
          ? terms[1] + terms[2] === 0
            ? "n 이 얼마든 모두 n² 항입니다. 뗄 것이 없으니 그대로 O(n²) 입니다."
            : "n 이 충분히 커지면 거의 모두 n² 항입니다. 나머지를 떼고 O(n²) 이라고 적습니다."
          : terms[1] + terms[2] === 0
            ? "Whatever n is, all of it is the n² term. With nothing to drop, it is O(n²) as it stands."
            : "Once n is large enough, nearly all of it is the n² term. Drop the rest and we write O(n²)."),
    },
  ];
}

export function scenarios(locale: Locale): Scenario<BigOState>[] {
  const ko = locale === "ko";
  const line = (count: number, caption: string, done = false): Frame<BigOState> => ({
    state: { kind: "ceiling", ns: LINE_NS.slice(0, count), done },
    caption,
  });
  const race = (count: number, caption: string, done = false): Frame<BigOState> => ({
    state: { kind: "race", ns: RACE_NS.slice(0, count), done },
    caption,
  });
  const told = ko
    ? [
        "n 이 1 이면 3 + 20 + 100 걸음입니다. 상수 100 이 대부분입니다.",
        "n 이 10 이면 300 + 200 + 100 걸음입니다. 보라인 n² 항이 벌써 절반입니다.",
        "n 이 100 이면 30,000 + 2,000 + 100 걸음입니다. n² 항이 93% 입니다.",
        "n 이 1,000 이면 n² 항이 99.3% 입니다. 나머지 둘은 겨우 보입니다.",
        "n 이 10,000 이면 3억 걸음이 넘는데 상수는 여전히 100 입니다.",
        "n 이 커질수록 n² 항만 남습니다. 앞에 곱한 수까지 떼고 O(n²) 이라고 적습니다.",
      ]
    : [
        "With n at 1, it takes 3 + 20 + 100 steps. The constant 100 is most of it.",
        "With n at 10, it takes 300 + 200 + 100 steps. The n² term, in violet, is already half.",
        "With n at 100, it takes 30,000 + 2,000 + 100 steps. The n² term makes up 93%.",
        "With n at 1,000, the n² term makes up 99.3%. The other two can hardly be seen.",
        "With n at 10,000, there are over 300 million steps, and the constant is still 100.",
        "As n grows, only the n² term is left. Drop the number in front of it as well, and we write O(n²).",
      ];
  return [
    { label: ko ? "n 이 커지면" : "As n grows", frames: shareFrames(OURS, locale, told) },
    {
      label: ko ? "넘지 않는 선" : "A line above it",
      frames: [
        line(
          1,
          ko
            ? "이번에는 4n² 을 선으로 긋습니다. n 이 5 면 275 걸음이라 선이 가리키는 100 을 훌쩍 넘습니다."
            : "Now we draw a line at 4n². With n at 5 it takes 275 steps, far past the 100 of the line.",
        ),
        line(
          3,
          ko
            ? "10 과 20 에서도 선을 넘지만 넘는 몫이 줄어듭니다."
            : "At 10 and at 20 it is still past the line, but the share beyond it is shrinking.",
        ),
        line(
          4,
          ko
            ? "25 에서는 2,475 걸음입니다. 선이 가리키는 2,500 안으로 들어왔습니다."
            : "At 25 it takes 2,475 steps, which is inside the 2,500 of the line.",
        ),
        line(
          6,
          ko
            ? "50 과 100 에서는 더 안쪽입니다. 25 부터는 n 이 아무리 커져도 선을 넘지 않습니다."
            : "At 50 and at 100 it is further inside. From 25 on, it never crosses the line again.",
        ),
        line(
          6,
          ko
            ? "어디부터는 n² 의 몇 배를 넘지 않는다. O(n²) 의 뜻이 이것입니다. 여기서는 25 부터 4배입니다."
            : "From some n on, never more than some multiple of n². That is what O(n²) means: here, 4 times, from 25 on.",
          true,
        ),
      ],
    },
    {
      label: ko ? "상수가 크면" : "A big constant",
      frames: [
        race(
          1,
          ko
            ? "A 는 100n 걸음, B 는 n² 걸음입니다. n 이 10 이면 B 가 A 의 10분의 1 입니다."
            : "A takes 100n steps and B takes n². With n at 10, B needs only a tenth as many.",
        ),
        race(
          2,
          ko
            ? "n 이 100 이면 둘 다 10,000 걸음으로 같습니다."
            : "With n at 100, both take 10,000 steps.",
        ),
        race(
          3,
          ko
            ? "n 이 1,000 이면 뒤집힙니다. 이제 A 가 B 의 10분의 1 입니다."
            : "With n at 1,000 it is the other way around: now A needs only a tenth as many.",
        ),
        race(
          4,
          ko
            ? "n 이 10,000 이면 A 가 B 의 100분의 1 입니다. 차이는 n 과 함께 계속 벌어집니다."
            : "With n at 10,000, A needs a hundredth as many. The gap keeps widening as n grows.",
        ),
        race(
          4,
          ko
            ? "상수가 아무리 커도 n 이 충분히 크면 O(n) 이 이깁니다. n 이 작을 때는 질 수도 있습니다."
            : "However big its constant, O(n) wins once n is large enough. For a small n it may lose.",
          true,
        ),
      ],
    },
  ];
}

/** 직접 입력 (ADR-0024): n² 은 하나뿐이고 나머지 둘을 마음껏 키운다 */
export const input = sceneInput({
  fields: [
    number({ label: { ko: "n 앞의 수", en: "Times n" }, start: "50", range: [0, 999] }),
    number({ label: { ko: "상수", en: "Constant" }, start: "800", range: [0, 99_999] }),
  ],
  samples: [
    ["0", "0"],
    ["999", "99999"],
    ["0", "99999"],
  ],
  frames: (locale, b, c) => shareFrames([1, b, c], locale),
});

export function describe(s: BigOState): string {
  const end = s.done ? ", 끝" : "";
  if (s.kind === "share")
    return s.ns.map((n) => `n ${n}: ${shareText(share(s.terms, n))}`).join(", ") + end;
  if (s.kind === "ceiling")
    return s.ns.map((n) => `n ${n}: ${steps(OURS, n)} / ${CEILING * n * n}`).join(", ") + end;
  return s.ns.map((n) => `n ${n}: ${HEAVY * n} / ${n * n}`).join(", ") + end;
}
