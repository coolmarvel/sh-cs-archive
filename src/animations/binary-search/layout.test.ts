// 이진 탐색 장면의 배치 검사 (ADR-0008 과 같은 글자 폭 어림). 모든 시나리오, 두 언어, 모든 단계를 돈다.
import { describe, expect, it } from "vitest";
import { REL_TEXT, SCENARIOS, calcText, callText, searchFrames, type Rel } from "./frames";
import {
  BRACKET_LEG,
  BRACKET_Y,
  CALC_Y,
  CALL_Y,
  CELL_H,
  CELL_W,
  CELL_Y,
  CHIP_H,
  CHIP_Y,
  INDEX_Y,
  LEFT_Y,
  LEGEND_BOX,
  LEGEND_Y,
  MARGIN,
  NOTE_Y,
  PITCH,
  POINTER_Y,
  REL_Y,
  SCENE_TEXT,
  SLOTS,
  VIEW_H,
  VIEW_W,
  cellX,
  chipW,
  gapX,
  leftValueX,
  legendPositions,
  noteX,
  slotMid,
  textW,
} from "./layout";
import { bracketSpan, pointers, resultNote } from "./binary-search-demo";

const RIGHT = VIEW_W - MARGIN;
const all = SCENARIOS.flatMap((sc) =>
  (["ko", "en"] as const).map((locale) => ({ sc, locale, frames: searchFrames(sc, locale) })),
);

describe("이진 탐색 장면 배치", () => {
  it("칸 16자리(15칸 + 끝 자리)가 그림 안에 들어간다", () => {
    expect(cellX(0)).toBeGreaterThanOrEqual(MARGIN);
    expect(cellX(SLOTS - 1) + CELL_W).toBeLessThanOrEqual(RIGHT);
    expect(gapX(SLOTS)).toBeLessThanOrEqual(VIEW_W);
  });

  it("값, 인덱스, 견줌 기호, 포인터 이름이 한 칸 폭 안이다", () => {
    for (const { frames } of all)
      for (const v of frames[0].state.a)
        expect(textW(String(v), 14)).toBeLessThanOrEqual(CELL_W - 4);
    expect(textW(String(SLOTS - 1), 11)).toBeLessThanOrEqual(PITCH - 4);
    for (const r of Object.keys(REL_TEXT) as Rel[])
      expect(textW(REL_TEXT[r], 11)).toBeLessThanOrEqual(PITCH - 4);
    for (const name of ["lo", "mid", "hi"]) expect(textW(name, 13)).toBeLessThanOrEqual(PITCH);
  });

  it("줄들이 위에서 아래로 겹치지 않는다", () => {
    expect(CALL_Y - 13).toBeGreaterThanOrEqual(0);
    expect(CALC_Y - 13).toBeGreaterThan(CALL_Y + 3);
    expect(BRACKET_Y).toBeGreaterThan(CALC_Y + 4);
    expect(CELL_Y).toBeGreaterThan(BRACKET_Y + BRACKET_LEG);
    // 경계선은 칸 아래로 6 내려오지만 칸 사이 틈에 있어 칸 가운데의 기호와 가로로 떨어져 있다
    expect(REL_Y - 11).toBeGreaterThan(CELL_Y + CELL_H + 2);
    expect(textW("<=", 11) / 2).toBeLessThan(PITCH / 2 - 2);
    expect(INDEX_Y - 11).toBeGreaterThan(REL_Y + 2);
    expect(POINTER_Y.lo - 13).toBeGreaterThan(INDEX_Y + 2);
    expect(POINTER_Y.mid - 13).toBeGreaterThan(POINTER_Y.lo + 2);
    expect(POINTER_Y.hi - 13).toBeGreaterThan(POINTER_Y.mid + 2);
    expect(LEFT_Y - 13).toBeGreaterThan(POINTER_Y.hi + 3);
    expect(CHIP_Y).toBeGreaterThan(LEFT_Y + 3);
    expect(LEGEND_Y - LEGEND_BOX).toBeGreaterThan(CHIP_Y + CHIP_H + 4);
    expect(NOTE_Y - 11).toBeGreaterThan(LEGEND_Y + 2);
    expect(VIEW_H).toBeGreaterThanOrEqual(NOTE_Y + 4);
  });

  it("단계마다 글자 줄이 그림 폭 안이고 맨 위 두 글자가 겹치지 않는다", () => {
    for (const { locale, frames } of all) {
      const t = SCENE_TEXT[locale];
      for (const { state: s } of frames) {
        const call = MARGIN + textW(callText(s), 13);
        expect(call + 12).toBeLessThanOrEqual(RIGHT - textW(t.probes(s.probes), 13));
        expect(MARGIN + textW(calcText(s), 13)).toBeLessThanOrEqual(RIGHT);
        expect(leftValueX(locale) + textW(s.left.join(" -> "), 13)).toBeLessThanOrEqual(RIGHT);
        if (s.result !== null) {
          const label = t.returns(s.result);
          expect(MARGIN + chipW(label)).toBeLessThanOrEqual(RIGHT);
          expect(noteX(label) + textW(resultNote(s, locale), 13)).toBeLessThanOrEqual(RIGHT);
        }
        const span = bracketSpan(s);
        if (span) {
          expect(span[0]).toBeGreaterThanOrEqual(MARGIN);
          expect(span[1]).toBeLessThanOrEqual(RIGHT);
        }
        for (const [name, i] of pointers(s)) {
          const half = textW(name, 13) / 2;
          expect(slotMid(i) - half).toBeGreaterThanOrEqual(0);
          expect(slotMid(i) + half).toBeLessThanOrEqual(VIEW_W);
        }
      }
    }
  });

  it("남은 후보 이름표와 값 사이가 8 이상 띈다", () => {
    for (const locale of ["ko", "en"] as const)
      expect(
        leftValueX(locale) - (MARGIN + textW(SCENE_TEXT[locale].left, 11)),
      ).toBeGreaterThanOrEqual(8);
  });

  it("범례와 아래 메모가 한 줄 폭 안이다", () => {
    for (const locale of ["ko", "en"] as const) {
      const t = SCENE_TEXT[locale];
      const xs = legendPositions(t.legend.map(([, text]) => text));
      const k = t.legend.length - 1;
      expect(xs[k] + LEGEND_BOX + 6 + textW(t.legend[k][1], 11)).toBeLessThanOrEqual(RIGHT);
      expect(MARGIN + textW(t.note, 11)).toBeLessThanOrEqual(RIGHT);
    }
  });

  it("돌려준 값 메모: 없는 키는 넣을 자리, 같은 값은 칸 범위, upperBound 는 개수", () => {
    const end = (sc: (typeof SCENARIOS)[number], locale: "ko" | "en") =>
      resultNote(searchFrames(sc, locale).at(-1)!.state, locale);
    expect(end("missing", "ko")).toBe("넣을 자리 9");
    expect(end("dup", "ko")).toBe("5 는 1 ~ 5 칸");
    expect(end("upper", "ko")).toBe("개수 6 - 1 = 5");
    expect(end("found", "ko")).toBe("");
    expect(end("lower", "en")).toBe("");
    expect(end("missing", "en")).toBe("insertion point 9");
  });
});
