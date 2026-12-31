import { describe as group, expect, it } from "vitest";
import {
  CLOSED,
  OPEN,
  arrive,
  scenarios,
  wait,
  waiting,
  type CrowdState,
  type TableState,
} from "./frames";

const [crowd, first, gone] = scenarios("ko").map(({ frames }) => frames.map(({ state }) => state));

group("주소 하나 뒤에 서버 여럿", () => {
  it("서버를 늘려도 장비가 없으면 넷이 기다리고, 장비가 나누면 아무도 기다리지 않는다", () => {
    expect(crowd.map((s) => waiting(s as CrowdState))).toEqual([4, 4, 6, 0, 0]);
    const last = crowd[4] as CrowdState;
    for (const id of last.servers) expect(last.at.filter((a) => a === id)).toHaveLength(2);
  });

  it("새 연결만 차례를 쓰고, 이미 적힌 연결은 늘 같은 서버로 간다", () => {
    const s = first.map((f) => f as TableState);
    expect(s[1].segment).toEqual({ port: 40001, kind: "syn", to: "s1" });
    expect(s[2].segment?.to).toBe("s2");
    expect([s[3].segment?.to, s[3].turn]).toEqual(["s1", "s3"]);
    expect(s[3].rows).toHaveLength(2);
  });

  it("끝난 줄은 120초, 말이 없는 줄은 900초 뒤에 사라지고 그 뒤의 조각은 거절된다", () => {
    const s = gone.map((f) => f as TableState);
    expect(s[1].rows.map((r) => r.left)).toEqual([CLOSED, OPEN, OPEN]);
    expect(s[2].rows.map((r) => [r.port, r.left])).toEqual([
      [40002, 780],
      [40003, 780],
    ]);
    expect(s[4].rows.map((r) => [r.port, r.left])).toEqual([[40003, 120]]);
    expect(s[5].segment).toEqual({ port: 40002, kind: "more", to: null });
  });

  it("조각이 지나가면 남은 시간이 처음으로 돌아간다", () => {
    const start = arrive(first[0] as TableState, 40001, "syn");
    const later = wait(start, 899);
    expect(later.rows[0].left).toBe(1);
    expect(arrive(later, 40001, "more").rows[0].left).toBe(OPEN);
    expect(wait(start, OPEN).rows).toHaveLength(0);
  });
});
