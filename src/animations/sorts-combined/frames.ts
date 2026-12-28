// 섞어 쓰는 정렬 (DSA-005). 이미 이어진 줄을 찾아 합치기만 하는 법과, 무리의 크기와 깊이에 따라 정렬을 갈아타는 법.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";
import { cardsOf, nameOf, type Card } from "../insertion-sort/cards";
import { merge } from "../merge-two-runs/merge";

export const NINE = [3, 5, 8, 7, 4, 1, 2, 6, 9] as const;

export interface Run {
  from: number;
  to: number;
  /** 이 줄이 어디서 끝나는지 알기까지 견준 횟수 */
  compares: number;
  /** 큰 것부터 놓여 있어 뒤집어야 하는가 */
  falling: boolean;
}

/** 앞에서부터 이어진 줄을 찾는다. 내려가는 줄은 같은 값이 없을 때만 뒤집을 수 있다 */
export function findRuns(cards: readonly Card[]) {
  const runs: Run[] = [];
  let from = 0;
  while (from < cards.length) {
    let compares = 0;
    let to = from + 1;
    let falling = false;
    if (to < cards.length) {
      compares++;
      falling = cards[to].key < cards[from].key;
      to++;
      while (to < cards.length) {
        compares++;
        if (cards[to].key < cards[to - 1].key !== falling) break;
        to++;
      }
    }
    runs.push({ from, to, falling, compares });
    from = to;
  }
  return runs;
}

/** 찾은 줄을 바로 세우고 앞에서부터 둘씩 합친다 */
export function runSort(cards: readonly Card[]) {
  const runs = findRuns(cards);
  const finding = runs.reduce((sum, r) => sum + r.compares, 0);
  const lines = runs.map((r) => {
    const part = cards.slice(r.from, r.to);
    return r.falling ? part.reverse() : part;
  });
  const merges: { lines: Card[][]; compares: number }[] = [];
  let now = lines;
  while (now.length > 1) {
    const m = merge(now[0], now[1]);
    now = [m.out, ...now.slice(2)];
    merges.push({ lines: now, compares: m.compares });
  }
  return { runs, lines, finding, merges, line: now[0] ?? [] };
}

/** 무리를 어느 정렬이 맡는가 */
export type Sorter = "quick" | "insertion" | "heap";
export const SMALL = 16;
export const depthLimit = (n: number) => 2 * Math.floor(Math.log2(n));
export function sorterFor(size: number, depth: number, whole: number): Sorter {
  if (size < SMALL) return "insertion";
  return depth >= depthLimit(whole) ? "heap" : "quick";
}
export const WHOLE = 1000;

export type CombinedState =
  | {
      view: "runs";
      line: readonly Card[];
      /** 찾은 줄의 끝 칸들. 뒤의 것은 아직 훑지 않았다 */
      ends: readonly number[];
      /** 지금 말하는 줄 */
      now: number | null;
      /** 지금 줄이 거꾸로인가 */
      falling: boolean;
      count: number;
      done: boolean;
    }
  | {
      view: "choice";
      size: number;
      depth: number;
      /** 이미 본 정렬들 */
      met: readonly Sorter[];
      done: boolean;
    };

