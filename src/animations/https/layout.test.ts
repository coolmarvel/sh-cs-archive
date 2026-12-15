// HTTPS 장면 배치 검사: 두 배치에서 모든 시나리오, 두 언어, 모든 단계의 글자가 칸 안에 들어가고 칸끼리 겹치지 않는다.
import { describe, expect, it } from "vitest";
import type { Locale } from "@/lib/i18n/config";
import { SCENARIOS, httpsFrames, observerView } from "./frames";
import {
  HTTPS_SCENE_TEXT,
  alertLabel,
  boundaries,
  boundaryGeom,
  keyChipW,
  legendBounds,
  legendItems,
  recordEnd,
  recordLabel,
  solidChipW,
  CARD_H,
  CARD_KEY_Y,
  CARD_LINE,
  CARD_LINE_Y,
  CHECK_H,
  CHECK_N_H,
  CHAIN_H,
  CHAIN_N_H,
  CHECK_MISSING_Y,
  CHECK_N_MISSING_Y,
  CHECK_ROW,
  CHECK_ROW_Y,
  CHECK_TRUST_Y,
  NARROW,
  OBSERVER_CHIP_Y,
  CHIP_ROW,
  WIDE,
  chainLine,
  flowChips,
  ladderBottom,
  rowY,
  suiteRows,
  textW,
  wrapWords,
  type Box,
  type HttpsLayout,
  MAX_RECORDS,
} from "./layout";

const LOCALES: Locale[] = ["ko", "en"];
const states = (locale: Locale) =>
  SCENARIOS.flatMap((sc) => httpsFrames(sc, locale).map((f) => f.state));

const overlap = (a: Box, b: Box) =>
  a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
/** 사다리와 범례가 차지하는 자리 */
const ladderBox = (l: HttpsLayout): Box => {
  const [left, right] = legendBounds(l);
  return {
    x: Math.min(left, l.lifeC - 4),
    y: l.ladderTop,
    w: Math.max(right, l.lifeS + 4) - Math.min(left, l.lifeC - 4),
    h: l.legendY + 4 - l.ladderTop,
  };
};

