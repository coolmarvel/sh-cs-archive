import { describe, expect, it } from "vitest";
import type { Locale } from "@/lib/i18n/config";
import { SCENARIOS, STOP_SETTINGS, systemdFrames, type SystemdState } from "./frames";
import {
  CELL_PAD,
  HOOK_W,
  NARROW,
  TICK_W,
  WIDE,
  bandX,
  chipW,
  colXs,
  journalH,
  journalTop,
  journalX,
  lineW,
  sceneH,
  textW,
  wrapJournal,
  type SystemdLayout,
} from "./layout";
import {
  SYSTEMD_SCENE_TEXT,
  cellText,
  cellTextW,
  depRows,
  depsChipX,
  journalRows,
  timerValue,
  timerX,
  topText,
} from "./systemd-demo";

const LOCALES: Locale[] = ["ko", "en"];
const LAYOUTS: [string, SystemdLayout][] = [
  ["wide", WIDE],
  ["narrow", NARROW],
];

/** 모든 시나리오, 설정, 언어의 모든 단계 */
function allStates(): { name: string; locale: Locale; s: SystemdState }[] {
  const out: { name: string; locale: Locale; s: SystemdState }[] = [];
  for (const locale of LOCALES)
    for (const sc of SCENARIOS)
      for (const st of sc === "stop" ? STOP_SETTINGS : [STOP_SETTINGS[0]])
        systemdFrames(sc, st, locale).forEach((f, i) =>
          out.push({ name: `${sc}/${st}/${locale}/${i}`, locale, s: f.state }),
        );
  return out;
}
const STATES = allStates();

describe("wrapJournal", () => {
  it("짧은 줄은 그대로, 긴 줄은 낱말 사이에서 접고 다음 줄을 들여 쓴다", () => {
    expect(wrapJournal("00.000 a b", 56)).toEqual([{ text: "00.000 a b", indent: false }]);
    const rows = wrapJournal(
      "07.500 systemd[1]: Failed to start crash.service - Demo crashing service.",
      56,
    );
    expect(rows.map((r) => r.text)).toEqual([
      "07.500 systemd[1]: Failed to start crash.service - Demo",
      "crashing service.",
    ]);
    expect(rows.map((r) => r.indent)).toEqual([false, true]);
  });
});

