import { describe as suite, expect, it } from "vitest";
import { typed } from "@/lib/player/typed";
import {
  CARDS,
  SLOTS,
  input,
  marked,
  pairs,
  scenarios,
  sortedOrder,
  type NoteState,
  type PairState,
  type SortState,
} from "./frames";

suite("공간을 써서 시간을 줄이기 (CASE-856)", () => {
  it("모든 짝은 28번째에, 표시는 여덟 장째에, 정렬한 뒤 이웃은 네 번째에 찾는다", () => {
    const n = CARDS.length;
    let count = 0;
    let at = 0;
    for (let i = 0; i < n; i++)
      for (let j = i + 1; j < n; j++) {
        count++;
        if (CARDS[i] === CARDS[j]) at = count;
      }
    expect([count, at, pairs(n)]).toEqual([28, 28, 28]);
    const ends = scenarios("ko").map((s) => s.frames.at(-1)!.state);
    expect((ends[0] as PairState).count).toBe(28);
    expect(ends[1] as NoteState).toMatchObject({ seen: 8, same: 5 });
    expect(marked(CARDS, 7).size).toBe(7);
    expect((ends[2] as SortState).count).toBe(4);
  });

  it("견줌의 설명에 적은 수가 맞다: 7, 13, 27, 28", () => {
    expect(scenarios("ko")[0].frames.map((f) => (f.state as PairState).count)).toEqual([
      7, 13, 27, 28, 28,
    ]);
  });

  it("작은 것부터 놓으면 5 둘이 나란하고, 같은 둘은 앞의 것이 앞에 남는다", () => {
    const order = sortedOrder(CARDS);
    expect(order.map((i) => CARDS[i])).toEqual([1, 2, 3, 5, 5, 7, 8, 9]);
    expect(order.slice(3, 5)).toEqual([6, 7]);
  });
});

suite("직접 입력 (CASE-856)", () => {
  it("같은 숫자가 있으면 처음 되풀이된 곳에서 멈추고, 없으면 모두 본다", () => {
    for (const { label, values, frames } of typed(input, "ko", 100)) {
      const [cards] = values as [number[]];
      const seen = new Set<number>();
      let looks = 0;
      let same: number | null = null;
      for (const card of cards) {
        looks++;
        if (seen.has(card)) {
          same = card;
          break;
        }
        seen.add(card);
      }
      expect(frames.at(-1)!.state, label).toMatchObject({ seen: looks, same });
      expect(
        cards.every((card) => card < SLOTS),
        label,
      ).toBe(true);
    }
  });
});