describe.each([
  ["WIDE", WIDE],
  ["NARROW", NARROW],
] as const)("HTTPS 배치 %s", (_name, l) => {
  it("칸은 서로와 사다리에 겹치지 않고 그림 안에 있다", () => {
    const boxes = [ladderBox(l), l.client, l.server, l.check, l.chain, l.observer];
    for (let i = 0; i < boxes.length; i++) {
      const b = boxes[i];
      expect(b.x).toBeGreaterThanOrEqual(0);
      expect(b.x + b.w).toBeLessThanOrEqual(l.w);
      expect(b.y + b.h).toBeLessThanOrEqual(l.h);
      for (let j = i + 1; j < boxes.length; j++) expect(overlap(b, boxes[j])).toBe(false);
    }
    expect(l.client.h).toBe(CARD_H);
    expect(l.check.h).toBe(l.narrow ? CHECK_N_H : CHECK_H);
    expect(l.chain.h).toBe(l.narrow ? CHAIN_N_H : CHAIN_H);
  });

  it.each(LOCALES)("사다리 줄의 이름과 끝 글자가 두 생명선 사이에 들어간다 (%s)", (locale) => {
    const span = l.lifeS - l.lifeC;
    for (const s of states(locale)) {
      const bounds = boundaries(s);
      s.records.forEach((r, i) => {
        const nameW = r.outer === "alert" ? solidChipW(alertLabel(s)) : textW(recordLabel(r), 12);
        const endW = textW(recordEnd(r, locale), 11);
        expect(8 + nameW + 12 + endW + 8, `${s.scenario} ${recordLabel(r)}`).toBeLessThanOrEqual(
          span,
        );
        const b = bounds.filter((at) => at <= i).length;
        expect(rowY(l, i, b) + 4).toBeLessThanOrEqual(ladderBottom(l));
      });
      bounds.forEach((at, k) => {
        const label = HTTPS_SCENE_TEXT[locale].rtt(k + 1);
        const g = boundaryGeom(l, at, k, label);
        // 앞 줄 화살표(화살촉 4) 아래, 뒤 줄 글자(기준선 화살표 - 4, 위 끝 그보다 9) 위
        expect(g.y - 4).toBeGreaterThan(rowY(l, at - 1, k) + 4);
        expect(g.y + 4).toBeLessThanOrEqual(rowY(l, at, k + 1) - 4 - 9);
        expect(g.gapL).toBeGreaterThan(l.lifeC);
      });
    }
  });

  it.each(LOCALES)("범례는 사다리 아래 한 줄로 쓸 수 있는 범위 안에 든다 (%s)", (locale) => {
    const [left, right] = legendBounds(l);
    for (const s of states(locale)) {
      const items = legendItems(l, s, locale);
      expect(items[0].x).toBeGreaterThanOrEqual(left);
      expect(items[items.length - 1].x + items[items.length - 1].w).toBeLessThanOrEqual(right);
    }
    expect(l.legendY - 9).toBeGreaterThan(ladderBottom(l));
  });

  it.each(LOCALES)("끝점 카드의 키 칩과 값이 카드 안에 들어간다 (%s)", (locale) => {
    const text = HTTPS_SCENE_TEXT[locale];
    for (const s of states(locale)) {
      for (const [b, v] of [
        [l.client, s.client],
        [l.server, s.server],
      ] as const) {
        const right = b.x + b.w - 10;
        for (const k of ["send", "recv"] as const)
          expect(b.x + 56 + keyChipW(text.key(v[k], s.scenario))).toBeLessThanOrEqual(right);
        for (const k of ["version", "group", "alpn"] as const)
          expect(b.x + 56 + textW(v[k] ?? "-", 12)).toBeLessThanOrEqual(right);
        const rows = v.suite ? suiteRows(v.suite, b.w - 20, 11) : ["-"];
        expect(rows.length).toBeLessThanOrEqual(2);
        for (const row of rows) expect(textW(row, 11)).toBeLessThanOrEqual(b.w - 20);
        expect(b.y + CARD_KEY_Y[1] + 16).toBeLessThan(b.y + CARD_LINE_Y - 9);
      }
      // 서버 카드 제목과 호스트 이름
      expect(10 + textW(text.server, 12) + 10 + textW(s.host, 12) + 10).toBeLessThanOrEqual(
        l.server.w,
      );
    }
  });

  it.each(LOCALES)("검사 칸의 신뢰 이름, 검사 칩, 끊긴 곳 칩이 칸 안에 들어간다 (%s)", (locale) => {
    const text = HTTPS_SCENE_TEXT[locale];
    const b = l.check;
    for (const s of states(locale)) {
      if (l.narrow) {
        // 제목 줄: 제목과 오른쪽 신뢰, 검사 셋은 칸 폭을 셋으로 나눈 칸마다 이름과 칩
        const head = textW(text.check, 12) + textW(`${text.trust} ${s.trustName}`, 11);
        expect(10 + head + 16 + 10).toBeLessThanOrEqual(b.w);
        const cell = (b.w - 20) / 3;
        for (const c of s.checks) {
          const w = solidChipW(text.status[c.status]);
          expect(textW(text.checkName[c.id], 12) + 8 + w + 10).toBeLessThanOrEqual(cell);
        }
        if (s.missing)
          expect(
            18 + Math.ceil(textW(text.missing, 11)) + solidChipW(s.missing) + 10,
          ).toBeLessThanOrEqual(b.w);
        expect(CHECK_N_MISSING_Y + 18).toBeLessThanOrEqual(b.h - 4);
        continue;
      }
      const trust = wrapWords(s.trustName, b.w - 20, 11);
      expect(trust.length).toBeLessThanOrEqual(2);
      for (const row of trust) expect(textW(row, 11)).toBeLessThanOrEqual(b.w - 20);
      expect(CHECK_TRUST_Y + CARD_LINE).toBeLessThan(CHECK_ROW_Y - 3);
      for (const c of s.checks) {
        const w = solidChipW(text.status[c.status]);
        expect(10 + textW(text.checkName[c.id], 12) + 8 + w + 10).toBeLessThanOrEqual(b.w);
      }
      expect(CHECK_ROW_Y + 2 * CHECK_ROW + 18).toBeLessThan(CHECK_MISSING_Y - 13);
      if (s.missing) expect(10 + solidChipW(s.missing) + 10).toBeLessThanOrEqual(b.w);
    }
  });

  it.each(LOCALES)("보낸 사슬 칸의 줄이 칸 안에 들어간다 (%s)", (locale) => {
    const text = HTTPS_SCENE_TEXT[locale];
    const b = l.chain;
    for (const s of states(locale)) {
      if (l.narrow) {
        expect(
          10 + textW(text.chain, 12) + 16 + textW(text.chainNote, 11) + 10,
        ).toBeLessThanOrEqual(b.w);
        const line = s.chain.length > 0 ? chainLine(s.chain) : text.none;
        expect(10 + textW(line, 11) + 10, line).toBeLessThanOrEqual(b.w);
        expect(36 + 4).toBeLessThanOrEqual(b.h);
        continue;
      }
      const rows =
        s.chain.length === 0
          ? [text.none]
          : [
              ...s.chain.map((c) => c.subject),
              text.sizes(s.chain.map((c) => c.der)),
              text.rootNotSent,
            ];
      rows.forEach((row, k) => {
        expect(10 + textW(row, 11) + 10, row).toBeLessThanOrEqual(b.w);
        expect(36 + k * CARD_LINE + 4).toBeLessThanOrEqual(b.h);
      });
    }
  });

  it.each(LOCALES)("엿보는 쪽 칩은 띠의 줄 수 안에 흘러 들어간다 (%s)", (locale) => {
    const text = HTTPS_SCENE_TEXT[locale];
    const b = l.observer;
    for (const s of states(locale)) {
      const values = observerView(s);
      const spots = flowChips(values, l.flowW);
      for (const p of spots) {
        expect(p.row).toBeLessThan(l.chipRows);
        expect(p.x + p.w).toBeLessThanOrEqual(l.flowW);
      }
      expect(OBSERVER_CHIP_Y + l.chipRows * CHIP_ROW).toBeLessThanOrEqual(b.h);
      expect(
        12 + textW(text.observer, 11) + 16 + textW(text.rtt(s.rtt), 12) + 12,
      ).toBeLessThanOrEqual(b.w);
    }
  });
});

describe("HTTPS 배치 크기", () => {
  it("넓은 배치 640 x 480, 좁은 배치 400 x 752 (사다리는 가장 긴 시나리오의 레코드 13줄)", () => {
    expect([WIDE.w, WIDE.h, NARROW.w, NARROW.h]).toEqual([640, 480, 400, 752]);
    for (const locale of LOCALES)
      expect(Math.max(...states(locale).map((s) => s.records.length))).toBe(MAX_RECORDS);
  });
});
