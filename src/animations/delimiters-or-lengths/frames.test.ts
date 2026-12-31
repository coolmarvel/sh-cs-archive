import { expect, it } from "vitest";
import { CHUNKS, PLAIN, QUOTED, VALUES, cut, lengths, take } from "./frames";

it("쉼표마다 끊으면 내용의 쉼표에서도 끊긴다. 따옴표를 알면 처음의 값이다", () => {
  expect(PLAIN).toBe("Kim,20,Seoul, Korea");
  expect(cut(PLAIN, false)).toEqual(["Kim", "20", "Seoul", " Korea"]);
  expect(QUOTED).toBe('Kim,20,"Seoul, Korea"');
  expect(cut(QUOTED, true)).toEqual([...VALUES]);
});

it("적힌 길이만큼 가져오면 처음의 값이고, 하나 작게 적으면 한 글자가 남는다", () => {
  expect(lengths(false)).toEqual([3, 2, 12]);
  expect(take({ kind: "length", taken: 3, wrong: false })).toEqual({
    values: [...VALUES],
    rest: "",
  });
  expect(take({ kind: "length", taken: 3, wrong: true })).toEqual({
    values: ["Kim", "20", "Seoul, Kore"],
    rest: "a",
  });
});

it("토막을 이으면 열두 바이트다", () => {
  expect(CHUNKS.map((c) => c.length)).toEqual([5, 3, 4]);
  expect(CHUNKS.join("")).toBe("Hello, world");
});
