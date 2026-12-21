import { describe, expect, it } from "vitest";
import { Machine, interleavedResults, scenarios } from "./frames";

describe("저장 버퍼 모형", () => {
  it("쓰기는 버퍼에 머물고, 남의 CPU 는 메모리의 옛 값을 읽는다", () => {
    const m = new Machine({ x: 0, y: 0 });
    m.store(0, "x", 1);
    expect(m.load(1, "x")).toEqual({ value: 0, from: "memory" });
    // 자기 버퍼에 같은 주소가 있으면 그 값을 읽는다 (SDM 11.2.3.5 store forwarding)
    expect(m.load(0, "x")).toEqual({ value: 1, from: "buffer" });
    m.drainOne(0);
    expect(m.load(1, "x")).toEqual({ value: 1, from: "memory" });
  });

  it("버퍼는 쓴 차례대로 빠진다", () => {
    const m = new Machine({ a: 0, b: 0 });
    m.store(0, "a", 1);
    m.store(0, "b", 2);
    expect(m.drainOne(0)).toEqual({ name: "a", value: 1 });
    expect(m.get("b")).toBe(0);
    m.drainOne(0);
    expect(m.get("b")).toBe(2);
  });

  it("mfence 와 잠금 명령은 자기 버퍼를 비운다", () => {
    const m = new Machine({ x: 0, m: 0 });
    m.store(0, "x", 1);
    m.fence(0);
    expect(m.get("x")).toBe(1);
    m.store(0, "x", 2);
    expect(m.lockedXchg(0, "m", 1)).toBe(0);
    expect(m.get("x")).toBe(2);
    expect(m.lockedCas(1, "m", 0, 1)).toBe(false);
  });

  it("버퍼 없이 차례대로 섞으면 0, 0 은 나오지 않는다", () => {
    expect(interleavedResults()).toEqual(["0,1", "1,0", "1,1"]);
  });
});

describe("memory-ordering 장면", () => {
  const [sb, fence, locked] = scenarios("ko");
  const last = (frames: typeof sb.frames) => frames[frames.length - 1].state;

  it("저장 버퍼: 두 읽기가 모두 0 이고, 그 뒤에 메모리가 1, 1 이 된다", () => {
    const s = last(sb.frames);
    expect(s.cpus.map((c) => c.reg?.value)).toEqual([0, 0]);
    expect(s.memory).toEqual([
      { name: "x", value: 1 },
      { name: "y", value: 1 },
    ]);
    expect(s.result).toBe("r1 = 0, r2 = 0");
    expect(interleavedResults()).not.toContain("0,0");
  });

  it("울타리: 읽기 전에 버퍼가 비어 있어 0, 0 이 아니다", () => {
    for (const f of fence.frames) {
      const s = f.state;
      for (const c of s.cpus) {
        const readDone = c.done === c.lines.length;
        if (readDone) expect(c.buffer).toEqual([]);
      }
    }
    expect(last(fence.frames).result).toBe("r1 = 1, r2 = 1");
  });

  it("잠금: T2 는 m 이 풀린 뒤에 들어가 42 를 읽는다", () => {
    const frames = locked.frames.map((f) => f.state);
    const freed = frames.findIndex((s) => s.memory[1].value === 0 && s.cpus[0].done === 3);
    const entered = frames.findIndex((s) => s.cpus[1].done === 1);
    const drained = frames.findIndex((s) => s.memory[0].value === 42);
    expect(drained).toBeGreaterThan(0);
    expect(drained).toBeLessThan(freed);
    expect(freed).toBeLessThan(entered);
    expect(last(locked.frames).cpus[1].reg?.value).toBe(42);
    expect(last(locked.frames).result).toBe("r = 42");
  });

  it("버퍼에는 한 번에 하나까지만 머문다 (장면의 칸이 하나다)", () => {
    for (const sc of [sb, fence, locked])
      for (const f of sc.frames)
        for (const c of f.state.cpus) expect(c.buffer.length).toBeLessThanOrEqual(1);
  });

  it("두 언어의 상태가 같다", () => {
    const en = scenarios("en");
    scenarios("ko").forEach((s, i) =>
      expect(s.frames.map((f) => f.state)).toEqual(en[i].frames.map((f) => f.state)),
    );
  });
});
