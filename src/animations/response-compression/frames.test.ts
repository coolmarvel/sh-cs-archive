import { describe as group, expect, it } from "vitest";
import {
  FIRST,
  PAGE,
  TEXT,
  TOKENS,
  describe,
  lettersOf,
  pointersOf,
  scenarios,
  segments,
} from "./frames";
import { restore, squeeze } from "./squeeze";

group("줄여서 보내기", () => {
  it("zlib 1.3.1 이 자른 것과 똑같이 자른다", () => {
    expect(TOKENS.map(({ back, len, text }) => (back === undefined ? text : [back, len]))).toEqual([
      "<ul><li>tea</",
      [8, 3],
      [12, 4],
      "milk ",
      [17, 12],
      "iced",
      [17, 9],
    ]);
  });

  it("적힌 대로 베끼면 처음 글이 그대로 돌아온다", () => {
    for (const text of [TEXT, "aaaaaaa", "abc", "", "tea tea tea"])
      expect(restore(squeeze(text))).toBe(text);
  });

  it("그대로 적은 글자와 가리킨 글자를 더하면 전체다", () => {
    const pointed = TOKENS.filter(({ back }) => back !== undefined);
    expect(lettersOf(TOKENS.length) + pointed.reduce((sum, { len }) => sum + len, 0)).toBe(
      TEXT.length,
    );
    expect([TEXT.length, lettersOf(7), pointersOf(7)]).toEqual([50, 22, 4]);
  });

  it("줄이면 첫 묶음 안에 다 들어간다", () => {
    expect(segments(PAGE.plain.bytes)).toBe(22);
    expect(segments(PAGE.plain.bytes)).toBeGreaterThan(FIRST);
    expect(segments(PAGE.gzip.bytes)).toBeLessThanOrEqual(FIRST);
  });

  it("마지막 단계는 앞뒤를 견준다", () => {
    const [trip, repeat] = scenarios("ko");
    expect(describe(trip.frames.at(-1)!.state)).toContain("425 ms or 325 ms");
    expect(describe(repeat.frames.at(-1)!.state)).toBe(
      "written 22 letters, 4 pointers | 50 letters in all",
    );
  });
});
