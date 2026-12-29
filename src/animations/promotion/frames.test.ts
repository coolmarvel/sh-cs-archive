import { describe, expect, it } from "vitest";
import { describe as say, scenarios } from "./frames";
import { Two } from "./two";

const [failover, both, swap] = scenarios("ko").map((s) => s.frames.map((f) => f.state));
const orders = (states: typeof failover, i: number) =>
  states.map((s) => s.servers[i].orders.map((o) => o.id).join(""));

describe("승격 장면", () => {
  it("건너가지 못한 주문은 새 주 서버에 없다", () => {
    expect(orders(failover, 1)).toEqual(["12", "12", "12", "12", "124", "124"]);
    expect(failover[5].servers[0].orders[2]).toEqual({ id: 3, look: "lost" });
    expect(failover.map((s) => s.apps[0].ok)).toEqual([true, true, false, false, true, true]);
  });

  it("옛 주 서버가 돌아오면 둘 다 쓰기를 받아 서로 달라진다", () => {
    expect(orders(both, 0)).toEqual(["123", "123", "1235", "1235", "1235"]);
    expect(orders(both, 1)).toEqual(["12", "12", "124", "124", "124"]);
    expect(both.map((s) => s.apps.map((a) => a.ok))).toEqual([
      [false, true],
      [true, true],
      [true, true],
      [true, true],
      [true, true],
    ]);
    expect(both[4].apps.map((a) => a.to)).toEqual([1, 1]);
  });

  it("새 주 서버에 없는 주문은 처음부터 끝까지 빨강이다", () => {
    const third = both.map((s) => s.servers[0].orders.find((o) => o.id === 3)?.look);
    expect(third).toEqual(["lost", "lost", "lost", "lost", "lost"]);
    const fourth = both.map((s) => s.servers[1].orders.find((o) => o.id === 4)?.look);
    expect(fourth).toEqual([undefined, undefined, "one", "lost", "lost"]);
  });

  it("주 서버부터 끄면 잃는 주문이 없고, 옛 주 서버가 이어 받는다", () => {
    expect(orders(swap, 0)).toEqual(["123", "123", "123", "123", "1234"]);
    expect(orders(swap, 1)).toEqual(["12", "123", "123", "1234", "1234"]);
    expect(swap[4].servers[0]).toMatchObject({ name: "newStandby", on: true });
    expect(swap.map((s) => [s.servers[0].on, s.servers[0].closing])).toEqual([
      [true, false],
      [true, true],
      [false, false],
      [false, false],
      [true, false],
    ]);
    expect(swap.map((s) => s.apps[0].ok)).toEqual([true, false, false, true, true]);
  });

  it("대기 서버와 꺼진 서버는 쓰기를 받지 않고, 갈라진 로그는 잇지 못한다", () => {
    const t = new Two([1]);
    expect(() => t.order(1, 2)).toThrow();
    t.order(0, 2).promote(1).order(1, 3);
    expect(() => t.follow(1, 0)).toThrow("갈라져");
    expect(() => t.power(0, false).order(0, 4)).toThrow();
  });

  it("말로 옮긴 상태", () => {
    expect(say(failover[2])).toContain("주 서버(꺼짐) 주문 1 2 3(여기에만)");
    expect(say(both[3])).toContain("앱 1은 옛 주 서버를 봄 / 앱 2는 새 주 서버를 봄");
    expect(say(swap[1])).toContain("주 서버(끄는 중) 주문 1 2 3");
  });
});
