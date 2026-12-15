// 잠금과 교착 상태 장면 배치 검사 (ADR-0008): 두 배치 모두 모든 시나리오, 두 언어, 모든 단계에서 글자가 칸 안에
// 들고 칸끼리 겹치지 않는지. 글자 폭은 textW 어림(한글 1em, 그 밖 0.6em).
import { describe, expect, it } from "vitest";
import { CODE_SHORT, SCENARIOS, TXS, locksFrames } from "./frames";
import { LOCKS_SCENE_TEXT, arc, statusChipW } from "./locks-demo";
import {
  CODE_ROW,
  ERR_LINE,
  NARROW,
  NODE_R,
  ROW_LINE,
  TX_H,
  TX_HEAD,
  WIDE,
  errCols,
  errorRows,
  textW,
  wrapLine,
  type Box,
  type LocksLayout,
} from "./layout";

const LAYOUTS: [string, LocksLayout][] = [
  ["wide", WIDE],
  ["narrow", NARROW],
];
const LOCALES = ["ko", "en"] as const;
const all = () =>
  SCENARIOS.flatMap((sc) =>
    LOCALES.flatMap((locale) =>
      locksFrames(sc, locale).map((f, i) => ({
        s: f.state,
        locale,
        where: `${sc} ${locale} ${i}`,
      })),
    ),
  );
const overlap = (a: Box, b: Box) =>
  a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

describe("wrapLine, errorRows", () => {
  it("공백에서 접고 이어지는 줄은 두 칸 들여 쓴다", () => {
    expect(wrapLine("aaa bbb ccc", 7)).toEqual(["aaa bbb", "  ccc"]);
    expect(wrapLine("짧은 줄", 20)).toEqual(["짧은 줄"]);
  });
  it("DETAIL 첫 줄만 머리를 붙이고 둘째 줄은 psql 처럼 맨 앞부터", () => {
    expect(errorRows("deadlock detected", ["A b.", "C d."], 80)).toEqual([
      "ERROR:  deadlock detected",
      "DETAIL:  A b.",
      "C d.",
    ]);
  });
});

describe.each(LAYOUTS)("잠금 장면 배치 %s", (_name, l) => {
  it("칸이 그림 안에 서로 겹치지 않고 위에서 아래로 쌓인다", () => {
    const boxes = [...l.tx, ...l.rows, l.graph, l.err];
    for (const b of boxes) {
      expect(b.x).toBeGreaterThanOrEqual(4);
      expect(b.x + b.w).toBeLessThanOrEqual(l.w - 4);
      expect(b.y).toBeGreaterThanOrEqual(26);
      expect(b.y + b.h).toBeLessThanOrEqual(l.h);
    }
    for (let i = 0; i < boxes.length; i++)
      for (let j = i + 1; j < boxes.length; j++)
        expect(overlap(boxes[i], boxes[j]), `${i} ${j}`).toBe(false);
    expect(TX_HEAD + 22 + 4 * CODE_ROW).toBeLessThan(TX_H - 14);
  });

  it("트랜잭션 칸: 줄인 SQL, 상태 칩, 답, 기다림 줄이 칸 폭 안에 든다", () => {
    const w = l.tx[0].w;
    for (const sc of SCENARIOS)
      for (const tx of TXS)
        for (const line of CODE_SHORT[sc][tx])
          expect(20 + textW(line, l.codePx), line).toBeLessThanOrEqual(w - 8);
    for (const { s, locale, where } of all()) {
      const t = LOCKS_SCENE_TEXT[locale];
      for (const x of s.txs) {
        const chip = statusChipW(t.status[x.status]);
        // 이름(T1) 오른쪽에 상태 칩
        expect(10 + textW(x.name, 13) + 8 + chip + 8, where).toBeLessThanOrEqual(w);
        expect(10 + textW(t.reply, 11) + 8 + textW(x.result ?? "-", 12), where).toBeLessThanOrEqual(
          w - 8,
        );
        if (x.waitRow !== null && x.waitSince !== null)
          expect(
            10 + statusChipW(t.waiting(x.waitRow, (s.time - x.waitSince).toFixed(1))),
            where,
          ).toBeLessThanOrEqual(w - 8);
      }
    }
  });

  it("행 카드: 네 줄이 카드 안에 들고 잔액과 제목이 겹치지 않는다", () => {
    const w = l.rows[0].w;
    expect(18 + 3 * ROW_LINE + 6).toBeLessThanOrEqual(l.rows[0].h);
    for (const { s, locale, where } of all()) {
      const t = LOCKS_SCENE_TEXT[locale];
      for (const r of s.rows) {
        expect(
          10 + textW(t.balance(r.id), 12) + 12 + textW(String(r.balance), 15),
          where,
        ).toBeLessThan(w - 10);
        for (const line of [t.draft(r.draft), t.lock(r), t.queue(r.queue)])
          expect(10 + textW(line, 11), `${where} ${line}`).toBeLessThanOrEqual(w - 8);
      }
    }
  });

  it("대기 그래프: 원과 호, 고리 글자, 검사 글자가 그래프 칸 안에 들고 원이 제목 아래에 있다", () => {
    const g = l.graph;
    const [x1, x2] = l.nodeX;
    for (const from of TXS) {
      const a = arc(l, from);
      expect(a.cy - NODE_R).toBeGreaterThan(g.y + 16);
      expect(a.cy + 46 / 2 + NODE_R).toBeLessThan(g.y + g.h);
    }
    for (const locale of LOCALES) {
      const t = LOCKS_SCENE_TEXT[locale];
      expect(statusChipW(t.cycle)).toBeLessThan(x2 - x1 - 2 * NODE_R - 8);
      const checkW = Math.max(
        statusChipW(t.found(true)),
        statusChipW(t.found(false)),
        textW(t.check, 11),
      );
      expect(x1 - NODE_R - 10 - checkW).toBeGreaterThanOrEqual(g.x);
      expect(x2 + NODE_R + 10 + checkW).toBeLessThanOrEqual(g.x + g.w);
    }
  });

  it("오류 상자: 40P01 단계의 줄 수가 자리 안이고 각 줄이 상자 폭 안에 든다", () => {
    const cols = errCols(l);
    let seen = 0;
    for (const { s, where } of all()) {
      if (!s.error) continue;
      seen++;
      const rows = errorRows(s.error.message, s.error.detail, cols);
      expect(rows.length, where).toBeLessThanOrEqual(l.err.rows);
      for (const r of rows) expect(textW(r, l.err.px), r).toBeLessThanOrEqual(l.err.w - 24);
    }
    expect(seen).toBeGreaterThan(0);
    expect(12 + l.err.rows * ERR_LINE).toBeLessThanOrEqual(l.err.h);
  });
});
