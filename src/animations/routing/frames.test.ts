import { describe, expect, it } from "vitest";
import {
  DESTINATIONS,
  ROUTE_TEXT,
  TABLE,
  compare,
  dotted,
  maskOf,
  routingFrames,
  statusLines,
  toInt,
  type RouteScenario,
} from "./frames";
import {
  SCENARIO_LABELS,
  chipW,
  hostText,
  legendText,
  stageLabel,
  tableCells,
  textW,
} from "./routing-demo";
import { NARROW, WIDE } from "./layout";

const SCENARIOS: RouteScenario[] = ["same", "longer", "default"];
const labels = (sc: RouteScenario) => routingFrames(sc, "ko").map((f) => stageLabel(f.state));
const ands = (sc: RouteScenario) => {
  const last = routingFrames(sc, "ko").at(-1)!.state;
  return last.rows.map((r) => r.and);
};

describe("라우팅 표 고르기 (NET-006)", () => {
  it("CASE-075 같은 서브넷: /0 과 /24 가 맞고 /24 가 이겨 목적지에게 바로", () => {
    const d = "192.168.0.30";
    expect(labels("same")).toEqual([
      `${d} | - | best -`,
      `${d} | 0.0.0.0/0 match | best 0.0.0.0/0`,
      `${d} | 10.20.0.0/16 nomatch | best 0.0.0.0/0`,
      `${d} | 10.20.30.64/26 nomatch | best 0.0.0.0/0`,
      `${d} | 192.168.0.0/24 match | best 192.168.0.0/24`,
      `${d} | 203.0.113.9/32 nomatch | best 192.168.0.0/24`,
      `${d} | 192.168.0.0/24 match | best 192.168.0.0/24 chosen`,
      `${d} | 192.168.0.0/24 match | best 192.168.0.0/24 chosen | ARP 192.168.0.30`,
    ]);
    expect(ands("same")).toEqual([
      "0.0.0.0",
      "192.168.0.0",
      "192.168.0.0",
      "192.168.0.0",
      "192.168.0.30",
    ]);
  });

  it("CASE-076 더 긴 접두사: 세 줄이 맞고 /26 이 이겨 R2 로, ARP 는 R2", () => {
    const l = labels("longer");
    expect(l).toHaveLength(8);
    expect(l[2]).toBe("10.20.30.77 | 10.20.0.0/16 match | best 10.20.0.0/16");
    expect(l[3]).toBe("10.20.30.77 | 10.20.30.64/26 match | best 10.20.30.64/26");
    expect(l[7]).toBe(
      "10.20.30.77 | 10.20.30.64/26 match | best 10.20.30.64/26 chosen | ARP 192.168.0.254",
    );
    expect(ands("longer")).toEqual([
      "0.0.0.0",
      "10.20.0.0",
      "10.20.30.64",
      "10.20.30.0",
      "10.20.30.77",
    ]);
    const f = routingFrames("longer", "ko");
    expect(f[6].caption).toContain("맞는 줄 3개");
    expect(statusLines(f[7].state, "ko")).toEqual([
      "고른 줄: 10.20.30.64/26 -> 다음 홉 192.168.0.254",
      "ARP 로 물을 주소: 192.168.0.254 (eth0)",
    ]);
  });

  it("CASE-077 기본 경로: /32 는 앞 27비트만 같아 안 맞고 기본 경로만 맞는다", () => {
    const l = labels("default");
    expect(l[5]).toBe("203.0.113.20 | 203.0.113.9/32 nomatch | best 0.0.0.0/0");
    expect(l[7]).toBe("203.0.113.20 | 0.0.0.0/0 match | best 0.0.0.0/0 chosen | ARP 192.168.0.1");
    expect(ands("default")).toEqual([
      "0.0.0.0",
      "203.0.0.0",
      "203.0.113.0",
      "203.0.113.0",
      "203.0.113.20",
    ]);
    const f = routingFrames("default", "ko");
    expect(f[5].caption).toContain("앞 27 비트는 같지만 28번째 비트가 달라");
    expect(f[5].state.cmp!.diff).toEqual([27, 28, 29, 31]);
    expect(f[6].caption).toContain("맞는 줄은 0.0.0.0/0 하나");
  });

  it("목적지 2진수와 비트 비교는 정수 계산과 같다", () => {
    const f = (sc: RouteScenario) => routingFrames(sc, "ko")[0].state.dstBits;
    expect(f("same")).toBe("11000000.10101000.00000000.00011110");
    expect(f("longer")).toBe("00001010.00010100.00011110.01001101");
    expect(f("default")).toBe("11001011.00000000.01110001.00010100");
    for (const sc of SCENARIOS)
      for (const r of TABLE) {
        const c = compare(DESTINATIONS[sc], r);
        const want = (toInt(DESTINATIONS[sc]) & maskOf(r.len)) >>> 0 === toInt(r.net);
        expect(c.equal).toBe(want);
        expect(c.diff.length === 0).toBe(want);
      }
    expect(dotted(maskOf(26))).toBe("255.255.255.192");
    expect(dotted(maskOf(0))).toBe("0.0.0.0");
    expect(dotted(maskOf(32))).toBe("255.255.255.255");
  });

  it("두 언어의 단계 수가 같고 설명이 비지 않는다", () => {
    for (const sc of SCENARIOS) {
      const ko = routingFrames(sc, "ko");
      const en = routingFrames(sc, "en");
      expect(ko).toHaveLength(8);
      expect(en).toHaveLength(8);
      for (const f of [...ko, ...en]) expect(f.caption.length).toBeGreaterThan(10);
    }
  });
});

