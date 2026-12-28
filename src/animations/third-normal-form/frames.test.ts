import { describe, expect, it } from "vitest";
import { JEJU, MIA } from "@/animations/update-anomalies/ledger";
import { LINES, joinAll } from "@/animations/second-normal-form/lines";
import { copiesOf, describe as say, partsOf, scenarios } from "./frames";

const [by, out, steps] = scenarios("ko").map((s) => s.frames.map((f) => f.state));

describe("제3정규형 장면", () => {
  it("주문 표에서 또 적은 칸은 3번 주문의 도시 하나다", () => {
    expect(copiesOf(partsOf(by[0]))).toEqual(["city-4"]);
    expect(LINES.find((l) => l.id === 4)).toMatchObject({ no: 3, who: MIA });
    expect(by.at(-1)).toMatchObject({ verdict: false, tones: { "city-4": "danger" } });
  });

  it("나누면 민지의 도시는 한 칸이라, 거기만 고쳐도 모두 맞다", () => {
    const [orders, people] = partsOf(out[3]);
    expect(people.rows.map((r) => r.city)).toContain(JEJU);
    expect(people.rows.filter((r) => r.who === MIA)).toHaveLength(1);
    expect(orders.rows.filter((r) => r.who === MIA)).toHaveLength(2);
    expect(copiesOf([orders, people])).toEqual([]);
    expect(out[2].verdict).toBe(true);
  });

  it("또 적은 칸은 셋, 하나, 없음으로 줄고 다시 이으면 네 줄이다", () => {
    expect(steps.map((s) => s.copies)).toEqual([3, 1, 0, null]);
    const joined = joinAll(partsOf(steps[2]));
    expect(joined).toHaveLength(LINES.length);
    for (const l of LINES)
      expect(joined).toContainEqual({
        no: l.no,
        item: l.item,
        qty: l.qty,
        who: l.who,
        city: l.city,
      });
  });

  it("말로 옮긴 상태", () => {
    expect(say(steps[2])).toBe(
      "주문 상품 표 1 펜 2, 1 컵 1, 2 펜 5, 3 가방 1 / 주문 표 1 민지, 2 준호, 3 민지 / 손님 표 민지 서울, 준호 부산 / 또 적은 칸 0",
    );
  });
});
