import { describe as group, expect, it } from "vitest";
import { LIMIT, chase, opening, scenarios } from "./frames";

const [first, second, third] = scenarios("ko").map(({ frames }) =>
  frames.map(({ state }) => state),
);

group("재분석 지점", () => {
  it("표시가 없으면 바로 열고, 번호를 맡을 곳이 있으면 넘기고, 없으면 실패한다", () => {
    expect([null, "0xA0000003", "0x9000001A", "0x00000BAD"].map(opening)).toEqual([
      "plain",
      "handled",
      "handled",
      "unknown",
    ]);
    expect(first.map((s) => (s.view === "open" ? s.phase : ""))).toEqual([
      "plain",
      "stopped",
      "handled",
      "stopped",
      "unknown",
      "plain",
    ]);
  });

  it("같은 파일이 표시를 떼기 전과 뒤에 같은 내용이다", () => {
    expect(first[0]).toMatchObject({ item: { name: "note.txt", tag: null }, note: "hello" });
    expect(first[5]).toMatchObject({ item: { name: "note.txt", tag: null }, note: "hello" });
  });

  it("별칭은 읽으면 막히고 실행하면 진짜 파일이 뜬다", () => {
    expect(second.map((s) => (s.view === "alias" ? s.phase : ""))).toEqual([
      "listed",
      "read",
      "run",
      "found",
      "started",
    ]);
  });

  it("서른한 번까지 따라가고 그다음은 그만둔다. 끝이 없는 고리도 거기서 멈춘다", () => {
    expect([1, LIMIT, LIMIT + 1, Infinity].map(chase)).toEqual([
      { hops: 1, opens: true },
      { hops: 31, opens: true },
      { hops: 31, opens: false },
      { hops: 31, opens: false },
    ]);
    expect(third.map((s) => (s.view === "count" ? s.opens : ""))).toEqual([
      null,
      true,
      true,
      true,
      false,
      false,
    ]);
  });
});
