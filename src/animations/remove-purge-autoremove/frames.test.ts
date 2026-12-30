import { describe as group, expect, it } from "vitest";
import { PACKS, describe, dragged, orphans, reach, scenarios } from "./frames";

group("지우기 셋", () => {
  it("시킨 것에서 닿지 않는 것만 autoremove 의 몫이다", () => {
    const after = PACKS.filter((name) => name !== "shop");
    expect(orphans(PACKS, ["shop"])).toEqual([]);
    expect(orphans(after, [])).toEqual(["cart", "libcoin1", "libtext1"]);
    expect(orphans(after, ["cart"])).toEqual([]);
  });

  it("기대던 것을 지우면 거꾸로 따라가며 함께 지운다", () => {
    expect(dragged("libcoin1", PACKS)).toEqual(["shop", "cart", "libcoin1"]);
    expect(dragged("shop", PACKS)).toEqual(["shop"]);
    expect(reach(["cart"], PACKS)).toEqual(["cart", "libcoin1", "libtext1"]);
  });

  it("장면의 말이 실험에서 찍힌 것과 같다", () => {
    const [files, marks, drag] = scenarios("en").map(({ frames }) =>
      frames.map(({ state }) => describe(state)),
    );
    expect(files.map((line) => line.match(/dpkg (\w+)/)![1])).toEqual([
      "ii",
      "rc",
      "ii",
      "none",
      "none",
    ]);
    expect(marks[1]).toContain("orphans cart libcoin1 libtext1");
    expect(drag[3]).toContain("REMOVING: cart libcoin1 shop");
  });
});
