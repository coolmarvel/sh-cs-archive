import { describe, expect, it } from "vitest";
import { answer, ask, joined, pairs, scenarios, type Extra, type Place } from "./frames";

const text = (rows: ReturnType<typeof answer>) =>
  rows.map((r) => `${r.left!.en}-${r.right?.id ?? "NULL"}`);
const at = (extra: Extra, place: Place) => ({ extra, place });

describe("CASE-621 조건을 ON 에 둘까 WHERE 에 둘까", () => {
  it("배달을 ON 에 두면 손님이 모두 남고, WHERE 에 두면 한 줄만 남는다", () => {
    expect(text(pairs(at("delivery", "on")))).toEqual(["Mia-A"]);
    expect(text(answer(at("delivery", "on")))).toEqual(["Mia-A", "Jon-NULL", "Sue-NULL"]);
    expect(text(joined(at("delivery", "where")))).toEqual(["Mia-A", "Mia-C", "Jon-B", "Sue-NULL"]);
    expect(joined(at("delivery", "where")).map((r) => ask("delivery", r))).toEqual([
      true,
      false,
      false,
      null,
    ]);
    expect(text(answer(at("delivery", "where")))).toEqual(["Mia-A"]);
  });

  it("왼쪽 표의 조건은 ON 에 두어도 줄을 빼지 못한다", () => {
    expect(text(answer(at("first", "on")))).toEqual(["Mia-A", "Mia-C", "Jon-NULL", "Sue-NULL"]);
    expect(text(answer(at("first", "where")))).toEqual(["Mia-A", "Mia-C"]);
  });

  it("그냥 조인에서는 어디에 두어도 같다", () => {
    for (const extra of ["delivery", "first"] as const)
      expect(text(pairs(at(extra, "on")))).toEqual(
        text(pairs(at(extra, "where")).filter((r) => ask(extra, r) === true)),
      );
  });

  it("단계 수", () => {
    expect(scenarios("ko").map((s) => s.frames.length)).toEqual([4, 4, 4]);
  });
});
