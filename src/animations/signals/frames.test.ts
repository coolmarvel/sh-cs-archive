import { describe, expect, it } from "vitest";
import { sigFrames, type SigScenario } from "./frames";
import { SCENE_TEXT, stageLabel } from "./signals-demo";
import {
  BOX_H,
  BOX_W,
  boxAt,
  CHIP_H,
  NARROW,
  ROW_H,
  signalGeometry,
  TERM_H,
  TERM_Y,
  WIDE,
} from "./layout";

/** 글자 폭 어림: 한글은 글자 크기만큼, 나머지는 0.6 배 */
const textW = (s: string, px: number) =>
  [...s].reduce((w, c) => w + (/[ㄱ-힣]/.test(c) ? px : px * 0.6), 0);
const SCENARIOS: SigScenario[] = ["reap", "kill", "orphan"];

describe("CASE-060 만들기와 거두기", () => {
  it("fork 로 200 이 생기고 exec 로 sleep 이 되며, exit 뒤 좀비였다가 wait 로 사라진다", () => {
    expect(sigFrames("reap", "ko").map((f) => stageLabel(f.state))).toEqual([
      "start | 1/0:S 100/1:R | - | -",
      "fork | 1/0:S 100/1:R 200/100:R | - | -",
      "exec | 1/0:S 100/1:R 200/100:S | - | -",
      "wait | 1/0:S 100/1:S 200/100:S | - | -",
      "exit | 1/0:S 100/1:S 200/100:Z | SIGCHLD 200>100 | exit 200=0",
      "reap | 1/0:S 100/1:R | - | $?=0",
      "end | 1/0:S 100/1:S | - | $?=0",
    ]);
    const f = sigFrames("reap", "en");
    expect(f[2].state.procs.find((p) => p.pid === 200)?.cmd).toBe("sleep 30");
    expect(f[4].state.procs.find((p) => p.pid === 200)?.cmd).toBe("[sleep] <defunct>");
  });
});

describe("CASE-061 SIGTERM 과 SIGKILL", () => {
  it("처리기가 있는 300 은 SIGTERM 에 exit 0, 무시하는 301 은 SIGTERM 에 그대로, SIGKILL 에 끝나 $? 137", () => {
    expect(sigFrames("kill", "en").map((f) => stageLabel(f.state))).toEqual([
      "start | 1/0:S 100/1:S 300/100:S 301/100:S | - | -",
      "send | 1/0:S 100/1:S 300/100:S 301/100:S | SIGTERM 100>300 | -",
      "handle | 1/0:S 100/1:S 300/100:R 301/100:S | - | -",
      "reap | 1/0:S 100/1:S 301/100:S | - | exit 300=0",
      "send | 1/0:S 100/1:S 301/100:S | SIGTERM 100>301 | -",
      "ignore | 1/0:S 100/1:S 301/100:S | - | -",
      "send | 1/0:S 100/1:S 301/100:S | SIGKILL 100>301 | -",
      "kill | 1/0:S 100/1:S | - | signal 301=9",
      "end | 1/0:S 100/1:S | - | signal 301=9",
    ]);
    const ko = SCENE_TEXT.ko.status({ kind: "signal", pid: 301, num: 9 });
    expect(ko).toContain("$? = 137");
    expect(sigFrames("kill", "ko")[7].caption).toContain("128 + 9 = 137");
  });
});

describe("CASE-062 고아", () => {
  it("부모 400 이 먼저 끝나면 401 의 PPID 가 1 이 되고, 401 의 SIGCHLD 는 PID 1 에게 가서 거둬진다", () => {
    expect(sigFrames("orphan", "ko").map((f) => stageLabel(f.state))).toEqual([
      "start | 1/0:S 100/1:S 400/100:S 401/400:S | - | -",
      "exit | 1/0:S 100/1:S 400/100:Z 401/400:S | SIGCHLD 400>100 | exit 400=0",
      "adopt | 1/0:S 100/1:S 400/100:Z 401/1:S | - | exit 400=0",
      "reap | 1/0:S 100/1:S 401/1:S | - | -",
      "exit | 1/0:S 100/1:S 401/1:Z | SIGCHLD 401>1 | exit 401=0",
      "reap | 1/0:S 100/1:S | - | exit 401=0",
      "end | 1/0:S 100/1:S | - | -",
    ]);
  });
});

