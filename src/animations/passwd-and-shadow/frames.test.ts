import { describe as group, expect, it } from "vitest";
import { LEE_SALT, PARK_SALT, describe, enters, mix, scenarios } from "./frames";

group("비밀번호가 있는 곳", () => {
  it("소금이 다르면 같은 비밀번호도 결과가 다르고, 소금이 없으면 같다", () => {
    expect(mix(LEE_SALT, "apple77")).not.toBe(mix(PARK_SALT, "apple77"));
    expect(mix(LEE_SALT, "apple77")).not.toBe(mix(LEE_SALT, "apple78"));
    expect(mix(null, "apple77")).toBe(mix(null, "apple77"));
  });

  it("잠그면 비밀번호 길만, 만료시키면 두 길이 모두 막힌다", () => {
    expect(enters("password", "!$y$j9T", false)).toBe(false);
    expect(enters("key", "!$y$j9T", false)).toBe(true);
    expect(enters("key", "$y$j9T", true)).toBe(false);
  });

  it("장면마다의 판정", () => {
    const [login, twins, lock] = scenarios("en").map(({ frames }) =>
      frames.map(({ state }) => describe(state)),
    );
    expect(login[3]).toBe("stored ESnBFeO7 | typed apple77 | made ESnBFeO7 | let in");
    expect(login[4]).toBe("stored ESnBFeO7 | typed apple78 | made gXCtQWPv | refused");
    expect(twins[2]).toBe("lee - 7201c65c | park - 7201c65c | crack one, get both");
    expect(lock[3]).toBe("field !$y$j9T$moIx... | password refused | key in");
    expect(lock[4]).toBe("field !$y$j9T$moIx... | expired | password refused | key refused");
  });
});
