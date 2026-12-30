import { describe, expect, it } from "vitest";
import { LAB } from "../first-visit/frames";
import { total, trips, visit } from "../first-visit/visit";
import { LOST, ran, scenarios, waits } from "./frames";
import { PIECES, done, handed } from "./order";

const ids = (version: "h2" | "h3", here: readonly string[]) =>
  handed(version, new Set(here)).map(({ id }) => id);
const all = PIECES.map(({ id }) => id);

describe("CASE-721 HTTP/3: 왕복 하나를 줄이고, 잃은 조각은 제 파일만 세운다", () => {
  it("HTTP/3 의 방문은 왕복이 하나 적고, 꼭 그만큼 빨리 끝난다", () => {
    expect(trips(visit(LAB, "h2")) - trips(visit(LAB, "h3"))).toBe(1);
    expect(total(LAB, "h2") - total(LAB, "h3")).toBe(LAB.rtt);
    // 실험에서 다 받기까지 잰 값. 컴퓨터 안에서 드는 시간이 있어 셈한 값보다 조금 크다
    const measured = { h2: 553, h3: 454 };
    for (const version of ["h2", "h3"] as const)
      expect(Math.abs(measured[version] - total(LAB, version) - 13)).toBeLessThan(2);
  });

  it("첫 장면은 두 방문이 다 끝난 때에 끝난다", () => {
    const { frames } = scenarios("ko")[0];
    const turn = frames.length - 1;
    for (const version of ["h2", "h3"] as const)
      expect(ran(version, turn).at(-1)!.until).toBe(total(LAB, version));
  });

  it("TCP 는 빈 자리 뒤를 건네지 않고, QUIC 은 다른 파일을 건넨다", () => {
    const here = all.filter((id) => id !== LOST);
    expect(ids("h2", here)).toEqual([]);
    expect(ids("h3", here)).toEqual(["B1", "B2", "C1", "C2"]);
    // 가운데 조각을 잃으면 TCP 도 그 앞까지는 건넨다
    expect(
      ids(
        "h2",
        all.filter((id) => id !== "B1"),
      ),
    ).toEqual(["A1", "A2"]);
    expect(
      ids(
        "h3",
        all.filter((id) => id !== "B1"),
      ),
    ).toEqual(["A1", "A2", "C1", "C2"]);
    for (const version of ["h2", "h3"] as const)
      expect(done(handed(version, new Set(all)))).toEqual(["A", "B", "C"]);
  });

  it("파일마다 걸리는 시간은 실험의 값과 같다 (요청한 때부터, 3 ms 안쪽)", () => {
    // 첫 파일의 패킷 하나를 버리고 잰 값: HTTP/2 는 셋 다 201 ms, HTTP/3 은 A 만 201 ms
    const measured = { h2: { A: 201, B: 201, C: 201 }, h3: { A: 201, B: 101, C: 101 } };
    for (const version of ["h2", "h3"] as const)
      for (const [file, ms] of Object.entries(waits(version)))
        expect(Math.abs(measured[version][file as "A"] - ms)).toBeLessThan(3);
  });
});
