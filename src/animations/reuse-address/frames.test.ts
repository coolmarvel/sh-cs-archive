import { describe, expect, it } from "vitest";
import { canBind, scenarios, type Holder } from "./frames";

const binds = (n: number) =>
  scenarios("ko")[n].frames.flatMap(({ state: s }) => (s.now === "bind" ? [s.bind] : []));
const wait = (reuse: boolean): Holder => ({ kind: "time-wait", reuse });

describe("SO_REUSEADDR (NET-013)", () => {
  it("옛 소켓과 새 소켓이 모두 켰을 때만 TIME-WAIT 를 건너뛴다", () => {
    expect([
      canBind([wait(false)], false),
      canBind([wait(false)], true),
      canBind([wait(true)], false),
      canBind([wait(true)], true),
    ]).toEqual([false, false, false, true]);
  });

  it("듣는 소켓이 있으면 둘 다 켜도 실패한다", () => {
    expect(canBind([{ kind: "listen", reuse: true }], true)).toBe(false);
    expect(canBind([], false)).toBe(true);
  });

  it("장면의 결과: 끄면 60초 뒤에, 둘 다 켜면 바로", () => {
    expect(binds(0)).toEqual([false, true]);
    expect(binds(1)).toEqual([true]);
    expect(binds(2)).toEqual([false, false]);
    expect(scenarios("ko")[0].frames.at(-1)!.state.waited).toBe(60);
  });
});
