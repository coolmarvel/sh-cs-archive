import { describe, expect, it } from "vitest";
import { describe as say, scenarios } from "./frames";
import {
  BUSAN,
  DAEGU,
  JEJU,
  JON,
  MIA,
  SEOUL,
  SHEET,
  SUE,
  citiesOf,
  move,
  peopleOf,
} from "./ledger";

const [update, remove, split] = scenarios("ko").map((s) => s.frames.map((f) => f.state));

describe("이상 현상 장면", () => {
  it("한 줄만 고치면 도시가 둘이 되고 모두 고치면 하나다", () => {
    expect(citiesOf(SHEET, MIA)).toEqual([SEOUL]);
    expect(update[3].ask).toMatchObject({ answers: [SEOUL, JEJU], tone: "danger" });
    expect(update[4].ask).toMatchObject({ answers: [JEJU], tone: "done" });
  });

  it("주문을 지우면 준호의 도시도 사라진다", () => {
    expect(remove[1].ask).toMatchObject({ answers: [BUSAN], tone: "done" });
    expect(remove[2].rows.map((r) => r.no)).toEqual([1, 3, 4]);
    expect(remove[2].ask).toMatchObject({ answers: [], tone: "danger" });
  });

  it("주문이 없는 손님은 빈 번호로는 못 적고, 가짜 번호로 적으면 셈이 틀린다", () => {
    expect(remove[4].rows.at(-1)).toMatchObject({ no: null, who: SUE });
    expect(remove[4]).toMatchObject({ refused: 5, ask: { answers: [{ en: "3" }], tone: "done" } });
    expect(remove[5].rows.at(-1)).toMatchObject({ no: 0 });
    expect(remove[5].ask).toMatchObject({ answers: [{ ko: "4건", en: "4" }], tone: "danger" });
  });

  it("나누면 손님마다 한 줄이고, 다시 이으면 원래 장부다", () => {
    const people = split[1].people!;
    expect(people.map((p) => p.who)).toEqual([MIA, JON]);
    for (const r of SHEET) expect(people.find((p) => p.who === r.who)?.city).toBe(r.city);
    expect(peopleOf(move(SHEET, JEJU, (r) => r.id === 4))).toHaveLength(3);
  });

  it("나눈 뒤에는 한 칸만 고치고, 주문을 지워도 손님이 남고, 주문 없이도 적는다", () => {
    expect(citiesOf(split[2].people!, MIA)).toEqual([JEJU]);
    expect(split[3].rows.some((r) => r.who === JON)).toBe(false);
    expect(split[3].people!.some((p) => p.who === JON)).toBe(true);
    expect(split[4].people!.at(-1)).toEqual({ who: SUE, city: DAEGU });
    expect(split[4].rows.some((r) => r.who === SUE)).toBe(false);
  });

  it("말로 옮긴 상태", () => {
    expect(say(remove[2])).toBe(
      "장부 1 펜 민지 서울, 3 가방 민지 서울, 4 펜 민지 서울 / 지운 줄 2 / 준호의 도시는? 없음",
    );
  });
});
