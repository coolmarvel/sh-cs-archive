import { describe as suite, expect, it } from "vitest";
import { typed } from "@/lib/player/typed";
import {
  comparesDown,
  firstBroken,
  heapify,
  itemsOf,
  keysOf,
  parentOf,
  siftDown,
  swapsIn,
} from "../heap-in-an-array/heap";
import { START, bottomUp, downSteps, input, oneByOne, scenarios, sum, upSteps } from "./frames";

const falling = (n: number) => Array.from({ length: n }, (_, i) => n - i);

suite("한꺼번에 힙 만들기 (CASE-563)", () => {
  it("일곱 값에서 아래에서부터는 네 번, 하나씩은 열 번 옮긴다", () => {
    const rounds = bottomUp(START);
    expect(rounds.map((r) => [r.at, r.moved])).toEqual([
      [2, 1],
      [1, 2],
      [0, 4],
    ]);
    expect(keysOf(rounds[2].items)).toEqual([1, 3, 2, 4, 6, 7, 5]);
    const ones = oneByOne(START);
    expect(ones.map((r) => r.moved)).toEqual([0, 1, 2, 4, 6, 8, 10]);
    for (const last of [rounds[2].items, ones[6].items]) expect(firstBroken(keysOf(last))).toBe(-1);
  });

  it("위에서부터 내리면 틀린다: 2 3 4 1 은 2 1 4 3 이 되어 1 이 맨 위로 못 간다", () => {
    const items = itemsOf([2, 3, 4, 1]);
    for (let i = 0; i <= 1; i++) siftDown(items, i);
    expect(keysOf(items)).toEqual([2, 1, 4, 3]);
    expect(firstBroken(keysOf(items))).toBe(1);
    const right = itemsOf([2, 3, 4, 1]);
    heapify(right);
    expect(keysOf(right)).toEqual([1, 2, 4, 3]);
    // 열 개면 마지막 부모는 4번, 일곱 개면 2번이다
    expect([parentOf(9), parentOf(6)]).toEqual([4, 2]);
  });

  it("칸마다 움직일 수 있는 층을 더하면 내릴 때 4, 올릴 때 10 이다", () => {
    expect(downSteps(7)).toEqual([2, 1, 1, 0, 0, 0, 0]);
    expect(upSteps(7)).toEqual([0, 1, 1, 2, 2, 2, 2]);
    const why = scenarios("ko")[2].frames;
    expect([why[1].state.moved, why[3].state.moved]).toEqual([4, 10]);
  });

  it("표의 값: 가장 많이 옮길 때 천 개쯤에서 1,013 과 8,194, 백만 개쯤에서 1,048,555 와 18,874,370", () => {
    for (const [n, down, up] of [
      [7, 4, 10],
      [1_023, 1_013, 8_194],
      [1_048_575, 1_048_555, 18_874_370],
    ]) {
      expect(sum(downSteps(n))).toBe(down);
      expect(sum(upSteps(n))).toBe(up);
    }
    // 큰 값부터 놓인 배열이 실제로 그만큼 옮긴다
    const keys = falling(1_023);
    expect(bottomUp(keys).at(-1)?.moved).toBe(1_013);
    expect(oneByOne(keys).at(-1)?.moved).toBe(8_194);
  });

  it("아래에서부터 만들면 옮김은 개수보다 적고 견줌은 두 배보다 적다", () => {
    let seed = 11;
    const next = () => (seed = (seed * 1103515245 + 12345) % 2147483648) % 10_000;
    for (let n = 2; n < 400; n++) {
      const items = itemsOf(Array.from({ length: n }, next));
      const looks = heapify(items);
      expect(firstBroken(keysOf(items))).toBe(-1);
      expect(swapsIn(looks)).toBeLessThan(n);
      expect(comparesDown(looks, n)).toBeLessThan(2 * n);
    }
  });
});

suite("직접 입력 (CASE-840)", () => {
  it("무엇을 넣어도 힙으로 끝나고, 값은 그대로다", () => {
    for (const { label, values, frames } of typed(input)) {
      const [keys] = values as [number[]];
      const { items, moved } = frames[frames.length - 1].state;
      expect(firstBroken(keysOf(items)), label).toBe(-1);
      expect(keysOf(items).sort(), label).toEqual([...keys].sort());
      expect(moved, label).toBe(swapsIn(heapify(itemsOf(keys))));
    }
  });
});
