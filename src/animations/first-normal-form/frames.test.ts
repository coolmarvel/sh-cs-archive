import { describe, expect, it } from "vitest";
import { CUP, PEN } from "@/animations/update-anomalies/ledger";
import {
  BASKETS,
  LOOKALIKE,
  add,
  describe as say,
  findInColumns,
  findRow,
  findText,
  scenarios,
} from "./frames";

const [joined, columns, rows] = scenarios("ko").map((s) => s.frames.map((f) => f.state));
const texts = (s: (typeof joined)[number]) => s.answers.map((a) => a.text);

describe("첫째 정규형 장면", () => {
  it("이어 적은 글에서 글자로 찾으면 두 언어 모두 다른 상품이 걸린다", () => {
    for (const lang of ["ko", "en"] as const) {
      expect(LOOKALIKE[lang]).toContain(PEN[lang]);
      expect(findText(BASKETS, PEN, lang)).toEqual([1, 2, 3]);
    }
    expect(findRow(BASKETS, PEN)).toEqual([1, 3]);
    expect(joined[2].answers.filter((a) => a.tone === "danger").map((a) => a.text)).toEqual(["2"]);
  });

  it("열을 늘리면 두 열만 묻던 질의가 새 열의 값을 놓친다", () => {
    const more = add(BASKETS, 3, CUP);
    expect(findInColumns(BASKETS, CUP, 2)).toEqual([1]);
    expect(findInColumns(more, CUP, 2)).toEqual([1]);
    expect(findInColumns(more, CUP, 3)).toEqual([1, 3]);
    expect(columns.map((s) => s.width)).toEqual([2, 2, 3, 3]);
    expect(columns[3].tones).toMatchObject({ "col-3-2": "danger" });
  });

  it("줄을 늘리면 찾기, 더하기, 빼기가 맞다", () => {
    expect(texts(rows[2])).toEqual(["1", "3"]);
    expect(texts(rows[3])).toEqual(["1", "3"]);
    expect(texts(rows[4])).toEqual(["3"]);
    expect(texts(rows[5])).toEqual(["3"]);
  });

  it("말로 옮긴 상태", () => {
    expect(say(rows[4])).toBe(
      "여러 줄에 1 펜 | 2 볼펜 | 3 가방 | 3 펜 | 3 컵 / 지운 줄 하나 / 컵이 든 주문은? 3",
    );
  });
});
