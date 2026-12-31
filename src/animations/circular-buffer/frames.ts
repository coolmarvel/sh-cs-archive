// 원형 버퍼: 앞에서 빼도 밀지 않는 큐 (DSA-010). 여섯 칸짜리 배열을 돌려 쓰는 큐를 실제로 돌려 단계를 만든다.
// 앞(다음에 꺼낼 칸)과 뒤(다음에 넣을 칸) 두 번호만 움직인다. 둘째 시나리오는 빈 것과 가득 찬 것을 가르는 법이다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";

export const SLOTS = 6;
/** 마지막 칸 다음은 0번이다 */
export const nextOf = (i: number, slots = SLOTS) => (i + 1) % slots;

export interface Ring {
  cells: readonly (string | null)[];
  /** 다음에 꺼낼 칸 */
  front: number;
  /** 다음에 넣을 칸 */
  back: number;
  count: number;
}

export const emptyRing = (at = 0, slots = SLOTS): Ring => ({
  cells: Array.from({ length: slots }, () => null),
  front: at,
  back: at,
  count: 0,
});

/** 뒤에 넣기. 가득 찼으면 null */
export function put(r: Ring, item: string): Ring | null {
  if (r.count === r.cells.length) return null;
  const cells = [...r.cells];
  cells[r.back] = item;
  return { ...r, cells, back: nextOf(r.back, cells.length), count: r.count + 1 };
}

/** 앞에서 꺼내기. 비었으면 null */
export function take(r: Ring): { ring: Ring; item: string } | null {
  if (r.count === 0) return null;
  const cells = [...r.cells];
  const item = cells[r.front]!;
  cells[r.front] = null;
  return {
    ring: { ...r, cells, front: nextOf(r.front, cells.length), count: r.count - 1 },
    item,
  };
}

/** 꺼낼 차례로 적은 값 */
export const inOrder = (r: Ring): string[] =>
  Array.from({ length: r.count }, (_, i) => r.cells[(r.front + i) % r.cells.length]!);

export interface RingState extends Ring {
  /** 이번에 넣거나 꺼낸 칸 */
  touched: readonly number[];
  /** 꺼낸 값 */
  out: string | null;
  /** 번호가 끝에서 0번으로 돌아왔나 */
  wrapped: boolean;
  /** 보여 줄 개수: 따로 세는 방법일 때만 */
  showCount: boolean;
  /** 늘 비워 두는 칸 */
  spare: number | null;
  /** 앞과 뒤가 같은 번호라 헷갈리는가 */
  puzzle: boolean;
}

export function scenarios(locale: Locale): Scenario<RingState>[] {
  const ko = locale === "ko";
  const plain = {
    touched: [],
    out: null,
    wrapped: false,
    showCount: false,
    spare: null,
    puzzle: false,
  };
  const frame = (r: Ring, caption: string, more: Partial<RingState> = {}): Frame<RingState> => ({
    state: { ...r, ...plain, ...more },
    caption,
  });
  const fill = (r: Ring, items: string) => [...items].reduce((a, c) => put(a, c)!, r);

  const r0 = fill(emptyRing(), "ABCD");
  const t1 = take(r0)!;
  const t2 = take(t1.ring)!;
  const r3 = fill(t2.ring, "EF");
  const r5 = put(r3, "G")!;
  const list = inOrder(r5).join(" ");

  const none = emptyRing(2);
  const all = fill(none, "CDEFGH");
  const five = fill(none, "CDEFG");
  return [
    {
      label: ko ? "돌려 쓰기" : "Going around",
      frames: [
        frame(
          r0,
          ko
            ? "여섯 칸에 네 개가 줄을 섰습니다. 앞은 다음에 꺼낼 칸, 뒤는 다음에 넣을 칸입니다."
            : "Four values wait in six cells. Front is the next cell to take from, back the next to fill.",
        ),
        frame(
          t1.ring,
          ko
            ? "A 를 꺼냈습니다. 남은 것은 당기지 않고, 앞 번호만 1 로 옮깁니다."
            : "A was taken out. The others do not move up. Only the front number goes to 1.",
          { touched: [0], out: t1.item },
        ),
        frame(
          t2.ring,
          ko
            ? "B 도 꺼냈습니다. 앞 번호는 2 이고, 0번과 1번은 빈 칸입니다."
            : "B is out as well. The front number is 2, and cells 0 and 1 are free.",
          { touched: [1], out: t2.item },
        ),
        frame(
          r3,
          ko
            ? "E 와 F 를 뒤에 넣었습니다. 5번 다음은 6번이 아니라 0번입니다. 뒤 번호가 돌아왔습니다."
            : "E and F went in at the back. After 5 comes 0, not 6: the back number has gone around.",
          { touched: [4, 5], wrapped: true },
        ),
        frame(
          r5,
          ko
            ? "G 는 아까 비운 0번에 들어갑니다. 그래도 앞 번호부터 돌면 차례는 C D E F G 입니다."
            : `G goes into cell 0, freed earlier. Going around from the front, the order is still ${list}.`,
          { touched: [0], wrapped: true },
        ),
      ],
    },
    {
      label: ko ? "비었나, 찼나" : "Empty or full",
      frames: [
        frame(
          none,
          ko
            ? "비어 있는 큐입니다. 앞 번호와 뒤 번호가 똑같이 2 입니다."
            : "This queue is empty. The front number and the back number are both 2.",
          { puzzle: true },
        ),
        frame(
          all,
          ko
            ? "여섯 개를 넣어 가득 찼습니다. 뒤 번호가 한 바퀴 돌아 또 똑같이 2 입니다."
            : "Six values went in, and it is full. The back number went all the way around to 2 again.",
          { puzzle: true, wrapped: true, touched: [2, 3, 4, 5, 0, 1] },
        ),
        frame(
          all,
          ko
            ? "두 번호만으로는 가를 수 없습니다. 첫째 방법은 든 개수를 따로 세는 것입니다."
            : "The two numbers alone cannot tell. The first way out is to keep a count as well.",
          { showCount: true, wrapped: true },
        ),
        frame(
          five,
          ko
            ? "둘째는 한 칸을 늘 비우는 것입니다. H 는 받지 않고, 뒤의 다음이 앞이면 가득 찬 것으로 봅니다."
            : "The second: always leave one cell free. H is not let in. If the one after back is front, it counts as full.",
          { spare: five.back, wrapped: true },
        ),
      ],
    },
  ];
}

export function describe(s: RingState): string {
  return `cells ${s.cells.map((c) => c ?? "-").join(" ")}, front ${s.front}, back ${s.back}, ${s.count} values${s.out ? `, took ${s.out}` : ""}`;
}
