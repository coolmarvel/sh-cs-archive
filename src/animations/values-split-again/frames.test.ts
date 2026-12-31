import { expect, it } from "vitest";
import { askWords, goneOf, wordsOf } from "./frames";

it("따옴표가 없으면 값의 빈칸에서 다시 끊겨 엉뚱한 둘이 지워진다", () => {
  const at = (quoted: boolean, step: 1 | 2 | 3 | 4) => ({ kind: "remove" as const, quoted, step });
  expect(wordsOf(at(false, 1))).toEqual(["rm", "$file"]);
  expect(wordsOf(at(false, 2))).toEqual(["rm", "my file.txt"]);
  expect(wordsOf(at(false, 3))).toEqual(["rm", "my", "file.txt"]);
  expect(goneOf(at(false, 4))).toEqual(["my", "file.txt"]);
  expect(wordsOf(at(true, 2))).toEqual(["rm", '"my file.txt"']);
  expect(goneOf(at(true, 4))).toEqual(["my file.txt"]);
});

it("빈 값은 낱말째 사라지고, 따옴표로 감싸면 길이 0 인 낱말로 남는다", () => {
  expect(askWords({ kind: "ask", quoted: false, step: 1 })).toEqual(["[", "=", "yes", "]"]);
  expect(askWords({ kind: "ask", quoted: true, step: 1 })).toEqual(["[", "", "=", "yes", "]"]);
});
