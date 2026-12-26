import { describe, expect, it } from "vitest";
import { figureId, formatStepLink, isStepHref, parseStepLink } from "./step-link";

describe("레슨 글의 단계 링크", () => {
  it("같은 쪽 재생기를 가리키는 주소만 단계 링크로 본다", () => {
    for (const href of ["?s=1&step=5#anim-1", "?step=0#anim-2", "#anim-3", "?s=0-1#anim-12"])
      expect(isStepHref(href), href).toBe(true);
    for (const href of [
      "/learn/os/cron-day-fields/?s=1&step=3#anim-1",
      "https://example.com/?s=1#anim-1",
      "#heading",
      "?s=1&step=5",
      "#anim-0",
      "",
    ])
      expect(isStepHref(href), href).toBe(false);
  });
});

describe("단계 주소 해석", () => {
  it("시나리오, 단계, 재생기 차례를 읽는다", () => {
    expect(parseStepLink("?s=1&step=3", "#anim-1")).toEqual({ figure: 1, choices: [1], step: 3 });
    expect(parseStepLink("?step=0&s=2-1", "#anim-12")).toEqual({
      figure: 12,
      choices: [2, 1],
      step: 0,
    });
  });

  it("재생기를 가리키지 않는 해시는 null", () => {
    for (const hash of ["", "#", "#anim-0", "#anim-", "#anim-1x", "#heading", "#anim-1234"])
      expect(parseStepLink("?step=3", hash), hash).toBeNull();
  });

  it("값이 없거나 이상하면 그 값만 버린다", () => {
    expect(parseStepLink("", "#anim-2")).toEqual({ figure: 2, choices: [], step: null });
    expect(parseStepLink("?s=a&step=-1", "#anim-2")).toEqual({
      figure: 2,
      choices: [],
      step: null,
    });
    expect(parseStepLink("?s=1--2&step=3.5", "#anim-2")).toEqual({
      figure: 2,
      choices: [],
      step: null,
    });
    expect(parseStepLink("?s=1-2-3-4-5&step=99999", "#anim-2")).toEqual({
      figure: 2,
      choices: [],
      step: null,
    });
  });
});

describe("단계 주소 조립", () => {
  it("시나리오가 없으면 s 를 뺀다", () => {
    expect(formatStepLink({ figure: 1, choices: [], step: 4 })).toBe("?step=4#anim-1");
    expect(formatStepLink({ figure: 3, choices: [1, 0], step: 0 })).toBe("?s=1-0&step=0#anim-3");
    expect(formatStepLink({ figure: 2, choices: [], step: null })).toBe("#anim-2");
  });

  it("조립한 주소를 다시 읽으면 같다", () => {
    for (const link of [
      { figure: 1, choices: [2], step: 16 },
      { figure: 5, choices: [0, 3], step: 0 },
      { figure: 2, choices: [], step: 7 },
    ]) {
      const url = new URL(formatStepLink(link), "http://localhost/learn/os/cron-day-fields/");
      expect(parseStepLink(url.search, url.hash)).toEqual(link);
    }
  });

  it("figure id", () => {
    expect(figureId(3)).toBe("anim-3");
  });
});
