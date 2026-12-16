// TCP 흐름 제어와 혼잡 제어 장면 배치 검사 (NET-014, ADR-0008): 두 배치, 두 언어, 모든 시나리오와 단계에서 글자, 칩, 조각이 제자리에 드는지.
import { describe, expect, it } from "vitest";
import { LOCALES } from "@/lib/i18n/config";
import { COLS, SCENARIOS, tcpFrames } from "./frames";
import {
  CELL_H,
  CHIP_H,
  PKT_H,
  TF_SCENE_TEXT,
  ackLabel,
  bracket,
  chartLegend,
  chipPlaces,
  geometry,
  legendPlaces,
  pktLabel,
  plotPoint,
  rowPlaces,
  textW,
  timeLabel,
  valueFields,
  valuePlaces,
  windowLabelX,
} from "./layout";

const cases = SCENARIOS.flatMap((sc) =>
  [false, true].flatMap((narrow) =>
    LOCALES.map((locale) => ({
      sc,
      narrow,
      locale,
      states: tcpFrames(sc, locale).map((f) => f.state),
      g: geometry(sc, narrow, locale),
    })),
  ),
);
const each = cases.map((c) => [`${c.sc} ${c.narrow ? "좁게" : "넓게"} ${c.locale}`, c] as const);
const inside = (
  b: { x: number; y: number; w: number; h: number },
  x0: number,
  y0: number,
  x1: number,
  y1: number,
) => {
  expect(x0).toBeGreaterThanOrEqual(b.x + 4);
  expect(x1).toBeLessThanOrEqual(b.x + b.w - 4);
  expect(y0).toBeGreaterThanOrEqual(b.y + 2);
  expect(y1).toBeLessThanOrEqual(b.y + b.h - 2);
};

