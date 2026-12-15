// 포트와 소켓 장면 배치 검사: 모든 시나리오, 모든 단계, 두 언어, 두 배치에서 글자가 칸과 상자 안에 든다.
import { describe, expect, it } from "vitest";
import { SCENARIOS, portsFrames } from "./frames";
import {
  CAP,
  CHIP_H,
  HEAD_H,
  STATE_W,
  PORTS_SCENE_TEXT,
  callParts,
  chipW,
  localText,
  narrow,
  ownerCell,
  packetLines,
  peerText,
  procText,
  rowTop,
  stateLabel,
  textW,
  wide,
  type Geometry,
} from "./layout";

const LOCALES = ["ko", "en"] as const;
const all = () =>
  LOCALES.flatMap((locale) =>
    SCENARIOS.flatMap((sc) =>
      portsFrames(sc, locale).map((f, i) => ({ locale, sc, i, s: f.state })),
    ),
  );

describe.each([
  ["wide", wide()],
  ["narrow", narrow()],
] as [string, Geometry][])("%s", (_, g) => {
  it("상자와 띠가 겹치지 않고 그림 안에 든다", () => {
    const boxes = [g.hosts.server, g.hosts.h1, g.hosts.h2, g.packet, g.call];
    for (let i = 1; i < boxes.length; i++)
      expect(boxes[i].y).toBeGreaterThanOrEqual(boxes[i - 1].y + boxes[i - 1].h);
    for (const b of boxes) {
      expect(b.x).toBeGreaterThanOrEqual(8);
      expect(b.x + b.w).toBeLessThanOrEqual(g.w - 8);
    }
    expect(g.call.y + g.call.h).toBeLessThanOrEqual(g.h);
  });

  it("소켓 수가 상자 칸 수를 넘지 않는다", () => {
    for (const { s } of all())
      for (const h of s.hosts) expect(h.socks.length).toBeLessThanOrEqual(CAP[h.id]);
  });

  it("줄의 칸 글자가 다음 칸에 닿지 않고 상자 안에 든다", () => {
    const c = g.col;
    const inner = g.hosts.server.w - 8;
    for (const { s, locale } of all()) {
      for (const h of s.hosts) {
        for (const k of h.socks) {
          const o = ownerCell(k, locale);
          expect(c.owner + textW(o.text, o.dim ? 11 : g.px)).toBeLessThan(c.proto - 4);
          expect(c.proto + textW(k.proto, g.px)).toBeLessThan(c.state - 4);
          expect(chipW(stateLabel(k.state))).toBeLessThanOrEqual(STATE_W);
          if (g.narrow) {
            const t = PORTS_SCENE_TEXT[locale].head;
            expect(c.local + textW(t.local, 11) + 4 + textW(localText(k), g.px)).toBeLessThan(
              c.peer - 4,
            );
            expect(c.peer + textW(t.peer, 11) + 4 + textW(peerText(k), g.px)).toBeLessThan(inner);
            expect(c.state + STATE_W).toBeLessThan(c.reuse - 4);
          } else {
            expect(c.local + textW(localText(k), g.px)).toBeLessThan(c.peer - 4);
            expect(c.peer + textW(peerText(k), g.px)).toBeLessThan(c.reuse - 4);
          }
          expect(c.reuse + textW("reuse", 11)).toBeLessThan(c.timer - 2);
          if (k.timer !== null) expect(c.timer + textW(`${k.timer}s`, g.px)).toBeLessThan(inner);
        }
      }
    }
  });

  it("칸 머리 글자가 다음 칸에 닿지 않는다", () => {
    for (const locale of LOCALES) {
      const t = PORTS_SCENE_TEXT[locale].head;
      const c = g.col;
      expect(c.owner + textW(t.owner, 11)).toBeLessThan(c.proto - 4);
      expect(c.proto + textW(t.proto, 11)).toBeLessThan(c.state - 4);
      if (!g.narrow) {
        expect(c.local + textW(t.local, 11)).toBeLessThan(c.peer);
      }
    }
  });

  it("상자 머리의 역할과 주소, 프로세스 목록이 겹치지 않는다", () => {
    for (const { s, locale } of all()) {
      for (const h of s.hosts) {
        const box = g.hosts[h.id];
        const left = 12 + textW(PORTS_SCENE_TEXT[locale].role[h.id], 11) + 4 + textW(h.addr, 13);
        const right = box.w - 8 - textW(procText(h), 11);
        expect(left).toBeLessThan(right - 8);
      }
    }
  });

  it("조각 띠와 호출 띠의 글자가 띠 안에 든다", () => {
    for (const { s, locale } of all()) {
      const lines = packetLines(s, locale, g);
      expect(lines.length).toBeLessThanOrEqual(g.narrow ? 2 : 1);
      for (const [i, l] of lines.entries()) {
        const x0 =
          12 +
          (i === 0 ? chipW(s.packet!.kind) + 8 : chipW(s.packet!.kind) + 8 + textW("  ", g.px));
        expect(x0 + textW(l, g.px)).toBeLessThan(g.packet.w - 8);
      }
      const c = callParts(s);
      if (!c) continue;
      const head = 12 + textW(c.head, g.px) + 6;
      const res = c.ok ? textW(c.result, g.px) : chipW(c.result);
      expect(head + res).toBeLessThan(g.call.w - 8);
      if (c.java) {
        const jx = g.narrow ? 12 : head + res + 8;
        expect(jx + textW(c.java, 11)).toBeLessThan(g.call.w - 8);
      }
    }
  });

  it("줄 높이 안에 칩이 들어간다", () => {
    expect(g.rh).toBeGreaterThanOrEqual(CHIP_H + 4);
    expect(rowTop(g, g.hosts.server, CAP.server)).toBeLessThanOrEqual(
      g.hosts.server.y + g.hosts.server.h,
    );
    expect(HEAD_H).toBeGreaterThanOrEqual(CHIP_H);
  });
});

describe("칸 사이", () => {
  it("상태 칩 다음 칸과 떨어져 있다", () => {
    const w = wide().col;
    expect(w.state + STATE_W).toBeLessThan(w.local - 4);
  });
});
