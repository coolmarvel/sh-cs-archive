import { describe, expect, it } from "vitest";
import { CODE, groupFrames, sortedOrder, EMPLOYEES } from "./frames";
import { SCENE_TEXT, SQL_LINE, stageLabel } from "./group-by-demo";
import {
  E_COLS,
  E_X,
  EXPR_Y,
  G_COLS,
  G_X,
  PANEL_X,
  R_COLS,
  R_TITLE_Y,
  R_X,
  ROW_H,
  VIEW_H,
  VIEW_W,
  resultTop,
  rowTop,
} from "./layout";

/** 글자 폭 어림: 한글은 글자 크기만큼, 나머지는 0.6 배 */
const textW = (s: string, px: number) =>
  [...s].reduce((w, c) => w + (/[ㄱ-힣]/.test(c) ? px : px * 0.6), 0);
const sum = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0);

describe("CASE-047 해시로 묶기", () => {
  it("무리는 10, 20, NULL 순서로 생기고 Park 은 10 무리에 더해진다. 결과 세 행", () => {
    const f = groupFrames("hash", "ko");
    expect(f.map((x) => stageLabel(x.state))).toEqual([
      "start | -",
      "new Kim | 10:1/300",
      "new Lee | 10:1/300 20:1/200",
      "add Park | 10:2/700 20:1/200",
      "new Choi | 10:2/700 20:1/200 NULL:1/250",
      "emit | 10:2/700 20:1/200 NULL:1/250 | result 10:2/700",
      "emit | 10:2/700 20:1/200 NULL:1/250 | result 10:2/700 20:1/200",
      "end | 10:2/700 20:1/200 NULL:1/250",
    ]);
    expect(f[4].state.verdict).toBe("miss");
    expect(f[3].state.expr).toBe("get(10)");
  });
});

describe("CASE-048 WHERE 와 HAVING", () => {
  it("Lee 는 묶기 전에 빠져 20 무리가 없고, HAVING 이 NULL 무리를 지워 결과는 10 | 2 | 700 한 행", () => {
    const f = groupFrames("having", "en");
    expect(stageLabel(f[2].state)).toBe("skip Lee | 10:1/300");
    expect(f[2].state.dropped).toEqual([1]);
    expect(f[4].state.groups.map((g) => g.key)).toEqual([10, null]);
    expect(stageLabel(f[5].state)).toBe("keep | 10:2/700 NULL:1/250 | result 10:2/700");
    expect(stageLabel(f[6].state)).toBe("drop | 10:2/700 | result 10:2/700");
    expect(f[6].state.groups[1].status).toBe("dropped");
    expect(stageLabel(f.at(-1)!.state)).toBe("end | 10:2/700");
    expect(f).toHaveLength(8);
  });
});

describe("CASE-049 정렬해서 묶기", () => {
  it("NULL 이 맨 앞. 키가 바뀔 때마다 앞 무리를 내보내 결과는 NULL, 10, 20", () => {
    expect(sortedOrder(EMPLOYEES).map((i) => EMPLOYEES[i].name)).toEqual([
      "Choi",
      "Kim",
      "Park",
      "Lee",
    ]);
    const f = groupFrames("sort", "ko");
    expect(f.map((x) => stageLabel(x.state))).toEqual([
      "start | -",
      "sort | -",
      "new Choi | NULL:1/250",
      "emit Kim | 10:1/300 | result NULL:1/250",
      "add Park | 10:2/700 | result NULL:1/250",
      "emit Lee | 20:1/200 | result NULL:1/250 10:2/700",
      "end | NULL:1/250 10:2/700 20:1/200",
    ]);
    // 누적값은 늘 하나뿐
    for (const fr of f) expect(fr.state.groups.length).toBeLessThanOrEqual(1);
  });

  it("코드 줄 번호는 코드 배열 안", () => {
    for (const sc of ["hash", "having", "sort"] as const)
      for (const fr of groupFrames(sc, "ko"))
        if (fr.line !== undefined) {
          expect(fr.line).toBeGreaterThanOrEqual(1);
          expect(fr.line).toBeLessThanOrEqual(CODE[sc].length);
        }
  });
});

describe("GROUP BY 장면 배치", () => {
  it("표 셋과 판정 칸이 겹치지 않고 그림 안에 든다", () => {
    expect(E_X + sum(E_COLS)).toBeLessThan(G_X - 8);
    expect(G_X + sum(G_COLS)).toBeLessThan(VIEW_W - 4);
    expect(rowTop(2) + ROW_H).toBeLessThan(EXPR_Y - 16);
    expect(rowTop(3) + ROW_H).toBeLessThan(R_TITLE_Y - 12);
    expect(resultTop(2) + ROW_H).toBeLessThan(VIEW_H);
    for (const s of Object.values(SQL_LINE)) expect(E_X + textW(s, 12)).toBeLessThan(VIEW_W - 4);
    // 판정 칸의 가장 긴 식과 결론이 결과 표와 그림 오른쪽 끝 사이에 든다
    const exprs = ["count 2 >= 2", "get(NULL)", "NULL -> 10", "acc == null", "300 >= 250"];
    for (const e of exprs) {
      expect(PANEL_X - textW(e, 16) / 2).toBeGreaterThan(R_X + sum(R_COLS) + 8);
      expect(PANEL_X + textW(e, 16) / 2).toBeLessThan(VIEW_W - 4);
    }
    for (const loc of ["ko", "en"] as const) {
      for (const v of Object.values(SCENE_TEXT[loc].verdict)) {
        expect(PANEL_X - textW(v, 14) / 2).toBeGreaterThan(R_X + sum(R_COLS) + 8);
        expect(PANEL_X + textW(v, 14) / 2).toBeLessThan(VIEW_W - 4);
      }
      for (const s of [SCENE_TEXT[loc].groups, SCENE_TEXT[loc].acc])
        expect(textW(s, 11)).toBeLessThan(sum(G_COLS));
    }
  });
});
