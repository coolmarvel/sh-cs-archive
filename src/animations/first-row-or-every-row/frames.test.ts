import { expect, it } from "vitest";
import { INDEX, every, upTo, walkCost } from "./frames";

it("LIMIT 의 비용은 두 수에서 줄 수의 몫만큼이고, 계획에 적힌 것과 같다", () => {
  expect(upTo(INDEX, 10).toFixed(2)).toBe("1.07");
  expect(upTo(INDEX, 100_000).toFixed(2)).toBe("6498.42");
  expect([walkCost("even"), walkCost("late")].map((n) => n.toFixed(2))).toEqual(["8.23", "9.11"]);
  expect([every("even"), every("late")]).toEqual([201, 224]);
});
