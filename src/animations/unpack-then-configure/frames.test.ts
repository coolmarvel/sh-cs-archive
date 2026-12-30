import { describe as group, expect, it } from "vitest";
import { canConfigure, describe, scenarios, type Pack } from "./frames";

group("설치의 두 걸음", () => {
  const lib: Pack = { name: "libcoin1", needs: null, status: "iU" };
  const shop: Pack = { name: "shop", needs: "libcoin1", status: "iU" };

  it("풀지 않은 것과, 의존하는 것이 덜 차려진 것은 차릴 수 없다", () => {
    expect(canConfigure([{ ...lib, status: "un" }], "libcoin1")).toBe(false);
    expect(canConfigure([lib, shop], "libcoin1")).toBe(true);
    expect(canConfigure([lib, shop], "shop")).toBe(false);
    expect(canConfigure([{ ...lib, status: "ii" }, shop], "shop")).toBe(true);
  });

  it("시나리오마다 마지막에는 모두 ii 다", () => {
    for (const { frames } of scenarios("en"))
      for (const { status } of frames.at(-1)!.state.packs) expect(status).toBe("ii");
  });

  it("기댈 것이 없으면 풀린 채로 남고, 끊기면 iF 가 된다", () => {
    const [, alone, cut] = scenarios("en").map(({ frames }) =>
      frames.map((f) => describe(f.state)),
    );
    expect(alone[1]).toBe("dpkg -i shop.deb | libcoin1=un | shop=iU | configure shop failed");
    expect(cut[1]).toBe(
      "apt install shop | libcoin1=ii | shop=iF | cart=un | configure shop failed",
    );
  });
});
