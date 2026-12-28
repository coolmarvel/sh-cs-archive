// 메모리보다 큰 줄 정렬하기 (DSA-005). 메모리에 들어가는 만큼씩 정렬해 적어 두고, 조각마다 맨 앞 한 장씩만 읽어 합친다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";
import { cardsOf, insertionSort, nameOf, type Card } from "../insertion-sort/cards";

export const DISK = [7, 2, 11, 5, 9, 1, 12, 4, 10, 3, 8, 6] as const;
/** 메모리에 들어가는 장수 */
export const ROOM = 4;

/** 메모리에 들어가는 만큼씩 정렬한 조각들 */
export function piecesOf(cards: readonly Card[], room = ROOM): Card[][] {
  const pieces: Card[][] = [];
  for (let i = 0; i < cards.length; i += room)
    pieces.push(insertionSort(cards.slice(i, i + room)).line);
  return pieces;
}

/** 조각마다 한 장씩만 메모리에 두고 합친다. steps[k] 는 k + 1 장을 고른 뒤, 그 조각에서 다음 장을 읽은 모습이다 */
export function mergePieces(pieces: readonly (readonly Card[])[]) {
  const read = pieces.map((p) => (p.length ? 1 : 0));
  const front: (Card | null)[] = pieces.map((p) => p[0] ?? null);
  const out: Card[] = [];
  const steps: { front: (Card | null)[]; read: number[]; out: Card[]; from: number }[] = [];
  while (front.some(Boolean)) {
    const from = front.reduce(
      (best, c, i) => (c && (best < 0 || c.key < front[best]!.key) ? i : best),
      -1,
    );
    out.push(front[from]!);
    front[from] = pieces[from][read[from]] ?? null;
    if (front[from]) read[from]++;
    steps.push({ front: [...front], read: [...read], out: [...out], from });
  }
  return { out, steps };
}

/** 한 번에 k 줄씩 합칠 때 합칠 때마다 남는 조각의 수 */
export function roundsOf(pieces: number, ways: number): number[] {
  const left: number[] = [];
  let n = pieces;
  while (n > 1) {
    n = Math.ceil(n / ways);
    left.push(n);
  }
  return left;
}
export const PIECES = 100;
export const WAYS = [2, 10, 100] as const;

export type ExternalState =
  | {
      view: "disk";
      /** 위의 디스크: 읽을 줄. 읽은 자리는 비어 있다 */
      source: readonly (Card | null)[];
      /** 메모리 네 칸 */
      memory: readonly (Card | null)[];
      /** 아래의 디스크: 적은 줄 */
      target: readonly (Card | null)[];
      /** 조각으로 띄워 그릴 줄 */
      split: "source" | "target";
      sorted: boolean;
    }
  | { view: "rounds"; rows: number; stress: boolean };

