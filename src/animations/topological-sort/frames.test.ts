import { describe, expect, it } from "vitest";
import {
  ARROWS,
  COUNT,
  EXIT,
  JOBS,
  LOOP,
  STUCK,
  WRONG,
  byCount,
  byExit,
  fits,
  scenarios,
  type Arrow,
} from "./frames";

const [count, exit, stuck] = scenarios("ko");

describe("위상 정렬 (DSA-002)", () => {
  it("CASE-600: 기다릴 것이 없는 일부터 꺼내면 모든 화살표가 앞에서 뒤로 간다", () => {
    const order = COUNT.at(-1)!.order;
    expect(order).toEqual(["shop", "rice", "table", "fry", "roll", "slice", "eat"]);
    expect(fits(order, ARROWS)).toBe(true);
    expect(COUNT[0].waits).toEqual({
      shop: 0,
      rice: 0,
      table: 0,
      fry: 1,
      roll: 2,
      slice: 1,
      eat: 2,
    });
    expect(count.frames.at(-1)?.state.line).toEqual(order);
  });

  it("나온 차례를 뒤집어도 맞고, 차례는 다르다", () => {
    const order = [...EXIT.at(-1)!.left].reverse();
    expect(order).toEqual(["table", "rice", "shop", "fry", "roll", "slice", "eat"]);
    expect(fits(order, ARROWS)).toBe(true);
    expect(exit.frames.at(-1)?.state.line).toEqual(order);
  });

  it("사이클이 있으면 셋만 나오고 멈춘다", () => {
    expect(STUCK.at(-1)!.order).toEqual(["shop", "rice", "table"]);
    expect(STUCK.at(-1)!.waits).toMatchObject({ fry: 1, roll: 1, slice: 1, eat: 1 });
    for (const [i, id] of LOOP.entries())
      expect([...ARROWS, WRONG]).toContainEqual([id, LOOP[(i + 1) % LOOP.length]]);
    expect(stuck.frames).toHaveLength(4);
  });

  it("사이클이 없는 네 가지 일의 모든 그래프 543개에서 두 방법이 다 맞는다", () => {
    const jobs = ["a", "b", "c", "d"];
    const all = jobs.flatMap((a) => jobs.filter((b) => b !== a).map((b) => [a, b] as Arrow));
    let whole = 0;
    for (let bits = 0; bits < 1 << all.length; bits++) {
      const arrows = all.filter((_, i) => bits & (1 << i));
      const order = byCount(jobs, arrows).at(-1)!.order;
      if (order.length < jobs.length) continue;
      whole++;
      expect(fits(order, arrows)).toBe(true);
      expect(fits([...byExit(jobs, arrows).at(-1)!.left].reverse(), arrows)).toBe(true);
    }
    expect(whole).toBe(543);
    expect(JOBS).toHaveLength(7);
  });
});
