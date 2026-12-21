// 뮤텍스 장면의 값 (레슨 mutex-basics).
import { describe, expect, it } from "vitest";
import { GUARD_SCHEDULE, guard, line, scenarios, totalWait } from "./frames";

describe("뮤텍스: 더하기 지키기", () => {
  const ms = guard(GUARD_SCHEDULE);
  it("T2 는 T1 이 쥔 동안 lock(m) 에서 줄로 가고, 풀리면 주인이 된다", () => {
    expect(ms[3].place.T2).toBe("wait");
    expect(ms[3].owner).toBe("T1");
    expect(ms[3].pc.T2).toBe(0);
    expect(ms[6].owner).toBe("T2");
    expect(ms[6].place.T1).toBe("out");
    expect(ms[6].done.T1).toBe(true);
  });
  it("T2 는 T1 이 쓴 1 을 읽어 2 를 쓴다. 잃어버린 갱신이 없다", () => {
    expect(ms[2].r.T1).toBe(0);
    expect(ms[5].count).toBe(1);
    expect(ms[7].r.T2).toBe(1);
    expect(ms.at(-1)!.count).toBe(2);
    expect(ms.at(-1)!.owner).toBeNull();
  });
  it("방에는 언제나 많아야 하나", () => {
    for (const s of ms)
      expect(s.names.filter((n) => s.place[n] === "room").length).toBeLessThanOrEqual(1);
  });
});

describe("뮤텍스: 줄 서기", () => {
  it("안에서 1 씩 머물면 기다림은 0, 1, 2 이고 합은 3, 시각 3 에 끝난다", () => {
    const end = line(1).at(-1)!;
    expect(end.waited).toEqual({ T1: 0, T2: 1, T3: 2 });
    expect(totalWait(end)).toBe(3);
    expect(end.t).toBe(3);
  });
  it("3 씩 머물면 0, 3, 6 이고 합은 9, 시각 9 에 끝난다", () => {
    const end = line(3).at(-1)!;
    expect(end.waited).toEqual({ T1: 0, T2: 3, T3: 6 });
    expect(totalWait(end)).toBe(9);
    expect(end.t).toBe(9);
  });
  it("주인은 줄 선 차례로 바뀌고 줄의 스레드만 기다림이 는다", () => {
    const ms = line(3);
    expect(ms.map((s) => s.owner)).toEqual([
      null,
      "T1",
      "T1",
      "T1",
      "T2",
      "T2",
      "T2",
      "T3",
      "T3",
      "T3",
      null,
    ]);
    for (let k = 2; k < ms.length; k++)
      for (const n of ms[k].names)
        expect(ms[k].waited[n] - ms[k - 1].waited[n]).toBe(ms[k - 1].waiting.includes(n) ? 1 : 0);
  });
  it("시나리오 셋, 끝 단계는 같은 그림에 정리만 더한다", () => {
    const sc = scenarios("ko");
    expect(sc.map((s) => s.frames.length - 1)).toEqual([11, 5, 11]);
    for (const s of sc) {
      const [a, b] = s.frames.slice(-2);
      expect({ ...b.state, summary: false }).toEqual({ ...a.state, touch: null });
      expect(b.state.summary).toBe(true);
    }
    expect(sc[1].frames.at(-1)!.caption).toContain("0 + 1 + 2 = 3");
    expect(sc[2].frames.at(-1)!.caption).toContain("0 + 3 + 6 = 9");
  });
});