describe.each(LAYOUTS)("배치 %s", (_, l) => {
  it("줄마다 칸 폭의 합이 그림 안에 든다", () => {
    for (const sc of SCENARIOS)
      for (const line of l.lines[sc]) expect(lineW(line)).toBeLessThanOrEqual(l.w - l.pad * 2);
  });

  it("머리글이 칸 안에 든다", () => {
    if (!l.header) return;
    for (const locale of LOCALES)
      for (const sc of SCENARIOS)
        for (const c of l.lines[sc][0])
          expect(
            textW(SYSTEMD_SCENE_TEXT[locale].head[c.key], 11) + CELL_PAD * 2,
          ).toBeLessThanOrEqual(c.w);
  });

  it("칸 글자와 ACTIVE 칩 글자가 칸 안에 든다", () => {
    for (const { name, locale, s } of STATES)
      for (const u of s.units)
        for (const line of l.lines[s.scenario])
          for (const c of line) {
            const w =
              c.key === "active"
                ? textW(u.active, 12) + 8
                : cellTextW(cellText(u, c.key, l.narrow, locale)) + CELL_PAD * 2;
            expect(w, `${name} ${u.name} ${c.key}`).toBeLessThanOrEqual(c.w);
          }
  });

  it("맨 위 줄: 시각과 명령, 사건 글자가 겹치지 않고 그림 안에 든다", () => {
    expect(l.timeX + textW("0.000s", 12) + 6).toBeLessThanOrEqual(l.cmdTextX);
    for (const { name, s } of STATES) {
      const t = topText(s);
      const w = textW(t.text, t.command ? 13 : 12);
      expect(l.cmdTextX + w, name).toBeLessThanOrEqual(l.w - l.pad - 6);
    }
  });

  it("의존 칩: 이름표와 칩이 겹치지 않고 그림 안에 든다", () => {
    for (const locale of LOCALES) {
      for (const r of depRows(locale)) {
        const chips = r.units.reduce((w, u) => w + chipW(u) + 8, -8);
        if (l.depsStack) {
          expect(l.pad + textW(r.label, 12)).toBeLessThanOrEqual(l.w - l.pad);
          expect(l.pad + chips).toBeLessThanOrEqual(l.w - l.pad);
        } else {
          expect(l.pad + textW(r.label, 12) + 6).toBeLessThanOrEqual(depsChipX(l, locale));
          expect(depsChipX(l, locale) + chips).toBeLessThanOrEqual(l.w - l.pad);
        }
      }
    }
  });

  it("시작 횟수 띠: 이름표가 그림 안에, 틱 칩끼리 겹치지 않는다", () => {
    for (const { name, locale, s } of STATES) {
      if (!s.band) continue;
      const b = s.band;
      const label = SYSTEMD_SCENE_TEXT[locale].band(b.burst, b.interval, 5);
      expect(l.pad + textW(label, 12), name).toBeLessThanOrEqual(l.w - l.pad);
      const xs = b.ticks.map((k) => bandX(l, k.time));
      for (let i = 1; i < xs.length; i++)
        expect(xs[i] - xs[i - 1], name).toBeGreaterThanOrEqual(TICK_W + 2);
      for (const x of xs) {
        expect(x - TICK_W / 2).toBeGreaterThanOrEqual(l.pad);
        expect(x + TICK_W / 2).toBeLessThanOrEqual(l.w - l.pad);
      }
    }
  });

  it("멈추기: cgroup 상자 안 글자, 프로세스 칩과 훅 칸, 기다림 막대 글자가 겹치지 않는다", () => {
    for (const { name, locale, s } of STATES) {
      if (!s.stop) continue;
      const t = SYSTEMD_SCENE_TEXT[locale];
      const inner = l.cgroupW - 16;
      expect(textW(`cgroup ${s.stop.cgroup}`, 11), name).toBeLessThanOrEqual(inner);
      const proc = s.stop.procs.length
        ? Math.max(...s.stop.procs.map((p) => chipW(`${p.pid} ${p.comm}`)))
        : textW(t.noProc, 12);
      expect(proc + 8 + HOOK_W, name).toBeLessThanOrEqual(inner);
      expect(textW(t.hook[s.stop.hook], 12) + CELL_PAD * 2, name).toBeLessThanOrEqual(HOOK_W);
      expect(textW(t.signals + s.stop.signals.join(", "), 12), name).toBeLessThanOrEqual(inner);
      const tm = timerX(l);
      expect(
        textW(t.timer(s.stop.timeoutSec), 12) + 12 + textW(timerValue(s), 12),
        name,
      ).toBeLessThanOrEqual(tm.w);
      expect(tm.x + tm.w).toBeLessThanOrEqual(l.w - l.pad);
    }
  });

  it("저널: 접은 줄 수가 자리 안에, 줄마다 그림 안에 든다", () => {
    for (const { name, s } of STATES) {
      const rows = journalRows(s, l);
      expect(rows.length, name).toBeLessThanOrEqual(l.journalRows);
      for (const r of rows)
        expect(journalX(l, r) + textW(r.text, 11), `${name} ${r.text}`).toBeLessThanOrEqual(
          l.w - l.pad,
        );
    }
  });

  it("세로: 저널이 그림 높이 안에 든다", () => {
    for (const { name, s } of STATES) {
      const bottom = journalTop(l, s.scenario, s.units.length) + journalH(l);
      expect(bottom, name).toBeLessThanOrEqual(sceneH(l, s.scenario, s.units.length) - 4);
    }
  });

  it("넓은 배치의 칸 x 는 왼쪽 여백에서 시작해 틈 4 로 잇는다", () => {
    for (const sc of SCENARIOS) {
      const line = l.lines[sc][0];
      const xs = colXs(l, line);
      expect(xs[0]).toBe(l.pad);
      for (let i = 1; i < xs.length; i++) expect(xs[i]).toBe(xs[i - 1] + line[i - 1].w + 4);
    }
  });
});
