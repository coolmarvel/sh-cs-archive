import { describe, expect, it } from "vitest";
import { JEJU, MIA, SEOUL } from "@/animations/update-anomalies/ledger";
import { ORDERS, describe as say, isTrue, scenarios } from "./frames";

const [city, who, no] = scenarios("ko").map((s) => s.frames.map((f) => f.state));

describe("무손실 분해 장면", () => {
  it("도시로 나누면 네 줄이 일곱 줄이 되고 셋은 없던 줄이다", () => {
    expect(city[3].joined.map((r) => [r.no, r.who.en, isTrue(r)])).toEqual([
      [1, "Mia", true],
      [1, "Una", false],
    ]);
    expect(city[4].joined).toHaveLength(7);
    expect(city[4].joined.filter((r) => !isTrue(r)).map((r) => [r.no, r.who.en])).toEqual([
      [1, "Una"],
      [3, "Una"],
      [4, "Mia"],
    ]);
    // 진짜 줄은 하나도 빠지지 않는다. 섞일 뿐이다
    for (const o of ORDERS)
      expect(city[4].joined.some((r) => r.no === o.no && r.who === o.who)).toBe(true);
  });

  it("손님으로 나누면 손님 표에서 짝이 하나뿐이라 그대로 돌아온다", () => {
    expect(who[1].right.map((r) => r.who.en)).toEqual(["Mia", "Jon", "Una"]);
    expect(who[2].look).toEqual({ left: [0], right: [0], tone: "active" });
    expect(who[3].joined.map(({ no: n, who: w, city: c }) => ({ no: n, who: w, city: c }))).toEqual(
      ORDERS,
    );
  });

  it("주문으로 나눠도 잃지는 않지만, 민지의 도시가 둘이 되는 것을 막지 못한다", () => {
    expect(no[2].joined.every(isTrue)).toBe(true);
    expect(no[2].joined).toHaveLength(4);
    const cities = no[4].joined.filter((r) => r.who === MIA).map((r) => r.city);
    expect(cities).toEqual([SEOUL, JEJU]);
  });

  it("말로 옮긴 상태", () => {
    expect(say(city[3])).toBe(
      "왼쪽 표 1 서울, 2 부산, 3 서울, 4 서울 / 오른쪽 표 민지 서울, 준호 부산, 유나 서울 / 볼 줄 1 : 1 3 / 이은 결과 1 민지 서울, 1 유나 서울 (없던 줄)",
    );
  });
});
