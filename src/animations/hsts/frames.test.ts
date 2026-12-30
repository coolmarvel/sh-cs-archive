import { describe, expect, it } from "vitest";
import { MAX_AGE, MEASURED, plan, scenarios } from "./frames";

const [first, again, block] = scenarios("ko").map(({ frames }) => frames.map((f) => f.state));
const sent = (states: typeof first) =>
  states.flatMap(({ talk }) => (talk?.what === "get" ? [talk.over] : []));

describe("CASE-718 HSTS", () => {
  it("모르는 이름만 http 로 나가거나 물러난다. 기록이 있거나 실려 온 이름은 https 뿐이다", () => {
    expect(plan("nothing", false)).toEqual({ first: "http", retreat: null });
    expect(plan("nothing", true)).toEqual({ first: "https", retreat: "http" });
    for (const known of ["record", "preload"] as const)
      for (const eager of [true, false])
        expect(plan(known, eager)).toEqual({ first: "https", retreat: null });
  });

  it("장면: 처음에는 평문이 한 번 나가고, 기록이 생긴 뒤에는 나가지 않는다", () => {
    expect(sent(first)).toEqual(["http", "https"]);
    expect(sent(again)).toEqual(["https"]);
    expect(first.at(-1)!.days).toBe(MAX_AGE / 86_400);
    expect(again.map(({ days }) => days)).toEqual([360, 360, 360, 365, 365]);
  });

  it("장면: 막히면 기록이 없을 때만 http 로 물러나 고친 페이지를 연다", () => {
    expect(sent(block)).toEqual(["http"]);
    expect(block.flatMap(({ talk }) => (talk ? [talk.what] : []))).toEqual([
      "knock",
      "get",
      "forged",
      "knock",
    ]);
    expect(block.map(({ screen }) => screen)).toEqual([
      null,
      null,
      null,
      "forged",
      "error",
      "error",
    ]);
  });

  it("표: 301 을 거치면 평문 요청과 연결이 하나씩 많고 왕복 둘만큼 늦다", () => {
    const { redirect, record } = MEASURED;
    expect(redirect.plain - record.plain).toBe(1);
    expect(redirect.connections - record.connections).toBe(1);
    // 이름 다시 묻기 20, 연결 100, 요청과 301 의 왕복 100
    expect(Math.abs(redirect.ms - record.ms - 220)).toBeLessThan(5);
  });
});
