import { describe, expect, it } from "vitest";
import { onFrame, scenarios, type MacTable } from "./frames";

const [{ frames }] = scenarios("ko");
const states = frames.map((f) => f.state);

describe("CASE-057 스위치 배우기", () => {
  it("모르는 목적지는 들어온 포트만 빼고 내보내고, 아는 목적지는 한 포트로만 내보낸다", () => {
    const table: MacTable = new Map();
    expect(onFrame(table, "0c", "0b", 3)).toEqual([1, 2, 4]);
    expect(onFrame(table, "0b", "0c", 2)).toEqual([3]);
    expect(onFrame(table, "0c", "0b", 3)).toEqual([2]);
    expect([...table]).toEqual([
      ["0c", 3],
      ["0b", 2],
    ]);
  });

  it("브로드캐스트는 늘 넘치고, 들어온 포트 쪽의 목적지로는 내보내지 않는다", () => {
    const table: MacTable = new Map([["0b", 2]]);
    expect(onFrame(table, "0a", "ff", 1)).toEqual([2, 3, 4]);
    expect(onFrame(table, "0d", "0b", 2)).toEqual([]);
  });

  it("장면: 처음에는 세 곳으로 퍼지고, 마지막에는 B 에게만 간다", () => {
    const sent = states.flatMap((s) => (s.frame && s.at !== "switch" ? [s.at.join("")] : []));
    expect(sent).toEqual(["abr", "b", "c", "b"]);
    expect(states.find((s) => s.dropped.length)).toMatchObject({ dropped: ["a", "r"], taken: "b" });
    expect(states.at(-1)?.table).toEqual([
      { mac: "0c", port: 3 },
      { mac: "0b", port: 2 },
    ]);
  });

  it("배울 때는 출발지를, 보낼 곳을 고를 때는 목적지를 읽는다", () => {
    expect(states.map((s) => s.read).filter(Boolean)).toEqual(["src", "dst", "src", "dst"]);
  });
});