describe("시그널 장면 배치 (넓은 640, 좁은 400)", () => {
  it("상자, 이름표, 표, 아래 두 줄이 그림 안에 있고 서로 겹치지 않는다", () => {
    for (const layout of [WIDE, NARROW])
      for (const loc of ["ko", "en"] as const)
        for (const sc of SCENARIOS)
          for (const fr of sigFrames(sc, loc)) {
            const s = fr.state;
            const boxes = s.procs.map((p) => ({ p, ...boxAt(layout, s, p.pid) }));
            for (const b of boxes) {
              expect(b.x).toBeGreaterThanOrEqual(4);
              expect(b.x + BOX_W).toBeLessThanOrEqual(layout.w - 4);
              expect(b.y).toBeGreaterThan(TERM_Y + TERM_H);
              // 이름 줄은 배지(18 + 여백) 앞에서 끝난다, 둘째 줄은 상자 안
              expect(8 + textW(`${b.p.pid} ${b.p.name}`, 13)).toBeLessThan(BOX_W - 18 - 8);
              expect(8 + textW(b.p.note, 11)).toBeLessThan(BOX_W - 4);
            }
            for (let i = 0; i < boxes.length; i++)
              for (let j = i + 1; j < boxes.length; j++) {
                const a = boxes[i];
                const c = boxes[j];
                const apart =
                  a.x + BOX_W <= c.x ||
                  c.x + BOX_W <= a.x ||
                  a.y + BOX_H <= c.y ||
                  c.y + BOX_H <= a.y;
                expect(apart, `${sc} ${a.p.pid} ${c.p.pid}`).toBe(true);
              }
            // 표: 줄 수만큼, 그림 안, 칸 글자가 칸에 든다
            const tw = layout.table.cols.reduce((x, y) => x + y, 0);
            expect(layout.table.x + tw).toBeLessThanOrEqual(layout.w - 4);
            const tableBottom = layout.table.y + (s.procs.length + 1) * ROW_H;
            expect(tableBottom).toBeLessThan(layout.infoY[0] - 14);
            for (const p of s.procs)
              [String(p.pid), String(p.ppid), p.stat, p.cmd].forEach((v, i) =>
                expect(textW(v, 12)).toBeLessThan(layout.table.cols[i] - 6),
              );
            // 표가 트리 옆이면 트리와 겹치지 않는다
            if (layout === WIDE)
              for (const b of boxes) expect(b.x + BOX_W).toBeLessThan(layout.table.x);
            else for (const b of boxes) expect(b.y + BOX_H).toBeLessThan(layout.table.y);
            // 시그널 이름표: 그림 안(넓은 배치는 표 왼쪽), 상자와 다른 간선에 닿지 않는다
            const g = signalGeometry(layout, s);
            expect(g === null, `${sc} 시그널 그림`).toBe(s.signal === null);
            if (g) {
              const c = g.chip;
              expect(c.w).toBeGreaterThan(textW(c.text, 11) + 6);
              expect(c.x).toBeGreaterThanOrEqual(4);
              expect(c.x + c.w).toBeLessThanOrEqual(
                layout === WIDE ? layout.table.x - 4 : layout.w - 4,
              );
              for (const b of boxes) {
                const apart =
                  c.x + c.w <= b.x ||
                  b.x + BOX_W <= c.x ||
                  c.y + CHIP_H <= b.y ||
                  b.y + BOX_H <= c.y;
                expect(apart, `${sc} 이름표와 ${b.p.pid}`).toBe(true);
              }
              // 어떤 간선(시그널이 지나는 제 선 포함)도 이름표 상자를 지나지 않는다: 선을 촘촘히 찍어 본다
              for (const p of s.procs) {
                if (!s.procs.some((q) => q.pid === p.ppid)) continue;
                const pa = boxAt(layout, s, p.ppid);
                const ch = boxAt(layout, s, p.pid);
                const [ex1, ey1, ex2, ey2] = [
                  pa.x + BOX_W / 2,
                  pa.y + BOX_H,
                  ch.x + BOX_W / 2,
                  ch.y,
                ];
                for (let k = 0; k <= 20; k++) {
                  const x = ex1 + ((ex2 - ex1) * k) / 20;
                  const y = ey1 + ((ey2 - ey1) * k) / 20;
                  const inside = x > c.x && x < c.x + c.w && y > c.y && y < c.y + CHIP_H;
                  expect(inside, `${sc} 이름표와 간선 ${p.ppid}-${p.pid}`).toBe(false);
                }
              }
            }
            // 아래 두 줄
            for (const text of [
              s.signal
                ? `${s.signal.name}(${s.signal.num}): ${s.signal.from} -> ${s.signal.to}`
                : "",
              s.status ? SCENE_TEXT[loc].status(s.status) : "",
            ])
              expect(layout.table.x + textW(text, 12)).toBeLessThan(layout.w - 4);
            expect(layout.infoY[1]).toBeLessThan(layout.h - 4);
          }
  });
});
