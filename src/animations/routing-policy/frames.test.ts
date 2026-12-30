import { describe as group, expect, it } from "vitest";
import { MINE, ROUTES, THEIRS, choose, scenarios, tellTo } from "./frames";

const [money, tell] = scenarios("ko").map(({ frames }) => frames.map(({ state }) => state));

group("정책", () => {
  it("값을 번호 수보다 먼저 보고, 끊기면 다음 값으로 간다", () => {
    expect(money.map((s) => s.picked).filter(Boolean)).toEqual(["customer", "peer", "provider"]);
    expect(choose(Object.values(ROUTES)).path).toHaveLength(3);
    expect(choose(Object.values(ROUTES).map((r) => ({ ...r, value: 100 }))).path).toHaveLength(2);
  });

  it("고객에게서 배운 길만 모두에게 알린다", () => {
    expect(tellTo("customer")).toEqual(["provider", "peer"]);
    expect([tellTo("peer"), tellTo("provider")]).toEqual([["customer"], ["customer"]]);
    expect(tell.filter((s) => s.leak)).toHaveLength(1);
  });

  it("나와 주인은 저마다 골라 가는 길과 오는 길이 다르다", () => {
    expect(choose(MINE).path).toEqual([64503, 64505, 64504]);
    expect(choose(THEIRS).path).toEqual([64502, 64501]);
  });
});
