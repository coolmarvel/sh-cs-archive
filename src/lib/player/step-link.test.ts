import { describe, expect, it } from "vitest";
import {
  figureId,
  formatStepLink,
  isStepHref,
  parseStepLink,
  sceneIn,
  sceneSearch,
} from "./step-link";

describe("레슨 글의 단계 링크", () => {
  it("같은 쪽 재생기를 가리키는 주소만 단계 링크로 본다", () => {
    for (const href of ["?s=1&step=5#anim-1", "?step=0#anim-2", "#anim-3", "?s=0#anim-12"])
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
    expect(parseStepLink("?s=1&step=3", "#anim-1")).toEqual({ figure: 1, scenario: 1, step: 3 });
    expect(parseStepLink("?step=0&s=2", "#anim-12")).toEqual({ figure: 12, scenario: 2, step: 0 });
  });

  it("재생기를 가리키지 않는 해시는 null", () => {
    for (const hash of ["", "#", "#anim-0", "#anim-", "#anim-1x", "#heading", "#anim-1234"])
      expect(parseStepLink("?step=3", hash), hash).toBeNull();
  });

  it("값이 없거나 이상하면 그 값만 버린다", () => {
    expect(parseStepLink("", "#anim-2")).toEqual({ figure: 2, scenario: null, step: null });
    expect(parseStepLink("?s=a&step=-1", "#anim-2")).toEqual({
      figure: 2,
      scenario: null,
      step: null,
    });
    expect(parseStepLink("?s=0-1&step=3.5", "#anim-2")).toEqual({
      figure: 2,
      scenario: null,
      step: null,
    });
    expect(parseStepLink("?s=123&step=99999", "#anim-2")).toEqual({
      figure: 2,
      scenario: null,
      step: null,
    });
  });
});

describe("직접 입력한 글 (v)", () => {
  it("입력칸마다 하나씩 읽고, 너무 많거나 길면 모두 버린다", () => {
    const read = (search: string) => parseStepLink(search, "#anim-1")?.texts;
    expect(read("?s=3&step=2&v=5+3+4")).toEqual(["5 3 4"]);
    expect(read("?v=5%2C3&v=7")).toEqual(["5,3", "7"]);
    expect(read("?v=")).toEqual([""]);
    expect(read("?s=3&step=2")).toBeUndefined();
    expect(read("?v=1&v=2&v=3&v=4")).toBeUndefined();
    expect(read(`?v=${"1".repeat(81)}`)).toBeUndefined();
  });
});

describe("애니메이션 모음의 장면 (scene, ADR-0025)", () => {
  it("고른 장면을 읽고 적는다. 재생기를 가리키지 않아도 된다", () => {
    expect(sceneIn("?scene=heap-push")).toBe("heap-push");
    expect(sceneIn("?s=1&step=2")).toBeNull();
    expect(sceneSearch("heap-push")).toBe("?scene=heap-push");
    expect(sceneIn(sceneSearch("a&b=1"))).toBe("a&b=1");
  });

  it("단계 주소에서는 맨 앞에 적고, 레슨 쪽의 주소에는 없다", () => {
    expect(formatStepLink({ figure: 1, scenario: 1, step: 3, scene: "heap-push" })).toBe(
      "?scene=heap-push&s=1&step=3#anim-1",
    );
    expect(parseStepLink("?scene=heap-push&s=1", "#anim-1")?.scene).toBe("heap-push");
    expect(parseStepLink("?s=1&step=3", "#anim-1")).not.toHaveProperty("scene");
    expect(parseStepLink("?scene=&s=1", "#anim-1")).not.toHaveProperty("scene");
  });
});

describe("단계 주소 조립", () => {
  it("시나리오가 없으면 s 를 뺀다", () => {
    expect(formatStepLink({ figure: 1, scenario: null, step: 4 })).toBe("?step=4#anim-1");
    expect(formatStepLink({ figure: 3, scenario: 1, step: 0 })).toBe("?s=1&step=0#anim-3");
    expect(formatStepLink({ figure: 2, scenario: null, step: null })).toBe("#anim-2");
    expect(formatStepLink({ figure: 1, scenario: 3, step: 2, texts: ["5 3 4"] })).toBe(
      "?s=3&step=2&v=5+3+4#anim-1",
    );
  });

  it("조립한 주소를 다시 읽으면 같다", () => {
    for (const link of [
      { figure: 1, scenario: 2, step: 16 },
      { figure: 5, scenario: 0, step: 0 },
      { figure: 2, scenario: null, step: 7 },
      { figure: 1, scenario: 3, step: 2, texts: ["5 3 4 1"] },
      { figure: 1, scenario: 3, step: 0, texts: ["1,2 & 3#", "가 #anim-2", ""] },
      { figure: 1, scenario: 3, step: 2, texts: ["5 3 4 1"], scene: "insertion-sort" },
    ]) {
      const url = new URL(formatStepLink(link), "http://localhost/learn/os/cron-day-fields/");
      expect(parseStepLink(url.search, url.hash)).toEqual(link);
    }
  });

  it("figure id", () => {
    expect(figureId(3)).toBe("anim-3");
  });
});
