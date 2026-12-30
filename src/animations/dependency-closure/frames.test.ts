import { describe as group, expect, it } from "vitest";
import {
  describe,
  follow,
  order,
  pick,
  scenarios,
  treat,
  type ChoiceState,
  type GraphState,
} from "./frames";

group("의존을 따라가며 모으기", () => {
  it("이미 넣은 것은 다시 넣지 않는다", () => {
    expect(follow(["shop"], ["shop"])).toEqual(["cart", "libcoin1"]);
    expect(follow(["shop", "cart", "libcoin1"], ["cart"])).toEqual(["libtext1"]);
  });

  it("차리는 차례는 실제로 깔아 본 것과 같다", () => {
    expect(order("shop", ["libc6"])).toEqual(["libcoin1", "libtext1", "cart", "shop"]);
    expect(order("cart", ["libc6", "libcoin1"])).toEqual(["libtext1", "cart"]);
  });

  it("모은 것은 넷과 이미 깔린 libc6 이다", () => {
    const last = scenarios("en")[0].frames.at(-1)!.state as GraphState;
    expect(last.found).toEqual(["shop", "cart", "libcoin1", "libtext1", "libc6"]);
    expect(describe(last)).toContain("order libcoin1 libtext1 cart shop");
  });

  it("이미 있는 것, 함께 적은 것, 앞에 적힌 것의 차례로 고른다", () => {
    expect(pick(["cart", "basket"], [])).toBe("cart");
    expect(pick(["cart", "basket"], ["basket"])).toBe("basket");
    const picked = scenarios("ko")[1].frames.map(({ state }) => (state as ChoiceState).picked);
    expect(picked).toEqual([null, "cart", "basket", null, "paybank", "paycard"]);
  });

  it("권하는 것은 깔고, 알려만 주는 것은 깔지 않는다", () => {
    expect((["Depends", "Recommends", "Suggests"] as const).map((f) => treat(f, true))).toEqual([
      "install",
      "install",
      "mention",
    ]);
    expect(treat("Recommends", false)).toBe("skip");
    expect(treat("Depends", false)).toBe("install");
  });
});
