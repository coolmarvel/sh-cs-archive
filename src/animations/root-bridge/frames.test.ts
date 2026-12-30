import { describe, expect, it } from "vitest";
import { scenarios } from "./frames";
import { PLAIN, alone, compareBpdu, compareId, hear, settle, type Bpdu } from "./tree";

const [first, chosen] = scenarios("ko").map(({ frames }) => frames.map((f) => f.state));
const COSTS = { 12: 4, 13: 4, 23: 4 };

describe("CASE-711 루트 뽑기", () => {
  it("번호는 우선순위부터 견주고, 같으면 MAC 을 견준다", () => {
    expect(compareId(PLAIN[1], PLAIN[2])).toBeLessThan(0);
    expect(compareId({ priority: 4096, mac: 99 }, PLAIN[1])).toBeLessThan(0);
    expect(compareId({ priority: 36864, mac: 1 }, PLAIN[3])).toBeGreaterThan(0);
  });

  it("알림은 루트, 비용, 보낸 스위치, 보낸 포트 차례로 견준다", () => {
    const note: Bpdu = { root: 1, cost: 4, from: 2, port: 1 };
    const beats = (other: Partial<Bpdu>) => compareBpdu(PLAIN, note, { ...note, ...other }) < 0;
    // 앞 칸에서 이기면 뒤 칸은 보지 않는다
    expect(beats({ root: 2, cost: 0, from: 1, port: 0 })).toBe(true);
    expect(beats({ cost: 5, from: 1, port: 0 })).toBe(true);
    expect(beats({ from: 3, port: 0 })).toBe(true);
    expect(beats({ port: 2 })).toBe(true);
    expect(beats({})).toBe(false);
  });

  it("저마다 따로 견주어도 모두 S1 을 따른다", () => {
    const start = alone();
    expect([1, 2, 3].map((n) => hear(PLAIN, COSTS, start, n as 1 | 2 | 3).root)).toEqual([1, 1, 1]);
    expect(settle(PLAIN, COSTS)).toEqual({
      1: { root: 1, cost: 0, via: null },
      2: { root: 1, cost: 4, via: 1 },
      3: { root: 1, cost: 4, via: 1 },
    });
  });

  it("장면: 주장 셋이 하나로 모이고, 우선순위를 낮춘 S3 이 루트를 넘겨받는다", () => {
    expect(first.map((s) => Object.values(s.belief).join(""))).toEqual([
      "123",
      "123",
      "113",
      "111",
      "111",
      "111",
    ]);
    expect(first[1].notes).toHaveLength(6);
    expect(chosen.map((s) => Object.values(s.belief).join(""))).toEqual([
      "111",
      "111",
      "113",
      "333",
      "333",
    ]);
    expect(chosen.at(-1)?.ids[3]).toEqual({ priority: 4096, mac: 30 });
  });
});