describe("TCP 흐름 제어 장면 배치", () => {
  it.each(each)("%s: 상자가 차례로 겹치지 않고 장면 안에 든다", (_, c) => {
    const { g } = c;
    const boxes = [g.sender, g.wire, g.receiver, g.chart, g.values];
    for (let i = 1; i < boxes.length; i++)
      expect(boxes[i].y).toBeGreaterThanOrEqual(boxes[i - 1].y + boxes[i - 1].h + 8);
    for (const b of boxes) {
      expect(b.x).toBe(8);
      expect(b.x + b.w).toBeLessThanOrEqual(g.w - 8);
    }
    expect(g.values.y + g.values.h).toBeLessThanOrEqual(g.h - 8);
    expect(g.chipY + CHIP_H).toBeLessThanOrEqual(g.sender.y - 4);
  });

  it.each(each)("%s: 사건 칩이 시각 글자 뒤에서 장면 폭 안에 든다", (_, c) => {
    const { g } = c;
    for (const s of c.states) {
      expect(12 + textW(timeLabel(s), 12) + 8).toBeLessThanOrEqual(g.chipX);
      const places = chipPlaces(s, g, c.locale);
      for (const p of places) expect(p.x + p.w).toBeLessThanOrEqual(g.w - 8);
    }
  });

  it.each(each)(
    "%s: 조각 띠의 칸과 번호가 상자 안에 들고, 넓은 배치의 이름은 첫 칸 앞에서 끝난다",
    (_, c) => {
      const { g } = c;
      const t = TF_SCENE_TEXT[c.locale];
      inside(g.sender, g.cellX(0), g.sendY, g.cellX(COLS - 1) + g.cellW, g.sendY + CELL_H);
      inside(g.receiver, g.cellX(0), g.recvY, g.cellX(COLS - 1) + g.cellW, g.recvY + CELL_H);
      if (!g.narrow) {
        expect(g.senderTitle.x + textW(t.sender, 11)).toBeLessThan(g.cellX(0) - 4);
        expect(g.receiverTitle.x + textW(t.receiver, 11)).toBeLessThan(g.cellX(0) - 4);
      } else {
        expect(g.senderTitle.y).toBeLessThan(g.sendY - 4);
        expect(g.receiverTitle.y).toBeLessThan(g.recvY - 4);
      }
      // 좁은 배치는 띠가 왼쪽 끝에서 시작해 빈 절반이 없다
      if (g.narrow) expect(g.cellX(0)).toBeLessThanOrEqual(g.sender.x + 12);
      for (const s of c.states) {
        const top = s.base + COLS - 1;
        expect(textW(String(top), 12) + 4).toBeLessThanOrEqual(g.cellW);
      }
    },
  );

  it.each(each)("%s: 창 괄호와 식이 띠 아래에서 상자 안에 든다", (_, c) => {
    const { g } = c;
    for (const s of c.states) {
      const b = bracket(s, g);
      expect(b.x0).toBeGreaterThanOrEqual(g.cellX(0));
      expect(b.x1).toBeLessThanOrEqual(g.cellX(COLS - 1) + g.cellW);
      const label = TF_SCENE_TEXT[c.locale].window(s);
      const x = windowLabelX(s, g, c.locale);
      inside(g.sender, x, g.windowY - 11, x + textW(label, 11), g.windowY + 3);
      expect(g.bracketY).toBeGreaterThan(g.sendY + CELL_H);
      expect(g.windowY - 11).toBeGreaterThan(g.bracketY + 2);
    }
  });

  it.each(each)("%s: 범례가 한 줄로 상자 안에 든다", (_, c) => {
    const { g } = c;
    const t = TF_SCENE_TEXT[c.locale];
    for (const [items, box, y] of [
      [t.sendLegend, g.sender, g.senderLegendY],
      [t.recvLegend, g.receiver, g.receiverLegendY],
    ] as const) {
      const p = legendPlaces(items, box.x + 10);
      inside(box, p[0].box, y - 11, p[p.length - 1].end, y + 3);
    }
  });

  it.each(each)("%s: 선 상자의 조각과 ACK 가 이름 뒤에서 상자 안에 든다", (_, c) => {
    const { g } = c;
    const t = TF_SCENE_TEXT[c.locale];
    expect(g.wireLabelX + Math.max(textW(t.sent, 11), textW(t.acks, 11))).toBeLessThan(g.pktX - 4);
    for (const s of c.states) {
      for (const [labels, y] of [
        [s.sent.map(pktLabel), g.dataY],
        [s.acks.map((a) => ackLabel(a, c.sc)), g.ackY],
      ] as const) {
        const p = rowPlaces([...labels], g);
        if (p.length) inside(g.wire, p[0].x, y, p[p.length - 1].x + p[p.length - 1].w, y + PKT_H);
      }
    }
    expect(g.ackY).toBeGreaterThanOrEqual(g.dataY + PKT_H + 4);
  });

  it.each(each)("%s: 받는 버퍼 줄의 칸과 글자가 상자 안에 든다", (_, c) => {
    const { g } = c;
    if (g.bufY === null) return;
    const t = TF_SCENE_TEXT[c.locale];
    expect(g.receiver.x + 10 + textW(t.buffer, 11)).toBeLessThan(g.slotX(0) - 4);
    const end =
      g.bufTextX +
      textW(t.appRead, 11) +
      8 +
      textW("5", 12) +
      16 +
      textW(t.free, 11) +
      8 +
      textW("4", 12);
    inside(g.receiver, g.slotX(0), g.bufY, end, g.bufY + CELL_H);
    expect(g.bufY).toBeGreaterThanOrEqual(g.recvY + CELL_H + 4);
  });

  it.each(each)("%s: 그래프 점이 그림판 안에 들고 범례가 제목과 닿지 않는다", (_, c) => {
    const { g } = c;
    const last = c.states[c.states.length - 1];
    for (const [i, p] of last.history.entries())
      for (const v of [p.cwnd, p.ssthresh, p.rwnd]) {
        const pt = plotPoint(g, i, v);
        if (!pt) continue;
        expect(pt.x).toBeGreaterThanOrEqual(g.plot.x);
        expect(pt.x).toBeLessThanOrEqual(g.plot.x + g.plot.w);
        expect(pt.y).toBeGreaterThanOrEqual(g.plot.y);
        expect(pt.y).toBeLessThanOrEqual(g.plot.y + g.plot.h);
        expect(v).toBeLessThanOrEqual(g.yMax);
      }
    expect(c.states).toHaveLength(g.frameCount);
    const legend = chartLegend(g);
    expect(g.chart.x + 10 + textW(TF_SCENE_TEXT[c.locale].perStep, 11)).toBeLessThan(
      legend[0].line - 8,
    );
    expect(legend[legend.length - 1].end).toBeLessThanOrEqual(g.chart.x + g.chart.w - 8);
    expect(g.plot.y + g.plot.h + 16).toBeLessThanOrEqual(g.chart.y + g.chart.h - 2);
    expect(g.plot.x - 6 - textW(String(g.yMax), 11)).toBeGreaterThanOrEqual(g.chart.x + 4);
  });

  it.each(each)("%s: 값 띠의 이름과 값이 8 이상 떨어지고 띠 안에 든다", (_, c) => {
    const { g } = c;
    for (const s of c.states) {
      const fields = valueFields(s, c.locale);
      const p = valuePlaces(fields, g);
      fields.forEach((f, i) => {
        expect(p[i].vx - (p[i].lx + textW(f.label, 11))).toBeGreaterThanOrEqual(8 - 1e-9);
        inside(g.values, p[i].lx, p[i].y - 13, p[i].end, p[i].y + 4);
        if (i > 0 && p[i].y === p[i - 1].y)
          expect(p[i].lx).toBeGreaterThanOrEqual(p[i - 1].end + 12);
      });
    }
  });

  it("두 배치의 장면 높이는 시나리오마다 단계와 무관하게 하나다", () => {
    for (const sc of SCENARIOS)
      for (const narrow of [false, true]) {
        const hs = LOCALES.map((l) => geometry(sc, narrow, l).h);
        expect(new Set(hs).size).toBe(1);
      }
    expect(geometry("flow", false, "ko").w).toBe(640);
    expect(geometry("flow", true, "ko").w).toBe(400);
  });
});
