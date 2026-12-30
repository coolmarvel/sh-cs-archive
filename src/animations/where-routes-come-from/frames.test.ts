import { describe as group, expect, it } from "vitest";
import { best, describe, fits, follow, scenarios, type Row } from "./frames";

const [grow, pick, match] = scenarios("ko").map(({ frames }) => frames.map(({ state }) => state));
const via = (by: Row["by"], pref: number, hop: Row["hop"], len = 24): Row => ({
  net: "10.9.0.0",
  len,
  hop,
  by,
  pref,
});

group("라우팅 표의 줄은 누가 적나", () => {
  it("같은 목적지에서는 우선값이 가장 작은 쪽이 이긴다. 끊긴 쪽은 빼고 견준다", () => {
    const all = [via("hand", 1, "B"), via("ospf", 110, "C"), via("rip", 120, "C")];
    expect(best(all)?.by).toBe("hand");
    expect(best([{ ...all[0], pref: 200 }, all[1], all[2]])?.by).toBe("ospf");
    expect(best([{ ...all[0], pref: 200 }, { ...all[1], gone: true }, all[2]])?.by).toBe("rip");
    expect(best([])).toBeUndefined();
  });

  it("목적지가 다르면 우선값과 상관없이 긴 접두사를 따른다", () => {
    const wide: Row = { net: "10.0.0.0", len: 8, hop: "B", by: "hand", pref: 1 };
    const rows = [wide, via("rip", 120, "C")];
    expect(fits(wide, "10.9.0.1")).toBe(true);
    expect(follow(rows, "10.9.0.1")?.hop).toBe("C");
    expect(follow(rows, "10.8.0.1")?.hop).toBe("B");
    expect(follow(rows, "192.0.2.1")).toBeUndefined();
  });

  it("장면의 상태가 실험에서 본 차례와 같다", () => {
    expect(grow.map((s) => (s.view === "grow" ? s.rows.length : -1))).toEqual([
      0, 1, 2, 3, 4, 3, 3,
    ]);
    // 정적 1 -> 정적을 200 으로 -> OSPF 끔 -> RIP 끔
    expect(pick.map((s) => (s.view === "pick" && s.decided ? best(s.offers)?.by : null))).toEqual([
      null,
      null,
      "hand",
      "ospf",
      "rip",
      "hand",
    ]);
    expect(describe(match[2])).toContain("sent to C");
    expect(describe(match[4])).toContain("sent to B");
  });
});