export function scenarios(locale: Locale): Scenario<CombinedState>[] {
  const ko = locale === "ko";
  const start = cardsOf(NINE);
  const sorted = runSort(start);
  const ends = sorted.runs.map((r) => r.to);
  const turned = sorted.lines.flat();
  /** 앞의 k 줄만 바로 세운 모습 */
  const upright = (k: number) => start.map((c, i) => (i < (ends[k - 1] ?? 0) ? turned[i] : c));
  /** 앞의 k 줄을 찾기까지 견준 횟수. 줄이 끝난 것을 알게 한 견줌까지 센다 */
  const found = (k: number) => sorted.runs.slice(0, k).reduce((sum, r) => sum + r.compares, 0);
  const f = (
    line: readonly Card[],
    shown: readonly number[],
    count: number,
    caption: string,
    s: { now?: number; falling?: boolean; done?: boolean } = {},
  ): Frame<CombinedState> => ({
    state: {
      view: "runs",
      line,
      ends: shown,
      now: s.now ?? null,
      falling: s.falling ?? false,
      count,
      done: s.done ?? false,
    },
    caption,
  });
  const [m1, m2] = sorted.merges;
  const total1 = sorted.finding + m1.compares;
  const choice = (
    size: number,
    depth: number,
    met: readonly Sorter[],
    caption: string,
    done = false,
  ): Frame<CombinedState> => ({ state: { view: "choice", size, depth, met, done }, caption });
  return [
    {
      label: ko ? "이미 있는 줄" : "Lines already there",
      frames: [
        f(
          start,
          [],
          0,
          ko
            ? "아홉 장입니다. 바로 정렬하지 않고, 이미 이어진 줄이 있는지 앞에서부터 훑습니다."
            : "Nine cards. Before sorting, we go through them to see which lines are already there.",
        ),
        f(
          start,
          ends.slice(0, 1),
          found(1),
          ko
            ? "3, 5, 8 은 이미 작은 것부터입니다. 7 이 8 보다 작아 여기서 줄이 끝납니다."
            : "3, 5, 8 already go up. The 7 is smaller than the 8, so this line ends here.",
          { now: 0 },
        ),
        f(
          start,
          ends.slice(0, 2),
          found(2),
          ko
            ? "7, 4, 1 은 거꾸로 내려갑니다. 내려가는 줄도 줄입니다."
            : "7, 4, 1 go down instead. A line that goes down is a line as well.",
          { now: 1, falling: true },
        ),
        f(
          upright(2),
          ends.slice(0, 2),
          found(2),
          ko
            ? "통째로 뒤집어 1, 4, 7 로 만듭니다. 뒤집는 데는 견줄 일이 없습니다."
            : "We turn it around as a whole: 1, 4, 7. That needs no comparisons.",
          { now: 1 },
        ),
        f(
          upright(3),
          ends,
          sorted.finding,
          ko
            ? "2, 6, 9 도 이미 줄입니다. 훑기만 했는데 정렬된 줄이 셋 생겼습니다."
            : "2, 6, 9 is a line too. One pass has given us three sorted lines.",
          { now: 2 },
        ),
        f(
          m1.lines.flat(),
          [ends[1], ends[2]],
          total1,
          ko
            ? "이제 합치기만 합니다. 앞의 두 줄을 한 줄로 합쳤습니다."
            : "All that is left is merging. The first two lines are now one.",
          { now: 0 },
        ),
        f(
          m2.lines.flat(),
          [ends[2]],
          total1 + m2.compares,
          ko
            ? "남은 줄까지 합치니 정렬이 끝났습니다."
            : "Merging the last line in as well finishes the sort.",
          { done: true },
        ),
      ],
    },
    {
      label: ko ? "갈아타기" : "Switching",
      frames: [
        choice(
          WHOLE,
          0,
          ["quick"],
          ko
            ? "천 장짜리 줄입니다. 큰 무리는 퀵 정렬로 가릅니다."
            : "A line of 1,000 cards. Large groups are split by quicksort.",
        ),
        choice(
          12,
          7,
          ["quick", "insertion"],
          ko
            ? "일곱 겹 가르고 나니 열두 장짜리 무리가 나왔습니다. 작으니 삽입 정렬로 끝냅니다."
            : "Seven splits deep, a group of 12 turns up. It is small, so insertion sort finishes it.",
        ),
        choice(
          700,
          18,
          ["quick", "insertion", "heap"],
          ko
            ? "열여덟 겹인데 아직 칠백 장입니다. 기준이 계속 나빴으니 힙 정렬로 바꿉니다."
            : "18 splits deep, and still 700 cards. The pivots have been bad, so heapsort takes over.",
        ),
        choice(
          700,
          18,
          ["quick", "insertion", "heap"],
          ko
            ? "보통은 퀵 정렬만큼 빠르고, 가장 나쁠 때도 하는 일이 n log n 으로 늡니다."
            : "Usually this is as fast as quicksort, and even the worst case grows like n log n.",
          true,
        ),
      ],
    },
  ];
}

export function describe(s: CombinedState): string {
  if (s.view === "choice")
    return `${s.size} cards at depth ${s.depth}: ${sorterFor(s.size, s.depth, WHOLE)}${s.done ? ", all three together" : ""}`;
  const row = s.line.map(nameOf).join(", ");
  return `${row}; lines end at ${s.ends.join(", ") || "none"}${s.falling ? ", this one goes down" : ""}; ${s.count} compared${s.done ? "; sorted" : ""}`;
}
