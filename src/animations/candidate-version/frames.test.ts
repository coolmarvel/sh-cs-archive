import { describe as group, expect, it } from "vitest";
import { allowed, best, candidate, scenarios, type Offer } from "./frames";

const offers: readonly Offer[] = [
  { version: "3.1", source: "stable-backports", score: 100 },
  { version: "3.0", source: "stable-backports", score: 100 },
  { version: "1.5", source: "stable-updates", score: 500 },
  { version: "1.0", source: "stable", score: 500 },
];

group("후보 판 고르기", () => {
  it("점수가 먼저이고, 같으면 높은 판이다", () => {
    expect(best(offers).map(({ version }) => version)).toEqual(["1.5", "1.0"]);
    expect(candidate(offers, null).version).toBe("1.5");
  });

  it("깔린 것보다 낮은 판은 뺀다", () => {
    expect(allowed(offers, "3.0").map(({ version }) => version)).toEqual(["3.1", "3.0"]);
    expect(candidate(offers, "3.0").version).toBe("3.1");
  });

  it("점수가 1000 에 이르면 내린다. 음수면 아예 보지 않는다", () => {
    const pin = (version: string, score: number) =>
      offers.map((offer) => (offer.version === version ? { ...offer, score } : offer));
    expect(candidate(pin("1.0", 1001), "3.0").version).toBe("1.0");
    expect(candidate(pin("1.0", 999), "3.0").version).toBe("3.1");
    expect(candidate(pin("1.5", -1), "1.0").version).toBe("1.0");
  });

  it("장면의 후보가 실험과 같다", () => {
    const won = scenarios("en").map(({ frames }) =>
      frames.map(({ state }) => state.said?.text.replace("candidate ", "") ?? null),
    );
    expect(won).toEqual([
      [null, null, "1.5", "3.0"],
      [null, null, "3.1", "1.0"],
      [null, "99.0", "1.5", "7.0"],
    ]);
  });
});
