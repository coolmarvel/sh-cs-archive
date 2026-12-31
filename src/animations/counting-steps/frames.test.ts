import { describe as suite, expect, it } from "vitest";
import { typed } from "@/lib/player/typed";
import { EIGHT, FAST, LARGEST_FIRST, SIXTEEN, SLOW, input, scenarios } from "./frames";

const last = (k: number) => scenarios("ko")[k].frames.at(-1)!.state;

suite("걸음 세기: 가장 큰 카드 찾기 (CASE-849)", () => {
  it("여덟 장은 7번, 열여섯 장은 15번 견주고 시간은 두 컴퓨터에서 세 배 차이다", () => {
    expect([last(0).count, last(1).count]).toEqual([7, 15]);
    expect([EIGHT.length, SIXTEEN.length]).toEqual([8, 16]);
    expect([7 * FAST, 7 * SLOW, 15 * FAST, 15 * SLOW]).toEqual([7, 21, 15, 45]);
  });

  it("가장 큰 카드가 바뀌는 때와 설명의 수가 맞다", () => {
    expect(scenarios("ko")[0].frames.map((f) => f.state.values[f.state.best])).toEqual([
      23, 41, 41, 58, 58, 67, 67, 67, 67,
    ]);
    const { frames } = scenarios("ko")[1];
    expect(frames.map((f) => f.state.values[f.state.best])).toEqual([23, 67, 71, 80, 80]);
    expect(SIXTEEN[10]).toBe(71);
  });

  it("가장 큰 카드가 맨 앞에 있어도 견줌은 줄지 않는다", () => {
    expect(Math.max(...LARGEST_FIRST)).toBe(LARGEST_FIRST[0]);
    expect([...LARGEST_FIRST].sort()).toEqual([...EIGHT].sort());
    expect(last(2)).toMatchObject({ best: 0, count: 7 });
  });
});

suite("직접 입력 (CASE-849)", () => {
  it("어떤 카드든 가장 큰 값을 찾고 견줌은 장수보다 하나 적다", () => {
    for (const { label, values, frames } of typed(input)) {
      const [cards] = values as [number[]];
      const { best, count } = frames.at(-1)!.state;
      expect(cards[best], label).toBe(Math.max(...cards));
      expect(cards.indexOf(cards[best]), label).toBe(best);
      expect(count, label).toBe(cards.length - 1);
      expect(frames.length, label).toBe(cards.length + 1);
    }
  });
});
