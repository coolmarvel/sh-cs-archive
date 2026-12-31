import { expect, it } from "vitest";
import { hex } from "@/lib/bytes";
import { BODY, CLAIMED, HEAD, LIMIT, NAMES, allowed, grown, judge } from "./frames";

it("앞의 네 바이트는 40억이고, 남은 바이트보다 크면 거절한다", () => {
  expect(HEAD.map(hex).join(" ")).toBe("EE 6B 28 00");
  expect(HEAD.reduce((n, b) => n * 256 + b, 0)).toBe(CLAIMED);
  expect(judge(CLAIMED, BODY.length)).toBe("too long");
  expect(judge(3, 3)).toBe("ok");
  expect(judge(LIMIT + 1, LIMIT * 2)).toBe("over limit");
});

it("이름 여덟 개면 2천만 자다", () => {
  expect(NAMES.map((_, i) => grown(i))).toEqual([
    2, 20, 200, 2000, 20000, 200000, 2000000, 20000000,
  ]);
});

it("목록에 있는 종류만 만든다", () => {
  expect([allowed("report"), allowed("order"), allowed("command")]).toEqual([true, true, false]);
});
