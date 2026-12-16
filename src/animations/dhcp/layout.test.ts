import { describe, expect, it } from "vitest";
import { SCENARIOS, dhcpFrames, receivers } from "./frames";
import {
  CHIP_H,
  FIELD_H,
  PAD,
  ROW_H,
  SCENE_TEXT,
  arrowLines,
  barX,
  chipW,
  clientName,
  clientRows,
  fieldRows,
  geometry,
  hostName,
  hostSub,
  labelX,
  msgLabel,
  msgTitle,
  tableRows,
  textW,
  timerCells,
  type Box,
} from "./layout";

const LOCALES = ["ko", "en"] as const;
const each = (
  f: (
    g: ReturnType<typeof geometry>,
    s: ReturnType<typeof dhcpFrames>[number]["state"],
    locale: "ko" | "en",
  ) => void,
) => {
  for (const sc of SCENARIOS)
    for (const narrow of [false, true])
      for (const locale of LOCALES)
        for (const { state } of dhcpFrames(sc, locale)) f(geometry(sc, narrow), state, locale);
};
const overlap = (a: Box, b: Box) =>
  a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

describe("DHCP 장면 배치", () => {
  it("상자들이 겹치지 않고 장면 안에 있으며 세로줄은 상자 위에서 끝난다", () => {
    for (const sc of SCENARIOS)
      for (const narrow of [false, true]) {
        const g = geometry(sc, narrow);
        const boxes = [g.msg, g.client, ...g.tables];
        for (const b of boxes) {
          expect(b.x).toBeGreaterThanOrEqual(0);
          expect(b.x + b.w).toBeLessThanOrEqual(g.w);
          expect(b.y).toBeGreaterThan(g.laneBottom);
          expect(b.y + b.h).toBeLessThan(g.h);
        }
        boxes.forEach((a, i) =>
          boxes.slice(i + 1).forEach((b) => expect(overlap(a, b)).toBe(false)),
        );
        expect(g.w).toBe(narrow ? 400 : 640);
      }
  });
  it("세로줄 이름과 주소가 서로, 장면 가장자리와 겹치지 않는다", () => {
    each((g, s, locale) => {
      for (const text of [
        (h: (typeof g.hosts)[number]) => textW(hostName(h, s.scenario, locale), 12),
        (h: (typeof g.hosts)[number]) => textW(hostSub(h, s, locale), 11),
      ]) {
        let right = 0;
        for (const h of g.hosts) {
          const half = text(h) / 2;
          expect(g.laneX[h] - half).toBeGreaterThan(right + 4);
          right = g.laneX[h] + half;
        }
        expect(right).toBeLessThan(g.w);
      }
    });
  });
  it("화살표 글자가 이웃 세로줄을 넘지 않고, 시각 글자가 첫 세로줄에 닿지 않는다", () => {
    each((g, s, locale) => {
      for (const { msg, t } of s.log) {
        const to = receivers(msg, s.servers);
        const text = msgLabel(msg, locale);
        const x = labelX(msg.from, to, text, g);
        const half = textW(text, 11) / 2;
        for (const h of g.hosts)
          expect(g.laneX[h] <= x - half || g.laneX[h] >= x + half).toBe(true);
        expect(g.timeX + textW(SCENE_TEXT[locale].sec(t), 11)).toBeLessThan(g.laneX.C - 4);
        const ends = arrowLines(msg.from, to, g);
        expect(ends.length).toBe(msg.kind === "NAK" ? 2 : 1);
      }
    });
  });
  it("메시지 상자: 제목과 값이 상자 안에, 이름이 값 칸을 침범하지 않는다", () => {
    each((g, s, locale) => {
      const m = s.current;
      const right = g.msg.x + g.msg.w - PAD;
      const title = m ? msgTitle(m, s.scenario, locale) : SCENE_TEXT[locale].noMsg;
      expect(g.msg.x + PAD + textW(title, 12)).toBeLessThanOrEqual(right);
      if (!m) return;
      const rows = fieldRows(m, locale);
      expect(41 + (rows.length - 1) * FIELD_H + 4).toBeLessThan(g.msg.h);
      for (const [label, value] of rows) {
        expect(g.msg.x + PAD + textW(label, 11)).toBeLessThan(g.fieldX);
        expect(g.fieldX + textW(value, 11)).toBeLessThanOrEqual(right);
      }
    });
  });
  it("클라이언트 상자: 칩과 지금 시각, 줄, 막대, 세 시각이 겹치지 않는다", () => {
    each((g, s, locale) => {
      const b = g.client;
      const right = b.x + b.w - PAD;
      const chipEnd =
        b.x +
        PAD +
        Math.ceil(textW(clientName(s.scenario, locale), 12)) +
        10 +
        chipW(s.client.state);
      expect(chipEnd).toBeLessThan(right - textW(SCENE_TEXT[locale].now(s.now), 11));
      const rows = clientRows(s, locale);
      for (const r of rows) {
        expect(b.x + PAD + textW(r.label, 11)).toBeLessThan(g.clientX - 3);
        expect(g.clientX + textW(r.value, 11) + 3).toBeLessThanOrEqual(right);
      }
      const lastRow = b.y + 44 + (rows.length - 1) * ROW_H;
      expect(lastRow + 4).toBeLessThan(g.bar.y - 4 - 11 * 0.8);
      expect(b.y + 6 + CHIP_H).toBeLessThan(b.y + 44 - 12);
      const cells = timerCells(s, locale);
      cells.forEach((c, i) => {
        const end = g.timerX[i] + textW(c.text, 11) + 3;
        expect(end).toBeLessThanOrEqual(i < 2 ? g.timerX[i + 1] - 3 : right + 3);
      });
      expect(g.bar.y + g.bar.h + 18 + 4).toBeLessThan(b.y + b.h);
      if (s.client.lease) {
        const { t2, end } = s.client.lease;
        expect(barX(s, end, g)).toBeCloseTo(g.bar.x + g.bar.w);
        expect(barX(s, t2, g) + 7).toBeLessThan(
          g.bar.x + g.bar.w - textW(SCENE_TEXT[locale].client.end, 11),
        );
      }
    });
  });
  it("임대 기록: 칸의 글자가 다음 칸과 상자 끝을 넘지 않는다", () => {
    each((g, s, locale) => {
      s.tables.forEach((t, k) => {
        const b = g.tables[k];
        const right = b.x + b.w - PAD;
        const lines = [
          SCENE_TEXT[locale].cols.map((text) => text),
          ...tableRows(t, s.scenario, locale).map((r) => r.map((c) => c.text)),
        ];
        for (const row of lines)
          row.forEach((text, i) =>
            expect(g.colX[i] + textW(text, 11) + 3).toBeLessThanOrEqual(
              i < 3 ? g.colX[i + 1] - 3 : right + 3,
            ),
          );
        expect(57 + (t.rows.length - 1) * ROW_H + 4).toBeLessThan(b.h);
        const title =
          t.owners.length > 1 ? SCENE_TEXT[locale].shared : SCENE_TEXT[locale].table("A");
        expect(b.x + PAD + textW(title, 12)).toBeLessThanOrEqual(right);
      });
      expect(s.tables).toHaveLength(g.tables.length);
    });
  });
});
