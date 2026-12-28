import { describe as suite, expect, it } from "vitest";
import { itemsOf, pop, push, type Item } from "../heap-in-an-array/heap";
import {
  FOUR,
  LATE,
  call,
  cameFirst,
  day,
  moreUrgent,
  people,
  scenarios,
  urgentThenCame,
} from "./frames";

const keys = (list: readonly { key: number }[]) => list.map((p) => p.key);

suite("우선순위 큐 (CASE-559)", () => {
  it("온 차례대로면 3 5 2 4 1, 급한 것부터면 2 3 1 4 5 로 부른다", () => {
    const order = (d: ReturnType<typeof day>) => keys([...d.start.called, ...d.then(3).called]);
    expect(order(day(cameFirst))).toEqual([3, 5, 2, 4, 1]);
    expect(order(day(moreUrgent))).toEqual([2, 3, 1, 4, 5]);
    const last = scenarios("ko").map((s) => s.frames.at(-1)?.state.called ?? []);
    expect(keys(last[0])).toEqual([3, 5, 2, 4, 1]);
    expect(keys(last[1])).toEqual([2, 3, 1, 4, 5]);
  });

  it("힙으로 해도 같은 차례다", () => {
    const heap: Item[] = [];
    for (const x of itemsOf(FOUR)) push(heap, x);
    const out = [pop(heap).out.key, pop(heap).out.key];
    push(heap, { id: "late", key: LATE });
    while (heap.length) out.push(pop(heap).out.key);
    expect(out).toEqual([2, 3, 1, 4, 5]);
  });

  it("순위가 같을 때 순위만 보면 적힌 차례에 따라 달라지고, 온 차례를 함께 보면 늘 A 가 먼저다", () => {
    const twins = people([2, 3, 2], ["A", "", "B"]);
    const back = [...twins].reverse();
    const names = (list: readonly { label: string }[]) => list.map((p) => p.label);
    expect(names(call(twins, 2, moreUrgent).called)).toEqual(["2A", "2B"]);
    expect(names(call(back, 2, moreUrgent).called)).toEqual(["2B", "2A"]);
    expect(names(call(twins, 2, urgentThenCame).called)).toEqual(["2A", "2B"]);
    expect(names(call(back, 2, urgentThenCame).called)).toEqual(["2A", "2B"]);
  });

  it("단계마다 기다리는 사람과 부른 사람을 합치면 온 사람 모두다", () => {
    for (const s of scenarios("en"))
      for (const { state } of s.frames) {
        const ids = [...state.waiting, ...state.called].map((p) => p.id);
        expect(new Set(ids).size).toBe(ids.length);
        expect(ids.length).toBeLessThanOrEqual(5);
      }
  });
});
