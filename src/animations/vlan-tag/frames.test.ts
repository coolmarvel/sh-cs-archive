import { describe, expect, it } from "vitest";
import { USABLE, hex, packTag, scenarios, vlanOf } from "./frames";
import { offTrunk, onTrunk, type End, type TrunkState } from "./trunk";

const [tag, bytes, missing] = scenarios("ko").map(({ frames }) => frames.map((f) => f.state));
const trunk = (states: typeof tag) => states.filter((s): s is TrunkState => s.kind === "trunk");
/** 누가 물었고 누가 들었나 */
const heard = (states: typeof tag) =>
  trunk(states).flatMap((s) => (s.heard.length ? [`${s.frame!.src} -> ${s.heard.join("")}`] : []));

const ALL: End = { allowed: [10, 20], native: null };
const TEN: End = { allowed: [10], native: null };

describe("CASE-707 VLAN 태그와 트렁크", () => {
  it("태그의 뒤 2바이트는 급한 정도 3비트, 버려도 되나 1비트, 번호 12비트다", () => {
    expect(hex(packTag(10))).toBe("000a");
    expect(hex(packTag(10, 5))).toBe("a00a");
    expect(hex(packTag(10, 0, 1))).toBe("100a");
    expect(vlanOf(packTag(4094, 7, 1))).toBe(4094);
    expect(USABLE).toEqual({ first: 1, last: 4094 });
  });

  it("보내는 쪽에 없는 번호는 싣지 않고, 받는 쪽에 없는 번호는 읽고 버린다", () => {
    expect(onTrunk(20, ALL)).toBe(20);
    expect(onTrunk(20, TEN)).toBeNull();
    expect(offTrunk(20, ALL)).toBe(20);
    expect(offTrunk(20, TEN)).toBeNull();
  });

  it("장면: 한 선을 지나도 제 번호의 PC 만 듣고, 태그는 선 위에만 있다", () => {
    expect(heard(tag)).toEqual(["a -> c", "b -> d"]);
    expect(trunk(tag).flatMap((s) => (s.at === "trunk" ? [s.tag] : []))).toEqual([10, 20]);
    expect(trunk(tag).every((s) => s.at !== "out" || s.tag === null)).toBe(true);
  });

  it("장면: 태그가 끼는 것은 한 번뿐이고 차례로 편다", () => {
    expect(bytes.map((s) => s.kind === "bytes" && s.look)).toEqual([
      "type",
      "tag",
      "mark",
      "bits",
      "flags",
      "number",
      "range",
    ]);
  });

  it("장면: 20 이 없으면 1층에서 버려지고, 더하면 건너간다", () => {
    expect(heard(missing)).toEqual(["a -> c", "b -> d"]);
    expect(trunk(missing).filter((s) => s.dropped)).toMatchObject([{ at: "near", tag: null }]);
    expect(trunk(missing).find((s) => s.failed)?.failed).toBe("b");
  });
});
