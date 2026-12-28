import { describe as suite, expect, it } from "vitest";
import { scenarios, type AgeState, type RingState } from "./frames";
import { alarm, FORCE, isPast, isVisible, LIMIT, RING, STOP, WARN } from "./xid-ring";

suite("번호 한 바퀴와 얼리기", () => {
  const all = scenarios("ko");
  const ring = (s: number, i: number) => all[s].frames[i].state as RingState;
  const age = (i: number) => all[2].frames[i].state as AgeState;

  it("뒤로 여덟이 과거이고 앞으로 일곱이 미래다", () => {
    for (let now = 0; now < RING; now++) {
      const past = Array.from({ length: RING }, (_, n) => n).filter((n) => isPast(n, now));
      expect(past).toHaveLength(8);
      expect(past).not.toContain(now);
      expect(isPast((now + 15) % RING, now)).toBe(true);
      expect(isPast((now + 1) % RING, now)).toBe(false);
    }
  });

  it("32비트 뺄셈으로 견주는 것과 같다", () => {
    const signed = (a: number, b: number) => ((a - b) << 28) >> 28 < 0;
    for (let now = 0; now < RING; now++)
      for (let n = 0; n < RING; n++) expect(isPast(n, now)).toBe(signed(n, now));
  });

  it("얼리지 않은 A 는 13번까지 보이고 14번에 안 보인다", () => {
    const seen = all[0].frames.slice(2).map((f) => {
      const s = f.state as RingState;
      return [s.now, isVisible(s.rows[0], s.now)];
    });
    expect(seen).toEqual([
      [6, true],
      [10, true],
      [13, true],
      [14, false],
    ]);
  });

  it("얼린 A 는 5번이 미래여도 보이고, 다시 쓴 5번의 B 도 보인다", () => {
    expect(isPast(5, ring(1, 3).now)).toBe(false);
    expect(isVisible(ring(1, 3).rows[0], ring(1, 3).now)).toBe(true);
    expect(ring(1, 1).marked).toBe("A");
    const end = ring(1, 4);
    expect(end.rows.map((r) => [r.name, r.by, isVisible(r, end.now)])).toEqual([
      ["A", 5, true],
      ["B", 5, true],
    ]);
  });

  it("문턱은 2억, 1억 남았을 때, 3백만 남았을 때다", () => {
    expect([alarm(FORCE - 1), alarm(FORCE), alarm(WARN - 1), alarm(WARN)]).toEqual([
      "calm",
      "force",
      "force",
      "warn",
    ]);
    expect([alarm(STOP - 1), alarm(STOP)]).toEqual(["warn", "stop"]);
    expect(LIMIT).toBe(2_147_483_648);
    expect([0, 1, 2, 3, 4, 5].map((i) => age(i).alarm)).toEqual([
      "calm",
      "force",
      "calm",
      "warn",
      "stop",
      "calm",
    ]);
  });
});
