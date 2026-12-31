// 나누어 푸는 일의 걸음을 층마다 더하기 (DSA-011). 크기 n 을 split 조각으로 나누고 그 가운데 solve 개를 푼다.
// 나누고 합치는 데는 크기만큼의 걸음이 든다. 크기가 1 이 될 때까지 네 층이다.
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import { number, sceneInput } from "@/lib/player/input";
import type { Frame } from "@/lib/player/player";

export interface LayerState {
  /** 몇 조각으로 나누나 */
  split: number;
  /** 그만큼 작은 문제를 몇 개 푸나 */
  solve: number;
  /** 지금까지 보인 층과, 그 가운데 방금 보인 층의 수 */
  shown: number;
  fresh: number;
  done: boolean;
}

export const LAYERS = 4;

export interface Layer {
  /** 그 층의 문제 수와 하나의 크기 */
  count: number;
  size: number;
  work: number;
}
export const layersOf = (split: number, solve: number): Layer[] =>
  Array.from({ length: LAYERS }, (_, i) => {
    const count = solve ** i;
    const size = split ** (LAYERS - 1 - i);
    return { count, size, work: count * size };
  });
export const sumOf = (layers: readonly Layer[]) => layers.reduce((sum, l) => sum + l.work, 0);
/** 답을 정하는 층: 위에서 아래로 줄면 맨 위, 늘면 맨 아래, 같으면 모두 */
export const ruling = (split: number, solve: number) =>
  solve < split ? "top" : solve > split ? "bottom" : "all";

export function scenarios(locale: Locale): Scenario<LayerState>[] {
  const ko = locale === "ko";
  const at =
    (split: number, solve: number) =>
    (shown: number, caption: string, fresh = 1): Frame<LayerState> => ({
      state: { split, solve, shown, fresh, done: fresh === 0 },
      caption,
    });
  const [both, half, three] = [at(2, 2), at(2, 1), at(2, 3)];
  return [
    {
      label: ko ? "둘 다 풀면" : "Solving both halves",
      frames: [
        both(
          1,
          ko
            ? "크기 8 인 문제입니다. 반으로 나누고 두 답을 합치는 데 크기만큼 여덟 걸음이 듭니다."
            : "A problem of size 8. Splitting it in half and joining the two answers takes 8 steps, its size.",
        ),
        both(
          2,
          ko
            ? "절반짜리 둘도 저마다 크기만큼인 네 걸음입니다. 이 층도 더하면 여덟입니다."
            : "The two halves take 4 steps each, their own size. This layer adds up to 8 as well.",
        ),
        both(
          4,
          ko
            ? "크기 2 가 넷, 크기 1 이 여덟입니다. 조각은 작아져도 층의 합은 그대로 여덟입니다."
            : "Then four of size 2 and eight of size 1. The pieces shrink, but every layer still adds up to 8.",
          2,
        ),
        both(
          4,
          ko
            ? "층마다 n 걸음이고 층은 log n 보다 하나 많습니다. 그래서 O(n log n) 입니다."
            : "Every layer takes n steps, and there is one layer more than log n. That gives O(n log n).",
          0,
        ),
      ],
    },
    {
      label: ko ? "한쪽만 풀면" : "Solving only one",
      frames: [
        half(
          1,
          ko
            ? "이번에는 반으로 나눈 뒤 한쪽만 풉니다. 맨 위층은 똑같이 여덟 걸음입니다."
            : "This time we split in half but solve only one side. The top layer is the same, 8 steps.",
        ),
        half(
          2,
          ko
            ? "아래층에는 크기 4 하나뿐이라 네 걸음입니다."
            : "The next layer has a single piece of size 4, so it takes 4 steps.",
        ),
        half(
          4,
          ko
            ? "두 걸음, 한 걸음으로 층마다 절반이 됩니다. 모두 더해도 15 걸음입니다."
            : "Then 2 steps and 1 step, half as many each time. All of it adds up to only 15.",
          2,
        ),
        half(
          4,
          ko
            ? "층이 아무리 많아도 맨 위층의 두 배에 못 미칩니다. 맨 위가 정하니 O(n) 입니다."
            : "However many layers there are, the total stays under twice the top one. The top decides: O(n).",
          0,
        ),
      ],
    },
    {
      label: ko ? "셋을 풀면" : "Solving three",
      frames: [
        three(
          1,
          ko
            ? "절반 크기의 문제를 셋 풀어야 하는 방법도 있습니다. 맨 위층은 이번에도 여덟 걸음입니다."
            : "Some methods have to solve three problems of half the size. The top layer is 8 steps once more.",
        ),
        three(
          2,
          ko
            ? "크기 4 가 셋이라 12 걸음입니다. 위층보다 많아졌습니다."
            : "Three of size 4 take 12 steps. That is more than the layer above.",
        ),
        three(
          4,
          ko
            ? "18 걸음, 27 걸음으로 층마다 1.5배가 됩니다. 모두 65 걸음입니다."
            : "Then 18 and 27, one and a half times as many each time. In all, 65 steps.",
          2,
        ),
        three(
          4,
          ko
            ? "이번에는 맨 아래층이 정합니다. 문제의 수가 층마다 세 배라 n 의 1.585제곱쯤입니다."
            : "Now the bottom layer decides. The problems triple at every layer, which gives about n to the 1.585.",
          0,
        ),
      ],
    },
  ];
}