describe("라우팅 장면 배치 (넓은 640, 좁은 400)", () => {
  it("표 칸, 칩, 비트 줄, 상태 줄이 제자리에 든다", () => {
    for (const l of [WIDE, NARROW])
      for (const loc of ["ko", "en"] as const) {
        const t = ROUTE_TEXT[loc];
        const head = l.table.merged ? t.headNarrow : t.head;
        expect(head).toHaveLength(l.table.cols.length);
        head.forEach((h, c) =>
          expect(textW(h, 11) + 6, `${l.w} ${loc} ${h}`).toBeLessThanOrEqual(l.table.cols[c]),
        );
        for (const name of t.bitNames)
          expect(textW(name, 12) + 6, `${l.w} ${name}`).toBeLessThanOrEqual(l.bit.binX - l.left);
        const binEnd = l.bit.binX + 35 * l.bit.charW;
        if (l.bit.dotX !== null) {
          expect(l.bit.dotX).toBeGreaterThanOrEqual(binEnd + 8);
          expect(l.bit.dotX + textW("255.255.255.192", 12) + 6).toBeLessThanOrEqual(l.bit.chipX);
        } else expect(l.bit.chipX).toBeGreaterThanOrEqual(binEnd + 4);
        for (const w of [t.equal, t.differ])
          expect(l.bit.chipX + chipW(w), `${l.w} ${loc} ${w}`).toBeLessThanOrEqual(l.right);
        const title = textW(`${t.dst} 203.0.113.20`, 13);
        expect(l.left + title + 12 + textW(hostText(), 11)).toBeLessThanOrEqual(l.right);
        if (l.legendY !== null)
          expect(textW(legendText(), 11)).toBeLessThanOrEqual(l.right - l.left);
        for (const sc of SCENARIOS)
          for (const f of routingFrames(sc, loc)) {
            for (const row of tableCells(f.state, l, loc))
              row.forEach((v, c) => {
                const w = c === row.length - 1 && v === t.match ? chipW(v) : textW(v, 12);
                expect(w + 6, `${l.w} ${loc} ${v}`).toBeLessThanOrEqual(l.table.cols[c]);
              });
            for (const line of statusLines(f.state, loc))
              expect(textW(line, 12), `${l.w} ${loc} ${line}`).toBeLessThanOrEqual(
                l.right - l.left,
              );
          }
        expect(l.statusY[1] + 8).toBeLessThanOrEqual(l.h);
        expect(l.left).toBeGreaterThanOrEqual(12);
        expect(l.right).toBeLessThanOrEqual(l.w - 12);
      }
    for (const loc of ["ko", "en"] as const)
      for (const sc of SCENARIOS) expect(SCENARIO_LABELS[loc][sc]).toBeTruthy();
  });
});
