import { describe as group, expect, it } from "vitest";
import { CASES, describe, listAllows, result, scenarios, shareAllows } from "./frames";

const [both, seat, rows] = scenarios("ko").map(({ frames }) => frames.map(({ state }) => state));
const doors = (s: (typeof both)[number]) => describe(s).split(" | ").slice(3).join(", ");

group("공유 권한과 파일의 명단", () => {
  it("네트워크로 오면 둘 다 허락해야 된다", () => {
    expect(both.map(doors)).toEqual([
      "",
      "net read, share yes",
      "net read, share yes, list yes",
      "net write, share no",
      "net write, share yes, list yes",
      "net write, share yes, list no",
    ]);
  });

  it("그 컴퓨터 앞에 앉으면 공유 권한을 보지 않는다", () => {
    expect(seat.map(doors)).toEqual([
      "",
      "net read, share no",
      "local read, list yes",
      "",
      "net read, share yes, list no",
      "both read, share yes, list no",
    ]);
  });

  it("좁은 쪽이 남는다", () => {
    expect(rows).toHaveLength(5);
    expect(CASES.map((c) => [result(c, "net").length, result(c, "local").length])).toEqual([
      [1, 2],
      [1, 1],
      [2, 2],
      [0, 0],
    ]);
  });

  it("남의 줄은 세지 않는다", () => {
    expect(shareAllows([{ who: "kim", what: "Full" }], "read")).toBe(false);
    expect(listAllows([{ who: "kim", what: "F" }], "read")).toBe(false);
  });
});
