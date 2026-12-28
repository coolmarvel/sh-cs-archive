import { describe, expect, it } from "vitest";
import { PEOPLE, describe as say, lost, ordersBy, scenarios } from "./frames";

const [natural, surrogate, twice] = scenarios("ko").map((s) => s.frames.map((f) => f.state));

describe("자연 키와 대리 키 장면", () => {
  it("전화번호가 키면 손님 표만 고쳤을 때 주문 셋이 주인을 잃는다", () => {
    expect(lost(PEOPLE, ordersBy("phone"), "phone")).toEqual([]);
    expect(natural[2].lost).toEqual([1, 3, 4]);
  });

  it("주문까지 네 칸을 고쳐야 다시 맞는다", () => {
    expect(natural[3].changed).toHaveLength(4);
    expect(lost(natural[3].people, natural[3].orders!, "phone")).toEqual([]);
  });

  it("번호가 키면 전화번호 한 칸만 바뀌고 주문은 그대로다", () => {
    expect(surrogate[2].changed).toEqual(["phone-1"]);
    for (const s of surrogate) {
      expect(s.orders).toEqual(ordersBy("id"));
      expect(lost(s.people, s.orders!, "id")).toEqual([]);
    }
  });

  it("번호만 키면 같은 전화번호가 두 줄이 되고, 약속을 걸면 거절한다", () => {
    const phones = twice[2].people.map((p) => p.phone);
    expect(new Set(phones).size).toBe(phones.length - 1);
    expect(twice[3].people).toHaveLength(2);
    // 3은 지운 줄이 썼으니 거절되는 줄은 4를 받아 간다
    expect(twice[4]).toMatchObject({ unique: true, refused: 4 });
    expect(twice[4].people.at(-1)).toMatchObject({ id: 4, phone: PEOPLE[0].phone });
  });

  it("말로 옮긴 상태", () => {
    expect(say(natural[2])).toBe(
      "키는 전화번호 / 손님 표 3333 민지, 2222 준호 / 주문 표 1 1111, 2 2222, 3 1111, 4 1111 / 손님을 잃은 주문 1, 3, 4",
    );
  });
});
