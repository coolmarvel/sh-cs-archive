import { describe, expect, it } from "vitest";
import { localeFromPath, switchLocalePath, withLocale } from "./config";
import { MESSAGES } from "./messages";

describe("i18n config", () => {
  it("한국어는 접두사가 없고 영어는 /en 아래", () => {
    expect(withLocale("ko", "/learn/os/process-states/")).toBe("/learn/os/process-states/");
    expect(withLocale("en", "/learn/os/process-states/")).toBe("/en/learn/os/process-states/");
    expect(withLocale("en", "/")).toBe("/en/");
  });

  it("주소에서 언어를 읽는다", () => {
    expect(localeFromPath("/")).toBe("ko");
    expect(localeFromPath("/en")).toBe("en");
    expect(localeFromPath("/en/learn/x/y/")).toBe("en");
    expect(localeFromPath("/entry/")).toBe("ko");
  });

  it("같은 페이지의 다른 언어 주소로 바꾼다", () => {
    expect(switchLocalePath("/learn/db/hash-join/", "en")).toBe("/en/learn/db/hash-join/");
    expect(switchLocalePath("/en/learn/db/hash-join/", "ko")).toBe("/learn/db/hash-join/");
    expect(switchLocalePath("/en/", "ko")).toBe("/");
    expect(switchLocalePath("/en", "ko")).toBe("/");
    expect(switchLocalePath("/", "en")).toBe("/en/");
  });

  it("두 언어 문구의 키 구조가 같다", () => {
    const keys = (o: object): string[] =>
      Object.entries(o).flatMap(([k, v]) =>
        v && typeof v === "object" ? keys(v).map((s) => `${k}.${s}`) : [k],
      );
    expect(keys(MESSAGES.en).sort()).toEqual(keys(MESSAGES.ko).sort());
  });
});
