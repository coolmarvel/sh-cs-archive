// 동적 계획법 장면 배치 시험: 모든 단계, 두 언어에서 글자가 400 폭과 칸 안에 들고, 줄이 겹치지 않는다.
import { describe, expect, it } from "vitest";
import { SCENARIOS, dpFrames, naiveCalls, type DpScenario } from "./frames";
import {
  CALC1_Y,
  CALC2_Y,
  CELL_H,
  CELL_W,
  CHIP_H,
  COLS,
  GRID_Y,
  HEAD_Y,
  LEGEND_BOX,
  MARGIN,
  PITCH,
  SCENE_TEXT,
  TOP_Y,
  VIEW_W,
  afterLabelX,
  cellRole,
  cellX,
  cellY,
  chipW,
  colMid,
  geometry,
  itemChipLabel,
  itemChipXs,
  legendPositions,
  noteX,
  rowCount,
  stackText,
  textW,
} from "./layout";

const LOCALES = ["ko", "en"] as const;
const RIGHT = VIEW_W - MARGIN;

describe("높이와 줄", () => {
  it("시나리오마다 높이: 메모 214, 표 268, 1차원 218", () => {
    expect(SCENARIOS.map((sc) => geometry(sc).viewH)).toEqual([214, 268, 218, 218]);
  });

  it("위에서 아래로 겹치지 않는다: 셈 줄, 열 번호, 표, 아래 줄, 칩, 범례", () => {
    expect(CALC1_Y - TOP_Y).toBeGreaterThanOrEqual(16);
    expect(CALC2_Y - CALC1_Y).toBeGreaterThanOrEqual(16);
    expect(HEAD_Y - CALC2_Y).toBeGreaterThanOrEqual(16);
    expect(GRID_Y - HEAD_Y).toBeGreaterThanOrEqual(6);
    for (const sc of SCENARIOS) {
      const g = geometry(sc);
      const gridBottom = cellY(rowCount(sc) - 1) + CELL_H;
      let bottom = gridBottom;
      if (g.naiveY !== null) {
        expect(g.naiveY - 11).toBeGreaterThanOrEqual(gridBottom + 4);
        expect((g.stackY as number) - g.naiveY).toBeGreaterThanOrEqual(18);
        bottom = g.stackY as number;
      }
      if (g.writerY !== null) {
        expect(g.writerY - 11).toBeGreaterThanOrEqual(gridBottom + 4);
        expect(g.itemY as number).toBeGreaterThanOrEqual(g.writerY + 4);
        bottom = (g.itemY as number) + CHIP_H;
      }
      expect(g.chipY).toBeGreaterThanOrEqual(bottom + 8);
      expect(g.legendY - LEGEND_BOX + 2).toBeGreaterThanOrEqual(g.chipY + CHIP_H + 8);
      expect(g.viewH).toBeGreaterThanOrEqual(g.legendY + 4);
    }
  });

  it("표의 칸은 열 사이와 행 사이에 틈이 있고 오른쪽 끝이 폭 안이다", () => {
    expect(PITCH - CELL_W).toBeGreaterThanOrEqual(4);
    expect(cellY(1) - (cellY(0) + CELL_H)).toBeGreaterThanOrEqual(4);
    expect(cellX(COLS - 1) + CELL_W).toBeLessThanOrEqual(RIGHT);
  });
});

