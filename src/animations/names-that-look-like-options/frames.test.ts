import { expect, it } from "vitest";
import { goneIn, rolesOf, wordsOf, type DashState } from "./frames";

const at = (way: DashState["way"], step: DashState["step"]): DashState => ({ way, step });

it("별표만 쓰면 -rf 가 옵션이 되어 폴더까지 지우고 -rf 만 남는다", () => {
  expect(wordsOf(at(0, 1))).toEqual(["rm", "-rf", "a.txt", "box"]);
  expect(rolesOf(wordsOf(at(0, 2)))).toEqual(["command", "option", "name", "name"]);
  expect(goneIn(at(0, 3))).toEqual(["a.txt", "box"]);
});

it("-- 뒤로는 모두 이름이라 파일 둘만 지운다", () => {
  expect(wordsOf(at(1, 0))).toEqual(["rm", "--", "*"]);
  expect(rolesOf(wordsOf(at(1, 2)))).toEqual(["command", "end", "name", "name", "name"]);
  expect(goneIn(at(1, 3))).toEqual(["-rf", "a.txt"]);
});

it("./ 를 붙이면 빼기로 시작하는 낱말이 없다", () => {
  expect(wordsOf(at(2, 1))).toEqual(["rm", "./-rf", "./a.txt", "./box"]);
  expect(goneIn(at(2, 3))).toEqual(["-rf", "a.txt"]);
});
