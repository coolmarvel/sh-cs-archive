import { expect, it } from "vitest";
import { args } from "../the-shell-cuts-at-spaces/shell";
import { FIND, foundIn, hitsOf, wordsOf, type MatchState } from "./frames";

const at = (odd: boolean, seen: number): MatchState => ({
  kind: "match",
  odd,
  seen,
  put: false,
  ran: false,
});

it("이름이 무늬에 끝까지 맞을 때만 걸리고, 걸린 이름이 별표 자리에 들어간다", () => {
  expect([1, 2, 4].map((seen) => hitsOf(at(false, seen)).length)).toEqual([1, 2, 2]);
  expect(wordsOf(at(false, 4))).toEqual(["rm", "*.txt"]);
  expect(wordsOf({ ...at(false, 4), put: true })).toEqual(["rm", "a.txt", "b.txt"]);
});

it("숨은 이름, 대문자, 뒤에 더 있는 이름, 폴더 안쪽은 걸리지 않는다", () => {
  expect(hitsOf(at(true, 5))).toEqual(["a.txt"]);
  expect(wordsOf({ ...at(true, 5), put: true })).toEqual(["ls", "a.txt"]);
});

it("따옴표로 싼 별표는 find 가 받아 폴더마다 견준다", () => {
  expect(args(FIND, { names: ["a.txt"] })).toEqual(["find", ".", "-name", "*.txt"]);
  expect([foundIn(0), foundIn(1)]).toEqual([["a.txt"], ["d.txt"]]);
});