describe("모든 단계의 글자가 들어간다", () => {
  for (const locale of LOCALES) {
    for (const sc of SCENARIOS) {
      it(`${locale} ${sc}`, () => {
        const t = SCENE_TEXT[locale];
        const g = geometry(sc);
        // 행 이름은 첫 칸 앞에서 4 이상 띄운다 (12px 고정폭)
        for (const label of t.rowLabels(sc))
          expect(MARGIN + textW(label, 12)).toBeLessThanOrEqual(cellX(0) - 4);
        // 열 번호와 메모 없는 부른 수
        if (sc === "memo")
          for (let c = 0; c < COLS; c++)
            expect(textW(String(naiveCalls(c)), 12)).toBeLessThanOrEqual(PITCH - 6);
        if (g.naiveY !== null)
          expect(MARGIN + textW(t.naive, 11)).toBeLessThanOrEqual(cellX(0) - 4);
        if (g.writerY !== null)
          expect(MARGIN + textW(t.writer, 11)).toBeLessThanOrEqual(colMid(0) - 8);
        // 물건 칩
        if (g.itemY !== null) {
          const xs = itemChipXs(locale);
          expect(xs[xs.length - 1] + chipW(itemChipLabel(xs.length - 1))).toBeLessThanOrEqual(
            RIGHT,
          );
        }
        // 범례
        const legend = t.legend[sc].map(([, text]) => text);
        const lx = legendPositions(legend);
        expect(
          lx[lx.length - 1] + LEGEND_BOX + 6 + textW(legend[legend.length - 1], 11),
        ).toBeLessThanOrEqual(RIGHT);
        for (const f of dpFrames(sc, locale)) {
          const s = f.state;
          // 맨 위: 문제(왼쪽)와 센 수(오른쪽, 끝 맞춤)가 8 이상 떨어진다
          expect(MARGIN + textW(t.context(sc), 13) + 8).toBeLessThanOrEqual(
            RIGHT - textW(t.counter(s), 13),
          );
          for (const line of s.calc) expect(MARGIN + textW(line, 13)).toBeLessThanOrEqual(RIGHT);
          // 칸의 값
          for (const row of s.values)
            for (const v of row)
              if (v !== null) expect(textW(String(v), 14)).toBeLessThanOrEqual(CELL_W - 8);
          if (g.stackY !== null)
            expect(afterLabelX(t.stack) + textW(stackText(s), 13)).toBeLessThanOrEqual(RIGHT);
          const chip = t.chip(s);
          if (chip) {
            expect(MARGIN + chipW(chip.label)).toBeLessThanOrEqual(RIGHT);
            if (chip.note)
              expect(noteX(chip.label) + textW(chip.note, 13)).toBeLessThanOrEqual(RIGHT);
          }
        }
      });
    }
  }
});

describe("칸의 역할과 칩", () => {
  const at = (sc: DpScenario, k: number, locale: "ko" | "en" = "ko") =>
    dpFrames(sc, locale)[k].state;

  it("기저 칸, 빈 칸, 지금 적는 칸, 읽는 칸 (메모 7단계: memo[2] 를 적음)", () => {
    const s = at("memo", 7);
    expect([0, 1, 2, 3].map((c) => cellRole(s, 0, c))).toEqual(["dep", "dep", "current", "empty"]);
    expect(cellRole(at("memo", 0), 0, 0)).toBe("base");
  });

  it("넣었다고 정한 칸은 지금 적는 칸보다 앞선다 (표 16단계)", () => {
    const s = at("table", 16);
    expect(cellRole(s, 3, 6)).toBe("chosen");
    expect(cellRole(s, 2, 6)).toBe("dep");
    expect(cellRole(s, 3, 5)).toBe("filled");
  });

  it("칩 글자: 메모 적중, 돌려줌 8, 넣음 C, 뺌 B, 고름 A, C, A 다시 넣음, dp[6] = 24", () => {
    const label = (sc: DpScenario, k: number, locale: "ko" | "en" = "ko") =>
      SCENE_TEXT[locale].chip(at(sc, k, locale));
    expect(label("memo", 10)).toEqual({ label: "메모 적중", kind: "committed", note: "" });
    expect(label("memo", 16)).toEqual({ label: "돌려줌 8", kind: "active", note: "" });
    expect(label("memo", 16, "en")?.label).toBe("returns 8");
    expect(label("table", 16)?.label).toBe("넣음 C");
    expect(label("table", 17)).toEqual({ label: "뺌 B", kind: "plain", note: "" });
    expect(label("table", 19)).toEqual({
      label: "고름 A, C",
      kind: "committed",
      note: "무게 6, 값 17",
    });
    expect(label("table", 19, "en")?.label).toBe("taken A, C");
    expect(label("up", 3)).toEqual({ label: "A 다시 넣음", kind: "waiting", note: "" });
    expect(label("up", 3, "en")?.label).toBe("A again");
    expect(label("up", 2)).toBeNull();
    expect(label("up", 13)).toEqual({
      label: "dp[6] = 24",
      kind: "error",
      note: "0/1 배낭의 답은 17",
    });
    expect(label("down", 13)).toEqual({
      label: "dp[6] = 17",
      kind: "committed",
      note: "표의 답과 같음",
    });
  });
});
