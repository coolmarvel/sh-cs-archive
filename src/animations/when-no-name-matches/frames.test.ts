import { expect, it } from "vitest";
import { args } from "../the-shell-cuts-at-spaces/shell";
import { HERE, REMOVE, findRow, missing, turnsOf } from "./frames";

it("걸리는 이름이 없으면 낱말이 친 그대로 남는다", () => {
  expect(args(REMOVE, { names: HERE })).toEqual(["rm", "*.log"]);
});

it("반복문은 걸린 이름마다 돌고, 없으면 별표로 한 번 돈다", () => {
  const at = (names: readonly string[]) => ({ kind: "loop" as const, names, step: 0 as const });
  expect(turnsOf(at(["b.log", "a.log", "c.txt"]))).toEqual(["a.log", "b.log"]);
  expect(turnsOf(at(HERE))).toEqual(["*.log"]);
  expect([missing(at(["a.log"])), missing(at(HERE))]).toEqual([false, true]);
});

it("따옴표 없는 find 는 폴더에 든 수에 따라 맞고, 빠뜨리고, 멈춘다", () => {
  expect(findRow(0)).toEqual({ gets: ["*.txt"], found: ["sub/d.txt"] });
  expect(findRow(1)).toEqual({ gets: ["a.txt"], found: ["a.txt"] });
  expect(findRow(2)).toEqual({ gets: ["a.txt", "b.txt"], found: null });
  expect(findRow(3)).toEqual({ gets: ["*.txt"], found: ["a.txt", "b.txt", "sub/d.txt"] });
});