export function scenarios(locale: Locale): Scenario<ExternalState>[] {
  const ko = locale === "ko";
  const cards = cardsOf(DISK);
  const pieces = piecesOf(cards);
  const none = (n: number): null[] => Array<null>(n).fill(null);
  const f = (
    source: readonly (Card | null)[],
    memory: readonly (Card | null)[],
    target: readonly (Card | null)[],
    caption: string,
    s: { split?: "source" | "target"; sorted?: boolean } = {},
  ): Frame<ExternalState> => ({
    state: {
      view: "disk",
      source,
      memory: [...memory, ...none(ROOM - memory.length)],
      target: [...target, ...none(cards.length - target.length)],
      split: s.split ?? "target",
      sorted: s.sorted ?? false,
    },
    caption,
  });
  const rest = [...none(ROOM), ...cards.slice(ROOM)];

  const merged = mergePieces(pieces);
  /** k 장을 고른 모습. 마지막에 고른 것은 메모리의 넷째 칸에 있고 그 앞의 것들은 적혔다 */
  const picked = (k: number, caption: string) => {
    const step = merged.steps[k - 1];
    const source = pieces.flatMap((p, i) => p.map((c, j) => (j < step.read[i] ? null : c)));
    return f(source, [...step.front, step.out[k - 1]], step.out.slice(0, k - 1), caption, {
      split: "source",
    });
  };
  const rounds = (rows: number, caption: string, stress = false): Frame<ExternalState> => ({
    state: { view: "rounds", rows, stress },
    caption,
  });
  return [
    {
      label: ko ? "조각내어 정렬" : "Sorting in pieces",
      frames: [
        f(
          cards,
          [],
          [],
          ko
            ? "디스크에 열두 장이 있는데 메모리에는 네 장만 들어갑니다. 한꺼번에 정렬할 수 없습니다."
            : "There are twelve cards on disk, but only four fit in memory. We cannot sort them all at once.",
        ),
        f(
          rest,
          cards.slice(0, ROOM),
          [],
          ko ? "들어가는 만큼, 네 장을 읽어 옵니다." : "We read as many as fit: four cards.",
        ),
        f(
          rest,
          pieces[0],
          [],
          ko
            ? "메모리 안에서 정렬합니다. 2, 5, 7, 11 이 되었습니다."
            : "We sort them in memory. They are now 2, 5, 7, 11.",
          { sorted: true },
        ),
        f(
          rest,
          [],
          pieces[0],
          ko
            ? "정렬된 조각을 디스크에 적습니다. 메모리가 비어 다음 네 장을 읽을 수 있습니다."
            : "We write the sorted piece to disk. Memory is free again for the next four.",
        ),
        f(
          none(cards.length),
          [],
          pieces.flat(),
          ko
            ? "남은 여덟 장도 네 장씩 똑같이 합니다. 정렬된 조각이 셋 생겼습니다."
            : "The other eight go the same way, four at a time. We now have three sorted pieces.",
        ),
      ],
    },
    {
      label: ko ? "앞끼리 합치기" : "Merging the fronts",
      frames: [
        f(
          pieces.flatMap((p) => p.map((c, j) => (j === 0 ? null : c))),
          pieces.map((p) => p[0]),
          [],
          ko
            ? "조각마다 맨 앞 한 장만 읽어 옵니다. 넷째 칸은 내보낼 카드의 자리입니다."
            : "From each piece we read only the front card. The fourth cell is for the card going out.",
          { split: "source" },
        ),
        picked(
          1,
          ko
            ? "셋 가운데 가장 작은 1 을 고르고, 1 이 있던 조각에서 다음 장인 4 를 읽습니다."
            : "The smallest of the three is 1. We pick it and read the next card of its piece, the 4.",
        ),
        picked(
          2,
          ko
            ? "1 을 적었습니다. 다음은 2 를 고르고 그 조각에서 5 를 읽습니다."
            : "The 1 is written. Next we pick the 2 and read the 5 from its piece.",
        ),
        picked(
          8,
          ko
            ? "여덟 번째로 8 을 골랐습니다. 메모리에는 여전히 네 장뿐입니다."
            : "The eighth pick is the 8. Memory still holds only four cards.",
        ),
        f(
          none(cards.length),
          [],
          merged.out,
          ko
            ? "열두 장이 한 줄이 되었습니다. 메모리 네 칸으로 끝냈습니다."
            : "All twelve cards are in one line, and four cells of memory were enough.",
          { split: "source", sorted: true },
        ),
      ],
    },
    {
      label: ko ? "몇 번 합치나" : "How many rounds",
      frames: [
        rounds(
          1,
          ko
            ? "조각이 백 개라고 합시다. 둘씩 합치면 50, 25, ... 로 줄어 일곱 번 합쳐야 합니다."
            : "Say there are 100 pieces. Two at a time, they shrink to 50, 25 and so on: seven rounds.",
        ),
        rounds(
          2,
          ko
            ? "열 줄씩 한꺼번에 합치면 열 개, 한 개로 줄어 두 번이면 됩니다."
            : "Ten at a time, they shrink to 10 and then to 1. Two rounds are enough.",
        ),
        rounds(
          3,
          ko
            ? "백 줄을 한꺼번에 합치면 한 번에 끝납니다."
            : "All 100 at a time, and one round does it.",
        ),
        rounds(
          3,
          ko
            ? "한 번 합칠 때마다 전부 읽고 전부 적습니다. 그래서 여러 줄을 한꺼번에 합칩니다."
            : "Every round reads and writes everything. That is why many pieces are merged at once.",
          true,
        ),
      ],
    },
  ];
}

export function describe(s: ExternalState): string {
  if (s.view === "rounds")
    return `${WAYS.slice(0, s.rows)
      .map(
        (w) =>
          `${w} at a time: ${roundsOf(PIECES, w).join(", ")} left, ${roundsOf(PIECES, w).length} rounds`,
      )
      .join("; ")}${s.stress ? "; each round reads and writes everything" : ""}`;
  const row = (cards: readonly (Card | null)[]) =>
    cards.map((c) => (c ? nameOf(c) : "-")).join(" ");
  return `disk ${row(s.source)}; memory ${row(s.memory)}${s.sorted ? " (sorted)" : ""}; disk ${row(s.target)}`;
}
