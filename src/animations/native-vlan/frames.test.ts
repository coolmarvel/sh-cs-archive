import { describe, expect, it } from "vitest";
import { offTrunk, onTrunk } from "@/animations/vlan-tag/trunk";
import { natives, scenarios } from "./frames";

const [same, differ] = scenarios("ko").map(({ frames }) => frames.map((f) => f.state));
/** 누가 물었고 누가 들었나 */
const heard = (states: typeof same) =>
  states.flatMap((s) => (s.heard.length ? [`${s.frame!.src} -> ${s.heard.join("")}`] : []));

describe("CASE-708 네이티브 VLAN", () => {
  it("네이티브 번호는 태그 없이 나가고, 태그 없이 온 것은 받는 쪽이 정한 번호가 된다", () => {
    const ends = natives(10, 20);
    expect(onTrunk(10, ends[1])).toBe(0);
    expect(onTrunk(20, ends[1])).toBe(20);
    expect(offTrunk(0, ends[2])).toBe(20);
    expect(offTrunk(0, natives(10, null)[2])).toBeNull();
  });

  it("실험과 같다: 어긋나면 B 의 물음은 D 에게 가지만 D 의 답은 B 에게 오지 못한다", () => {
    const ends = natives(10, 20);
    expect(offTrunk(onTrunk(20, ends[1])!, ends[2])).toBe(20);
    expect(offTrunk(onTrunk(20, ends[2])!, ends[1])).toBe(10);
  });

  it("장면: 약속이 같으면 같은 번호끼리만 듣는다", () => {
    expect(heard(same)).toEqual(["a -> c", "b -> d"]);
    expect(same.flatMap((s) => (s.at === "trunk" ? [s.tag] : []))).toEqual([0, 20]);
  });

  it("장면: 약속이 다르면 급여의 말은 손님이, 손님의 말은 급여가 듣는다", () => {
    expect(heard(differ)).toEqual(["a -> d", "d -> a"]);
    expect(differ.flatMap((s) => (s.at === "far" ? [s.read] : []))).toEqual([20, 10]);
    expect(differ.find((s) => s.failed)?.failed).toBe("a");
  });
});
