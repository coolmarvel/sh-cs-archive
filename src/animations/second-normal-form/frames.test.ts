import { describe, expect, it } from "vitest";
import { BAG, CUP, MIA, PEN, SEOUL } from "@/animations/update-anomalies/ledger";
import { describe as say, partsOf, scenarios } from "./frames";
import { LINES, joinAll, project, repeats, secondOf, sheetOf, thirdOf } from "./lines";

const [part, out, numbered] = scenarios("ko").map((s) => s.frames.map((f) => f.state));

describe("장부와 나눈 표", () => {
  it("주문과 상품이 키이고, 주문만으로는 개수가 정해지지 않는다", () => {
    expect(project(LINES, ["no", "item"])).toHaveLength(LINES.length);
    expect(LINES.filter((l) => l.no === 1).map((l) => l.qty)).toEqual([2, 1]);
    for (const no of [1, 2, 3])
      expect(project(LINES, ["no", "who", "city"]).filter((l) => l.no === no)).toHaveLength(1);
  });

  it("또 적은 칸은 장부에 셋, 둘로 나누면 하나, 셋으로 나누면 없다", () => {
    const count = (x: "no" | "who", y: "who" | "city", rows = LINES) => repeats(rows, x, y);
    expect([...count("no", "who"), ...count("who", "city")]).toEqual(["who-2", "city-2", "city-4"]);
    const orders = secondOf(LINES)[1].rows;
    expect([...count("no", "who", orders), ...count("who", "city", orders)]).toEqual(["city-4"]);
    const [, short, people] = thirdOf(LINES);
    expect(count("no", "who", short.rows)).toEqual([]);
    expect(count("who", "city", people.rows)).toEqual([]);
  });

  it("다시 이으면 처음의 장부다", () => {
    const plain = LINES.map((l) => ({ ...l, id: undefined })).map((l) => ({ ...l }));
    for (const parts of [sheetOf(LINES), secondOf(LINES), thirdOf(LINES)]) {
      const joined = joinAll(parts).map((r) => ({ ...r, id: undefined }));
      expect(joined).toHaveLength(4);
      expect(joined).toEqual(expect.arrayContaining(plain));
    }
  });
});

describe("제2정규형 장면", () => {
  it("1번 주문의 손님과 도시만 또 적은 것으로 칠한다", () => {
    expect(part[3].tones).toEqual({ "who-2": "danger", "city-2": "danger" });
    expect(part.at(-1)!.verdict).toBe(false);
  });

  it("상품을 더해도 주문 표는 그대로다", () => {
    const [items, orders] = partsOf(out[3]);
    expect(items.rows.at(-1)).toMatchObject({ no: 1, item: BAG });
    expect(items.rows).toHaveLength(5);
    expect(orders.rows).toHaveLength(3);
    expect(out[2].verdict).toBe(true);
    expect(out[4].tones).toEqual({ "city-4": "danger" });
    expect(orders.rows.filter((r) => r.who === MIA).map((r) => r.city)).toEqual([SEOUL, SEOUL]);
  });

  it("번호를 더해도 또 적은 칸은 그대로다", () => {
    expect(numbered[2].tones).toEqual(part[3].tones);
    expect(partsOf(numbered[0])[0].keys).toEqual(["id"]);
    expect(partsOf(numbered[3])[0].keys).toEqual(["id", "no", "item"]);
    expect(numbered.at(-1)!.verdict).toBe(false);
  });

  it("말로 옮긴 상태", () => {
    expect(LINES.slice(0, 2).map((l) => l.item)).toEqual([PEN, CUP]);
    expect(say(out[2])).toContain(
      "주문 상품 표 1 펜 2, 1 컵 1, 2 펜 5, 3 가방 1 / 주문 표 1 민지 서울, 2 준호 부산, 3 민지 서울",
    );
  });
});
