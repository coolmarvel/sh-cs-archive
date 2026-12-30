import { describe, expect, it } from "vitest";
import { LAB } from "../first-visit/frames";
import { total } from "../first-visit/visit";
import { again, took } from "./again";
import { RETURNS, left } from "./frames";

describe("다시 갈 때", () => {
  it("남은 것이 없으면 첫 방문과 같다", () => {
    expect(took(LAB, [])).toBe(total(LAB));
  });

  it("기억이 늘 때마다 그 구간만큼 줄어든다", () => {
    expect(took(LAB, ["address"])).toBe(460);
    expect(took(LAB, ["address", "connection"])).toBe(260);
    expect(took(LAB, ["address", "connection", "copy"])).toBe(160);
  });

  it("연결이 열려 있으면 주소의 기한은 상관이 없다", () => {
    expect(took(LAB, ["connection"])).toBe(took(LAB, ["address", "connection"]));
  });

  it("남은 구간은 빈틈없이 이어진다", () => {
    const spans = again(LAB, ["address"]);
    spans.slice(1).forEach(({ from }, i) => expect(from).toBe(spans[i].until));
  });

  it("기한이 지난 것부터 사라진다", () => {
    expect(left(10, false)).toEqual(["connection", "address", "copy"]);
    expect(left(75, false)).toEqual(["address", "copy"]);
    expect(left(300, false)).toEqual(["copy"]);
    expect(left(600, true)).toEqual([]);
  });

  it("오래 있다 갈수록 오래 걸리고, 다 잃으면 첫 방문과 같다", () => {
    const times = RETURNS.map(({ since, changed }) => took(LAB, left(since, changed)));
    expect(times).toEqual([160, 360, 440, 540]);
  });
});
