import { describe, expect, it } from "vitest";
import { AFTER, BOTH, REQUIRES, WANTS, start, stopOrder } from "./frames";

const phases = (r: Parameters<typeof start>[0]) => start(r).map((s) => `${s.db} ${s.app}`);

describe("부르기와 순서 (OS-010)", () => {
  it("After= 만으로는 db 를 부르지 않는다", () => {
    expect(phases(AFTER)).toEqual(["stopped stopped", "stopped starting", "stopped running"]);
  });

  it("Wants= 만 적으면 동시에 시작해 app 이 먼저 뜬다", () => {
    expect(phases(WANTS)).toEqual([
      "stopped stopped",
      "starting starting",
      "starting running",
      "running running",
    ]);
  });

  it("둘 다 적으면 db 가 뜬 다음에 app 을 시작하고, 멈출 때는 거꾸로다", () => {
    expect(phases(BOTH)).toEqual([
      "stopped stopped",
      "starting stopped",
      "running starting",
      "running running",
    ]);
    expect(start(BOTH)[1].waiting).toBe(true);
    expect(stopOrder(BOTH)).toEqual([["app"], ["db"]]);
    expect(stopOrder(WANTS)).toEqual([["app", "db"]]);
  });

  it("db 가 실패하면 Wants= 는 그래도 시작하고, Requires= 와 After= 는 시작하지 않는다", () => {
    expect(start({ ...BOTH, dbFails: true }).at(-1)).toMatchObject({
      db: "failed",
      app: "running",
    });
    expect(start({ ...REQUIRES, dbFails: true }).at(-1)).toMatchObject({
      db: "failed",
      app: "stopped",
      refused: true,
    });
  });
});
