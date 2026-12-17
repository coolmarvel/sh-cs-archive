import { describe, expect, it } from "vitest";
import { cellsOf, describe as say, scenarios, usableOf, type RowState } from "./frames";

const [sieve, row] = scenarios("ko").map((s) => s.frames.map((f) => f.state));

describe("첫 주소와 끝 주소 (NET-006)", () => {
  it("10.20.30.77/26: AND 는 64, 호스트를 모두 1 로 채우면 127", () => {
    expect(sieve.map(say)).toEqual([
      "01001101 AND ? = -------- | first - | last -",
      "01001101 AND 11000000 = -------- | first - | last -",
      "01001101 AND 11000000 = 01------ | first - | last -",
      "01001101 AND 11000000 = 01000000 | first - | last -",
      "01001101 AND 11000000 = 01000000 | first 10.20.30.64 | last -",
      "01001101 AND 11000000 = 01111111 | first 10.20.30.64 | last -",
      "01001101 AND 11000000 = 01111111 | first 10.20.30.64 | last 10.20.30.127",
      "01001101 AND 11000000 = 01111111 | first 10.20.30.64 | last 10.20.30.127 | range found",
    ]);
  });

  it("쓸 수 있는 수: 양 끝을 빼고, /31 과 /32 는 예외", () => {
    expect([20, 25, 26, 30, 31, 32].map(usableOf)).toEqual([4094, 126, 62, 2, 2, 1]);
    const last = row.slice(3) as RowState[];
    expect(last.map((s) => [s.prefix, s.total, s.usable])).toEqual([
      [26, 64, 62],
      [30, 4, 2],
      [31, 2, 2],
      [32, 1, 1],
      [26, 64, 62],
    ]);
  });

  it("칸의 구실: /30 은 양 끝이 빠지고 /31 은 둘 다 기계다", () => {
    expect(cellsOf("10.20.30.64", 26).map((c) => c.label)).toEqual([
      ".64",
      ".65",
      "...",
      ".126",
      ".127",
    ]);
    expect(cellsOf("198.51.100.4", 30).map((c) => c.role)).toEqual([
      "net",
      "host",
      "host",
      "bcast",
    ]);
    expect(cellsOf("198.51.100.6", 31)).toEqual([
      { key: ".6", label: ".6", role: "host" },
      { key: ".7", label: ".7", role: "host" },
    ]);
  });
});
