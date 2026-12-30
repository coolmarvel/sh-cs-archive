import { describe as group, expect, it } from "vitest";
import {
  ONE_ROAD,
  alternate,
  arrived,
  overtaken,
  perFlow,
  resent,
  scenarios,
  useless,
  windowOf,
} from "./frames";

const [same, late, flows] = scenarios("ko").map(({ frames }) => frames.map(({ state }) => state));

group("패킷마다 번갈아 보내면 느려지는 까닭", () => {
  it("두 길이 똑같이 걸리면 차례가 지켜지고 다시 보내지 않는다", () => {
    const end = same[same.length - 1];
    expect(arrived(end).map((p) => p.no)).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
    expect(resent(end)).toBe(false);
    expect(Math.max(...end.packets.map((p) => p.arrive))).toBe(5);
    expect(overtaken(end)).toEqual([]);
    expect(ONE_ROAD).toBe(9);
  });

  it("한쪽이 늦으면 같은 답이 셋 겹쳐, 잃지 않은 것을 다시 보낸다", () => {
    expect(arrived(late[3]).map((p) => [p.no, p.ask])).toEqual([
      [1, 2],
      [3, 2],
      [5, 2],
      [7, 2],
    ]);
    expect(resent(late[3])).toBe(false);
    expect([resent(late[4]), windowOf(late[4])]).toEqual([true, 4]);
    const end = late[late.length - 1];
    expect(arrived(end).map((p) => p.no)).toEqual([1, 3, 5, 7, 2, 4, 2, 6, 8]);
    expect(useless(end).map((p) => p.no)).toEqual([2]);
    expect(overtaken(end).map((p) => p.no)).toEqual([2, 4, 6]);
    expect(alternate({ A: 2, B: 8 }).filter((p) => !p.again)).toHaveLength(8);
  });

  it("흐름마다 길이 하나면 늦기가 달라도 뒤바뀌지 않는다", () => {
    for (const flow of [1, 2])
      expect(
        arrived(flows[2])
          .filter((p) => p.flow === flow)
          .map((p) => p.no),
      ).toEqual([1, 2, 3, 4]);
    expect(flows.every((s) => overtaken(s).length === 0)).toBe(true);
    expect(perFlow({ A: 2, B: 8 }, [1]).every((p) => p.road === "A")).toBe(true);
  });
});
