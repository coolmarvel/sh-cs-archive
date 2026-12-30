import { describe, expect, it } from "vitest";
import { PAGES } from "./frames";
import { paintedAt, passes, runsAt } from "./paint";

describe("화면이 뜨는 때", () => {
  it("CSS 가 오기 전에는 그리지 않는다", () => {
    expect(paintedAt(PAGES.css)).toBe(600);
  });

  it("defer 가 없는 스크립트는 그 아래를 읽는 것까지 막는다", () => {
    expect(passes(PAGES.script)).toBe(600);
    expect(paintedAt(PAGES.script)).toBe(600);
  });

  it("defer 를 붙이면 CSS 만 기다리고, 스크립트는 페이지를 다 읽은 뒤에 돈다", () => {
    expect(paintedAt(PAGES.defer)).toBe(100);
    expect(runsAt(PAGES.defer)).toBe(600);
    expect(runsAt({ css: 0, script: { at: 20, defer: true } })).toBe(100);
  });

  it("스크립트는 앞에 적힌 CSS 도 기다린다", () => {
    expect(runsAt({ css: 600, script: { at: 100, defer: false } })).toBe(600);
  });
});
