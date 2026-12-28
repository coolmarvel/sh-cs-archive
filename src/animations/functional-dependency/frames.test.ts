import { describe, expect, it } from "vitest";
import { LATER, LINES, describe as say, readAll, scenarios } from "./frames";

const [customers, prices, backwards] = scenarios("ko").map((s) => s.frames.map((f) => f.state));

describe("함수적 종속 장면", () => {
  it("손님을 알면 도시가 정해진다", () => {
    expect(readAll(LINES, "who", "city").map((s) => s.result)).toEqual([
      "new",
      "new",
      "same",
      "same",
    ]);
    expect(customers.map((s) => s.memo.length)).toEqual([0, 1, 2, 2, 2, 2]);
    expect(customers.at(-1)?.verdict).toBe("holds");
  });

  it("상품으로는 받은 값이 정해지지 않고 주문 번호로는 정해진다", () => {
    const steps = readAll(LINES, "item", "paid");
    expect(steps.map((s) => s.result)).toEqual(["new", "new", "new", "clash"]);
    expect(readAll(LINES, "no", "paid").every((s) => s.result === "new")).toBe(true);
    expect(prices.map((s) => s.verdict)).toEqual([null, null, null, "broken", "holds"]);
  });

  it("도시로 손님을 아는 규칙은 네 줄까지만 맞는다", () => {
    expect(readAll(LINES, "city", "who").some((s) => s.result === "clash")).toBe(false);
    expect(readAll([...LINES, LATER], "city", "who").at(-1)?.result).toBe("clash");
    // 네 줄까지는 맞는 규칙과 똑같이 초록이고, 다섯째 줄에서 깨진다
    expect(backwards.map((s) => s.verdict)).toEqual([null, "holds", null, "broken"]);
    expect(backwards.at(-1)?.now).toBe(4);
  });

  it("말로 옮긴 상태", () => {
    expect(say(prices[2])).toBe(
      "상품 -> 받은 값 / 4번째 줄 펜 3 / 메모 펜 2, 컵 8, 가방 30 / 어긋남",
    );
  });
});
