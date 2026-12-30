import { describe as group, expect, it } from "vitest";
import { describe, fits, scenarios, solve, type Need, type Pack } from "./frames";

const one: Pack = { name: "libcoin", version: "1.0" };
const two: Pack = { name: "libcoin", version: "2.0" };
const old: Need = { who: "shop", rule: { name: "libcoin", op: "<<", than: "2" } };
const fresh: Need = { who: "bank", rule: { name: "libcoin", op: ">=", than: "2" } };

group("판이 부딪칠 때", () => {
  it("<< 는 낮은 것만, >= 는 같거나 높은 것만 맞는다", () => {
    expect([fits(old.rule, one), fits(old.rule, two)]).toEqual([true, false]);
    expect([fits(fresh.rule, one), fits(fresh.rule, two)]).toEqual([false, true]);
  });

  it("모두에게 맞는 판이 없으면 답이 없다", () => {
    expect(solve([one, two], [old, fresh], null)).toBeNull();
    expect(solve([one, two], [fresh], null)).toEqual([two]);
  });

  it("맞는 판이 있어도 후보가 아니면 고르지 않는다", () => {
    expect(solve([one, two], [old], "2.0")).toBeNull();
    expect(solve([one, two], [old], "1.0")).toEqual([one]);
  });

  it("이름이 다르면 둘 다 고른다", () => {
    const last = scenarios("en")[2].frames.at(-1)!.state;
    expect(describe(last)).toContain("installs libcoin1 1.0, libcoin2 2.0");
  });

  it("시나리오의 끝은 늘 답이 있다", () => {
    for (const { frames } of scenarios("ko")) {
      const { packs, needs, candidate, solved } = frames.at(-1)!.state;
      expect(solved && solve(packs, needs, candidate)).toBeTruthy();
    }
  });
});
