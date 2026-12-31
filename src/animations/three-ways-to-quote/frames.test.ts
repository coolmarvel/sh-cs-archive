import { expect, it } from "vitest";
import { args } from "../the-shell-cuts-at-spaces/shell";
import { APOSTROPHE, INSIDE, SHELL, WRAPS, closeWords, madeOf, waits } from "./frames";

it("감싸지 않으면 모두 일하고, 큰따옴표에서는 $ 만, 작은따옴표에서는 아무것도 일하지 않는다", () => {
  expect(WRAPS.map((line) => args(line, SHELL))).toEqual([
    ["Mia", "a.txt", "b.txt"],
    ["Mia  *"],
    ["$name  *"],
  ]);
});

it("큰따옴표 안에서 역슬래시 뒤의 $ 는 글자다", () => {
  expect(args(INSIDE, SHELL)).toEqual(["Mia owes $5"]);
  expect([1, 6, 12, 14].map((upto) => madeOf({ kind: "inside", upto }))).toEqual([
    "",
    "Mia",
    "Mia owes ",
    "Mia owes $",
  ]);
});

it("작은따옴표 안에는 작은따옴표를 적을 수 없다", () => {
  const whole = (line: 0 | 1 | 2) => ({
    kind: "close" as const,
    line,
    upto: APOSTROPHE[line].length,
  });
  expect(closeWords(whole(0))).toEqual(["echo", "its", "ok"]);
  expect([0, 1, 2].map((line) => waits(whole(line as 0 | 1 | 2)))).toEqual([true, false, false]);
  expect(closeWords(whole(1))).toEqual(["echo", "it's ok"]);
  expect(closeWords(whole(2))).toEqual(["echo", "it's ok"]);
});
