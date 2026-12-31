import { expect, it } from "vitest";
import { FOUND, taken, wordsOf } from "./frames";

const given = ["my file.txt", "b.txt"];

it('$@ 는 다시 나뉘고, "$*" 는 하나로 붙고, "$@" 는 받은 그대로다', () => {
  expect(taken("bare", given)).toEqual(["my", "file.txt", "b.txt"]);
  expect(taken("joined", given)).toEqual(["my file.txt b.txt"]);
  expect(taken("each", given)).toEqual(given);
});

it('인자가 없으면 "$*" 만 빈 낱말을 남긴다', () => {
  expect([taken("bare", []), taken("joined", []), taken("each", [])]).toEqual([[], [""], []]);
});

it("xargs 는 빈칸에서도 끊고, -0 이면 0 바이트에서만 끊는다", () => {
  expect(wordsOf({ kind: "pipe", zero: false, step: 2 })).toEqual(["./my", "file.txt", "./b.txt"]);
  expect(wordsOf({ kind: "pipe", zero: true, step: 2 })).toEqual([...FOUND]);
});
