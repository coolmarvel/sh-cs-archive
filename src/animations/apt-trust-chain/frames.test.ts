import { describe as group, expect, it } from "vitest";
import { HONEST, KEY, listMark, mark, publish, scenarios, verdicts } from "./frames";

group("서명에서 지문으로 이어지는 믿음", () => {
  it("저장소가 낸 그대로면 셋이 모두 맞는다", () => {
    expect(verdicts(HONEST)).toEqual(["ok", "ok", "ok"]);
    expect(HONEST.release).toBe(listMark(HONEST));
    expect(HONEST.packages).toBe(mark(HONEST.deb));
  });

  it("바꾼 곳에 따라 걸리는 자리가 앞으로 온다", () => {
    const evil = publish("evil", "E9");
    const deb = { ...HONEST, deb: "evil" };
    const list = { ...deb, packages: evil.packages };
    const release = { ...list, release: evil.release };
    expect(verdicts(deb)).toEqual(["ok", "ok", "Hash Sum mismatch"]);
    expect(verdicts(list)).toEqual(["ok", "Hash Sum mismatch", "ok"]);
    expect(verdicts(release)).toEqual(["BADSIG", "ok", "ok"]);
    expect(verdicts(evil)).toEqual(["NO_PUBKEY", "ok", "ok"]);
    expect(verdicts(publish("evil", KEY))).toEqual(["ok", "ok", "ok"]);
  });

  it("지문은 네 자리이고, 장면에 나오는 값은 서로 겹치지 않는다", () => {
    const seen = new Set<string>();
    for (const { frames } of scenarios("en"))
      for (const { state } of frames) {
        seen.add(state.got.release).add(state.got.packages);
        seen.add(listMark(state.got)).add(mark(state.got.deb));
      }
    expect(seen.size).toBe(4);
    for (const v of seen) expect(v).toMatch(/^[0-9a-f]{4}$/);
  });
});
