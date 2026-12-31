import { expect, it } from "vitest";
import {
  MEMBERS,
  NAIVE,
  SAFE,
  SEATS,
  SENT,
  TEXT,
  VALUE,
  endOf,
  fits,
  held,
  kindOf,
} from "./frames";

it("조각을 이으면 올바른 JSON 이고, 나무의 가지 셋은 저마다 종류가 다르다", () => {
  expect(TEXT).toBe('{"name":"Kim","tags":["a","b"],"age":20}');
  expect(MEMBERS.map(([name, value]) => [name, kindOf(value)])).toEqual([
    ["name", "string"],
    ["tags", "array"],
    ["age", "number"],
  ]);
});

it("2의 53제곱을 넘으면 하나 건너 하나만 담긴다", () => {
  expect(held(SENT)).toBe("9007199254740992");
  expect(SEATS.filter(fits).map((n) => n.slice(-3))).toEqual(["990", "991", "992", "994", "996"]);
  expect(JSON.parse(`"${SENT}"`)).toBe(SENT);
});

it("그냥 싸면 둘째 따옴표에서 끝나고, 표시를 붙이면 맨 끝에서 끝난다", () => {
  expect([endOf(NAIVE), NAIVE.length - 1]).toEqual([5, 9]);
  expect(() => JSON.parse(NAIVE)).toThrow();
  expect(SAFE).toBe('"say \\"hi\\""');
  expect(endOf(SAFE)).toBe(SAFE.length - 1);
  expect(JSON.parse(SAFE)).toBe(VALUE);
});
