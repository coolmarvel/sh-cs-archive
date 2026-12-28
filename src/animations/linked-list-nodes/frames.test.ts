import { describe as suite, expect, it } from "vitest";
import {
  BOTH,
  HEAD,
  NODES,
  follow,
  nearHops,
  scenarios,
  type OneWayState,
  type TwoWayState,
} from "./frames";

suite("연결 리스트: 다음 자리를 적어 둔 노드 (CASE-540)", () => {
  const [one, two] = scenarios("ko");

  it("맨 앞 주소에서 적힌 주소만 따라가면 목록의 차례로 모든 노드를 지난다", () => {
    expect(NODES.map((_, i) => follow(i))).toEqual(NODES);
    expect(follow(0).at).toBe(HEAD);
    expect(NODES.at(-1)!.next).toBeNull();
    // 메모리에 놓인 차례와 목록의 차례가 다르다
    const byAddress = [...NODES].sort((a, b) => a.at - b.at).map((n) => n.value);
    expect(byAddress).not.toEqual(NODES.map((n) => n.value));
  });

  it("i 번까지는 i 걸음이다", () => {
    const hops = one.frames.map((f) => (f.state as OneWayState).hops);
    expect(hops).toEqual([null, null, 0, 1, 2, 3]);
    expect(one.frames[4].caption).toContain(String(NODES[2].value));
  });

  it("양쪽에서 걸으면 가까운 끝까지의 거리만큼 걷고, 한가운데가 가장 멀다", () => {
    const n = BOTH.length;
    const rows = two.frames.slice(1).map((f) => f.state as TwoWayState);
    for (const s of rows) expect(s.hops).toBe(n - 1 - s.at!);
    expect(rows.at(-2)).toMatchObject({ want: 3, at: 3, hops: nearHops(n, 3) });
    expect(rows.at(-1)).toMatchObject({ want: 2, at: 2, hops: nearHops(n, 2) });
    expect(BOTH.map((_, i) => nearHops(n, i))).toEqual([0, 1, 2, 1, 0]);
    expect(Math.max(...Array.from({ length: 1000 }, (_, i) => nearHops(1000, i)))).toBe(499);
    // 본문: 번호로 하나씩 부르면 맨 앞에서 새로 걷는다
    expect(Array.from({ length: 1000 }, (_, i) => i).reduce((a, b) => a + b)).toBe(499_500);
  });
});
