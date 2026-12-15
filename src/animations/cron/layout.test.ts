// cron 장면 배치 검사: 두 배치에서 세 시나리오, 두 언어, 모든 단계의 글자가 그림과 칸 안에 들어가고 서로 닿지 않는다.
import { describe, expect, it } from "vitest";
import type { Locale } from "@/lib/i18n/config";
import {
  CHECK_LABELS,
  FIELD_LABELS,
  LANE_CONFIG,
  LANE_LABELS,
  SCENARIOS,
  cronFrames,
  fmtTime,
  weekdayName,
  civil,
  type CronState,
} from "./frames";
import {
  BAND_RANGE,
  CHECK_ORDER,
  CHIP_GAP,
  CRON_SCENE_TEXT,
  NARROW,
  WIDE,
  axisMarks,
  bandCell,
  checkChipLabel,
  flowWords,
  headExpr,
  headNote,
  solidChipW,
  textW,
  timeX,
  TRACK_MARK,
} from "./layout";

const LOCALES: Locale[] = ["ko", "en"];
const states = (locale: Locale): CronState[] =>
  SCENARIOS.flatMap((sc) => cronFrames(sc, locale).map((f) => f.state));

describe.each([
  ["WIDE", WIDE],
  ["NARROW", NARROW],
] as const)("cron 배치 %s", (_name, l) => {
  const x0 = l.narrow ? 8 : 12;

  it("세 그림의 바닥이 그림 높이 안에 있다", () => {
    for (const b of [l.next.bottom, l.days.bottom, l.missed.bottom])
      expect(b).toBeLessThanOrEqual(l.h - 6);
  });

  it.each(LOCALES)("머리 줄의 식 칩, 보조 글자, 전원 칩이 한 줄에 들어간다 (%s)", (locale) => {
    for (const s of states(locale)) {
      const exprW = Math.ceil(textW(headExpr(s, locale), 13)) + 16;
      const noteW = textW(headNote(s, locale), 11);
      const pw = s.kind === "missed" ? solidChipW(CRON_SCENE_TEXT[locale].power[s.power]) + 8 : 0;
      expect(x0 + exprW + 12 + noteW + pw).toBeLessThanOrEqual(l.w - x0);
    }
  });

  it.each(LOCALES)("다음 실행: 띠 이름표, 원문, 결과 줄이 자리에 들어간다 (%s)", (locale) => {
    const text = CRON_SCENE_TEXT[locale];
    const n = l.next;
    for (const s of states(locale)) {
      if (s.kind !== "next") continue;
      for (const f of s.fields) {
        const b = n.bands[f.name];
        const labelW = textW(FIELD_LABELS[locale][f.name], 11);
        const fieldW = Math.ceil(textW(f.text, 15)) + (f.star ? 6 + textW(text.all, 11) : 0);
        if (l.narrow) {
          expect(b.labelX + labelW + 4).toBeLessThanOrEqual(b.textX);
          expect(b.textX + fieldW + 4).toBeLessThanOrEqual(b.bandX);
        } else {
          expect(labelW).toBeLessThanOrEqual(b.bandW);
          expect(fieldW).toBeLessThanOrEqual(b.bandW);
          expect(b.textY + 4).toBeLessThanOrEqual(b.bandY);
        }
        expect(b.bandX + b.bandW).toBeLessThanOrEqual(l.w - x0 + 0.01);
        const [lo, hi] = BAND_RANGE[f.name];
        const last = bandCell(l, f.name, hi);
        expect(last.x + last.w).toBeCloseTo(b.bandX + b.bandW);
        expect(bandCell(l, f.name, lo).x).toBe(b.bandX);
      }
      const candW = s.candidate === null ? textW("-", 15) : textW(fmtTime(s.candidate, locale), 15);
      const timeStart = l.narrow ? n.candX + textW(text.cand, 11) + 8 : n.candX;
      expect(timeStart + candW).toBeLessThanOrEqual(l.narrow ? l.w - x0 : n.chipsX - 8);
      if (s.ok) {
        const failedAt = s.failed ? CHECK_ORDER.indexOf(s.failed) : -1;
        const chips = CHECK_ORDER.map((k, i) =>
          solidChipW(
            checkChipLabel(
              CHECK_LABELS[locale][k],
              failedAt >= 0 && i > failedAt ? null : s.ok![k],
              locale,
            ),
          ),
        );
        expect(n.chipsX + chips.reduce((a, b) => a + b, 0) + CHIP_GAP * 3).toBeLessThanOrEqual(
          l.w - x0,
        );
      }
      if (s.day)
        expect(
          n.chipsX + textW(text.detail(s.day.dom, s.day.dow, s.day.rule), 11),
        ).toBeLessThanOrEqual(l.w - x0);
      if (s.jumpTo !== null)
        expect(
          n.candX + Math.ceil(textW(text.jump, 11)) + 8 + textW(fmtTime(s.jumpTo, locale), 13),
        ).toBeLessThanOrEqual(l.w - x0);
      const runsX0 = n.candX + textW(text.runs, 11) + 8;
      const words = s.runs.map((t, i) => fmtTime(t, locale) + (i < s.runs.length - 1 ? "," : ""));
      for (const p of flowWords(words, n.runsW - (runsX0 - n.candX), 12, 7)) {
        expect(runsX0 + p.x + p.w).toBeLessThanOrEqual(l.w - x0);
        expect(n.runsY + p.row * n.runsRow + 4).toBeLessThanOrEqual(n.bottom);
      }
    }
    // 결과 줄들의 위아래 차례
    expect(n.bands.dow.bandY + n.bandH + 8).toBeLessThan(n.candLabelY - 10);
    expect(n.chipsY + 20).toBeLessThan(n.detailY - 9);
    expect(n.detailY + 3).toBeLessThan(n.jumpY - 14);
    expect(n.jumpY + 6).toBeLessThan(n.runsY - 10);
  });

  it.each(LOCALES)("날짜 두 칸: 달력, 범례, 규칙 칩, 결과가 자리에 들어간다 (%s)", (locale) => {
    const text = CRON_SCENE_TEXT[locale];
    const d = l.days;
    const calRight = d.calX + 7 * d.cellW;
    const top = d.headTop + d.headH;
    for (const s of states(locale)) {
      if (s.kind !== "days") continue;
      const rows = Math.ceil((s.cells[0].wd + s.cells.length) / 7);
      expect(top + rows * d.cellH).toBeLessThanOrEqual(d.bottom);
      for (let wd = 0; wd < 7; wd++)
        expect(textW(weekdayName(wd, locale), 11)).toBeLessThanOrEqual(d.cellW - 4);
      const dom = `${text.legendDom} ${s.domText}${s.domStar ? `, ${text.starNote}` : ""}`;
      const dow = `${text.legendDow} ${s.dowText}`;
      const domEnd = d.legend[0].x + 12 + textW(dom, 12);
      const dowEnd = d.legend[1].x + 12 + textW(dow, 12);
      if (!l.narrow) expect(d.legend[0].x).toBeGreaterThanOrEqual(calRight + 8);
      expect(Math.max(domEnd, dowEnd)).toBeLessThanOrEqual(l.w - x0);
      if (s.rule) {
        const rw = solidChipW(text.rule[s.rule]);
        if (l.narrow) expect(d.ruleX + rw + 8).toBeLessThanOrEqual(d.springX);
        else expect(d.ruleX + rw).toBeLessThanOrEqual(l.w - x0);
      }
      if (s.springExpr)
        expect(d.springX + textW(`${text.spring} ${s.springExpr}`, 12)).toBeLessThanOrEqual(
          l.w - x0,
        );
      const runText = s.runs.join(", ");
      const runStart = l.narrow ? d.resultX + Math.ceil(textW(text.runDays, 11)) + 8 : d.resultX;
      expect(runStart + textW(runText, 12)).toBeLessThanOrEqual(l.w - x0);
      if (s.next !== null)
        expect(
          d.resultX + textW(`${text.nextRun} ${fmtTime(s.next, locale)}`, 12),
        ).toBeLessThanOrEqual(l.w - x0);
      // 결과는 좁은 배치에서 두 줄(이름표와 날짜들, 횟수), 넓은 배치에서 세 줄
      expect(d.resultY + (l.narrow ? 1 : 2) * d.resultRow + 4).toBeLessThanOrEqual(
        l.narrow ? d.bottom : top + 5 * d.cellH,
      );
    }
    expect(calRight).toBeLessThanOrEqual(l.w - (l.narrow ? 11 : x0));
    if (l.narrow) {
      expect(d.ruleY + 20).toBeLessThan(d.headTop);
      expect(d.legend[1].y + 4).toBeLessThan(d.ruleY);
      expect(d.legend[0].y + 4).toBeLessThan(d.legend[1].y - 10);
      expect(top + 5 * d.cellH + 12).toBeLessThan(d.resultY);
    }
  });

  it.each(LOCALES)(
    "꺼진 동안: 줄 이름과 설정, 칩, 다음 글자, 날짜, 지금 글자가 겹치지 않는다 (%s)",
    (locale) => {
      const text = CRON_SCENE_TEXT[locale];
      const m = l.missed;
      for (const s of states(locale)) {
        if (s.kind !== "missed") continue;
        const { days } = axisMarks(s.axisFrom, s.axisTo);
        const dateXs = days.map((t) => timeX(l, s.axisFrom, s.axisTo, t) + 3);
        days.forEach((t, k) => {
          const c = civil(t);
          const w = textW(text.dateLabel(c.d, weekdayName(c.wd, locale)), 11);
          expect(dateXs[k] + w).toBeLessThanOrEqual(
            k + 1 < days.length ? dateXs[k + 1] - 8 : l.w - 4,
          );
        });
        s.lanes.forEach((ln, i) => {
          const name = LANE_LABELS[locale][ln.lane];
          const nameW = Math.ceil(textW(name, 12));
          const configW = Math.ceil(textW(LANE_CONFIG[ln.lane], 10));
          const lineEnd = m.configInline ? m.axisX0 + nameW + 8 + configW : m.axisX0 + nameW;
          const chipEnd =
            s.event === "summary" ? lineEnd + 8 + solidChipW(text.times(ln.runs.length)) : lineEnd;
          const nextW =
            ln.next !== null && ln.next > s.axisTo
              ? textW(`${text.nextRun} ${fmtTime(ln.next, locale)}`, 11)
              : 0;
          expect(chipEnd + (nextW ? 12 + nextW : 0)).toBeLessThanOrEqual(m.axisX1);
          if (!m.configInline) expect(m.axisX0 + configW).toBeLessThanOrEqual(m.axisX1);
          if (ln.stamp !== null)
            expect(
              m.axisX0 + textW(`${text.stamp} ${fmtTime(ln.stamp, locale)}`, 11),
            ).toBeLessThanOrEqual(m.axisX1);
          // 줄 사이: 앞 트랙의 고리(반지름 8) 아래에 이 줄 이름 글자 위 끝(기준선 - 10)
          if (i > 0) expect(m.tracks[i - 1] + 8).toBeLessThan(m.tracks[i] - m.nameDy - 10);
        });
        const nowW = textW(fmtTime(s.time, locale), 11);
        expect(nowW).toBeLessThanOrEqual(m.axisX1 - m.axisX0);
      }
      expect(m.tracks[0] - m.nameDy - 10).toBeGreaterThan(m.dateY + 3);
      // 트랙의 세로 표시(위아래 TRACK_MARK)가 줄 이름, 설정 글자 아래 끝(기준선 + 3)과 stamp 글자 위 끝(기준선 - 9)에 닿지 않는다
      expect(m.configDy - 3).toBeGreaterThan(TRACK_MARK);
      expect(m.nameDy - 3).toBeGreaterThan(TRACK_MARK);
      expect(m.stampDy - 9).toBeGreaterThan(TRACK_MARK);
      const lastTrack = m.tracks[m.tracks.length - 1];
      expect(lastTrack + m.stampDy + 3).toBeLessThan(m.nowY - 10);
    },
  );
});

describe("cron 배치 크기", () => {
  it("넓은 배치 640, 좁은 배치 400 과 높이", () => {
    expect([WIDE.w, NARROW.w]).toEqual([640, 400]);
    expect([WIDE.h, NARROW.h]).toEqual([250, 344]);
  });
});