/** 직접 입력 (ADR-0024) */
export const input = sceneInput({
  fields: [
    number({ label: { ko: "나누는 조각", en: "Split into" }, start: "3", range: [2, 4] }),
    number({ label: { ko: "푸는 개수", en: "Solve" }, start: "2", range: [1, 4] }),
  ],
  samples: [
    ["2", "4"],
    ["4", "4"],
    ["4", "1"],
    ["3", "3"],
  ],
  frames: (locale, split, solve): Frame<LayerState>[] => {
    const ko = locale === "ko";
    const layers = layersOf(split, solve);
    const n = layers[0].size;
    const of = (shown: number, fresh = 1): LayerState => ({
      split,
      solve,
      shown,
      fresh,
      done: fresh === 0,
    });
    const end = {
      top: ko
        ? `모두 ${sumOf(layers)} 걸음입니다. 아래로 갈수록 줄어드니 맨 위층이 정합니다. O(n) 입니다.`
        : `${sumOf(layers)} steps in all. Each layer is smaller than the one above, so the top decides: O(n).`,
      all: ko
        ? `모두 ${sumOf(layers)} 걸음입니다. 층마다 ${n} 걸음으로 같으니 층의 수만큼 곱합니다. O(n log n) 입니다.`
        : `${sumOf(layers)} steps in all. Every layer takes ${n}, so we multiply by the number of layers: O(n log n).`,
      bottom: ko
        ? `모두 ${sumOf(layers)} 걸음입니다. 아래로 갈수록 늘어나니 맨 아래층이 정합니다.`
        : `${sumOf(layers)} steps in all. Each layer is larger than the one above, so the bottom decides.`,
    }[ruling(split, solve)];
    return [
      {
        state: of(1),
        caption: ko
          ? `크기 ${n} 인 문제입니다. 나누고 합치는 데 크기만큼 ${n} 걸음이 듭니다.`
          : `A problem of size ${n}. Splitting it and joining the answers takes ${n} steps, its size.`,
      },
      ...layers.slice(1).map(({ count, size, work }, i) => ({
        state: of(i + 2),
        caption: ko
          ? `${i + 2}층은 크기 ${size} 짜리가 ${count}개라 ${work} 걸음입니다.`
          : `Layer ${i + 2} has ${count} of size ${size}, which takes ${work} ${work === 1 ? "step" : "steps"}.`,
      })),
      { state: of(LAYERS, 0), caption: end },
    ];
  },
});

export function describe(s: LayerState): string {
  const layers = layersOf(s.split, s.solve).slice(0, s.shown);
  return `${s.split}조각 가운데 ${s.solve}개: ${layers.map((l) => l.work).join(" + ")} = ${sumOf(layers)}${s.done ? `, ${ruling(s.split, s.solve)} 이 정함` : ""}`;
}
