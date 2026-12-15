import { describe, expect, it } from "vitest";
import {
  LAYER_EXAMPLES,
  LAYER_NAMES,
  OSI_SCENARIOS,
  TCPIP_LAYERS,
  byteLines,
  osiFrames,
  utf8Hex,
} from "./frames";
import {
  CALLOUT_GAP,
  GROUP_PAD,
  NARROW,
  MID_LEFT,
  MID_RIGHT,
  PDU_MAX_W,
  ROW_H,
  STACK_BOTTOM,
  STACK_TOP,
  VIEW_W,
  WIRE_Y,
  bitsWidth,
  calloutLeft,
  calloutWidth,
  groupSpan,
  monoWidth,
  nestLayout,
  placePdu,
  rowY,
  stripWidth,
} from "./layout";

const web = OSI_SCENARIOS.find((s) => s.id === "tcpip")!;
const osi = OSI_SCENARIOS.find((s) => s.id === "osi")!;
const labels = (parts: readonly { label: string }[]) => parts.map((p) => p.label).join(" ");

describe("osiFrames", () => {
  it("웹 요청: 보내는 쪽 7단계 + 매체 1단계 + 받는 쪽 7단계", () => {
    const frames = osiFrames(web);
    expect(frames).toHaveLength(15);
    expect(frames.map((f) => `${f.state.side[0]}${f.state.layer ?? "-"}`).join(" ")).toBe(
      "s7 s6 s5 s4 s3 s2 s1 w- r1 r2 r3 r4 r5 r6 r7",
    );
  });

  it("웹 요청: 헤더는 바깥쪽에 쌓이고 트레일러는 2계층에서 뒤에 붙는다 (CASE-014)", () => {
    const frames = osiFrames(web);
    expect(labels(frames[0].state.parts)).toBe("Hello World");
    expect(labels(frames[3].state.parts)).toBe("TCP Hello World");
    expect(labels(frames[4].state.parts)).toBe("IP TCP Hello World");
    expect(labels(frames[5].state.parts)).toBe("ETH IP TCP Hello World FCS");
    // 5, 6계층은 이 예에서 아무것도 붙이지 않는다
    expect(frames[1].state.changed).toEqual([]);
    expect(frames[2].state.changed).toEqual([]);
    // 1계층과 매체는 비트로 본다
    expect(frames[6].state.bits).toBe(true);
    expect(frames[7].state.bits).toBe(true);
    expect(frames[8].state.bits).toBe(true);
  });

  it("받는 쪽은 같은 계층이 붙인 조각을 같은 계층에서 뗀다", () => {
    const frames = osiFrames(web);
    const receiver = frames.filter((f) => f.state.side === "receiver");
    expect(receiver.map((f) => `${f.state.layer}:${f.state.changed.join(",")}`)).toEqual([
      "1:",
      "2:h2,t2",
      "3:h3",
      "4:h4",
      "5:",
      "6:",
      "7:",
    ]);
    // 받는 쪽 7계층에는 처음 만든 데이터만 남는다
    expect(labels(frames.at(-1)!.state.parts)).toBe("Hello World");
  });

  it("OSI 모델: 7계층부터 2계층까지 계층마다 헤더 하나, 2계층은 트레일러도", () => {
    const frames = osiFrames(osi);
    expect(labels(frames[5].state.parts)).toBe("DH NH TH SH PH AH Hello World DT");
    for (const f of frames.slice(0, 6)) expect(f.state.changed.length).toBeGreaterThan(0);
    expect(frames[6].state.changed).toEqual([]);
  });

  it("보내는 쪽과 받는 쪽의 같은 계층은 같은 PDU 를 본다 (대칭)", () => {
    for (const scenario of OSI_SCENARIOS) {
      const frames = osiFrames(scenario);
      for (let layer = 1; layer <= 7; layer++) {
        const down = frames.find((f) => f.state.side === "sender" && f.state.layer === layer)!;
        const up = frames.find((f) => f.state.side === "receiver" && f.state.layer === layer)!;
        expect(labels(up.state.parts), `${scenario.id} L${layer}`).toBe(labels(down.state.parts));
      }
    }
  });

  it("두 언어 모두 단계마다 설명이 있고 값은 같다", () => {
    for (const scenario of OSI_SCENARIOS) {
      const ko = osiFrames(scenario, "ko");
      const en = osiFrames(scenario, "en");
      // 구성 한 줄(formula)과 말풍선(detail)만 언어별 문구이고 나머지 상태는 같다
      const strip = (state: (typeof ko)[number]["state"]) => ({
        ...state,
        formula: "",
        detail: "",
      });
      expect(en.map((f) => strip(f.state))).toEqual(ko.map((f) => strip(f.state)));
      for (const f of [...ko, ...en]) expect(f.state.formula.length).toBeGreaterThan(5);
      for (const f of [...ko, ...en]) expect(f.state.detail.length).toBeGreaterThan(5);
      for (const f of [...ko, ...en]) expect(f.caption.length).toBeGreaterThan(10);
    }
  });

  it("모든 단계에서 PDU 가 두 계층 더미 사이에 들어간다 (그림 겹침 방지)", () => {
    for (const scenario of OSI_SCENARIOS) {
      for (const f of osiFrames(scenario)) {
        expect(bitsWidth(f.state.parts, scenario.bitsSample, f.state.view)).toBeLessThanOrEqual(
          PDU_MAX_W,
        );
        expect(
          nestLayout(f.state.parts, f.state.view).w,
          `${scenario.id} ${f.state.side} ${f.state.layer}`,
        ).toBeLessThanOrEqual(PDU_MAX_W);
      }
    }
  });

  it("PDU 상자 안의 상자: 계층마다 감싸는 상자가 안쪽 PDU 를 모두 품는다", () => {
    const frames = osiFrames(web);
    const frame = frames.find((f) => f.state.side === "sender" && f.state.layer === 2)!;
    const { boxes, w, h } = nestLayout(frame.state.parts, frame.state.view);
    const wraps = boxes.filter((b) => b.kind === "wrap");
    // 2계층 프레임 상자 > 3계층 패킷 상자 > 4계층 세그먼트 상자 > 데이터
    expect(wraps.map((b) => b.layer)).toEqual([2, 3, 4]);
    expect(wraps[0]).toMatchObject({ x: 0, y: 0, w, h });
    const inside = (a: { x: number; y: number; w: number; h: number }, b: typeof a) =>
      a.x >= b.x && a.y >= b.y && a.x + a.w <= b.x + b.w && a.y + a.h <= b.y + b.h;
    for (let i = 1; i < wraps.length; i++) expect(inside(wraps[i], wraps[i - 1])).toBe(true);
    const data = boxes.find((b) => b.kind === "data")!;
    expect(inside(data, wraps[2])).toBe(true);
    // 각 계층의 헤더와 트레일러는 자기 상자 안, 안쪽 상자 밖에 있다
    const eth = boxes.find((b) => b.id === "h2")!;
    const fcs = boxes.find((b) => b.id === "t2")!;
    expect(inside(eth, wraps[0]) && !inside(eth, wraps[1])).toBe(true);
    expect(inside(fcs, wraps[0]) && !inside(fcs, wraps[1])).toBe(true);
    expect(eth.x).toBeLessThan(wraps[1].x);
    expect(fcs.x).toBeGreaterThanOrEqual(wraps[1].x + wraps[1].w);
  });

  it("같은 상자 안의 칸끼리는 겹치지 않는다", () => {
    for (const scenario of OSI_SCENARIOS) {
      for (const f of osiFrames(scenario)) {
        const solid = nestLayout(f.state.parts, f.state.view).boxes.filter(
          (b) => b.kind !== "wrap",
        );
        for (let i = 0; i < solid.length; i++)
          for (let j = i + 1; j < solid.length; j++) {
            const a = solid[i];
            const b = solid[j];
            const overlapX = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x);
            const overlapY = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
            expect(overlapX > 0 && overlapY > 0, `${scenario.id} ${a.id}/${b.id}`).toBe(false);
          }
      }
    }
  });

  it("PDU 구성 한 줄: 6계층에서 글자가 바이트가 되고, 2계층은 헤더 + 패킷 + 트레일러", () => {
    const frames = osiFrames(web);
    const at = (side: string, layer: number | null) =>
      frames.find((f) => f.state.side === side && f.state.layer === layer)!.state.formula;
    expect(at("sender", 7)).toBe("= 문자열 그 자체 (프로그램 안의 값)");
    expect(at("sender", 6)).toBe("= 문자열을 UTF-8 로 바꾼 11바이트 (헤더 없음)");
    expect(at("sender", 5)).toBe("= 위에서 받은 바이트 그대로 (헤더 없음)");
    expect(at("sender", 4)).toBe("= TCP 헤더 + 데이터 11바이트");
    expect(at("sender", 3)).toBe("= IP 헤더 + 세그먼트");
    expect(at("sender", 2)).toBe("= ETH 헤더 + 패킷 + FCS 트레일러");
    expect(at("receiver", 2)).toBe(at("sender", 2));
    expect(at("wire", null)).toContain("0 과 1");
    const pure = osiFrames(osi);
    expect(pure.find((f) => f.state.layer === 7)!.state.formula).toBe("= AH 헤더 + 문자열");
    expect(pure.find((f) => f.state.layer === 6)!.state.formula).toBe("= PH 헤더 + 7계층 PDU");
    expect(osiFrames(web, "en").find((f) => f.state.layer === 3)!.state.formula).toBe(
      "= IP header + segment",
    );
  });

  it("데이터는 7계층에서만 글자, 6계층부터 UTF-8 바이트 (H=48, 공백=20)", () => {
    expect(utf8Hex("Hello World")).toEqual([
      "48",
      "65",
      "6C",
      "6C",
      "6F",
      "20",
      "57",
      "6F",
      "72",
      "6C",
      "64",
    ]);
    expect(byteLines("Hello World")).toEqual(["48 65 6C 6C 6F 20", "57 6F 72 6C 64"]);
    for (const scenario of OSI_SCENARIOS) {
      for (const f of osiFrames(scenario)) {
        expect(f.state.view, `${scenario.id} ${f.state.side} ${f.state.layer}`).toBe(
          f.state.layer === 7 ? "text" : "bytes",
        );
      }
    }
    // 1계층 비트 예시는 데이터 첫 세 바이트 48 65 6C 의 비트다
    const bits = web.bitsSample.match(/[01]{8}/g)!;
    expect(bits.map((b) => parseInt(b, 2).toString(16).toUpperCase())).toEqual(["48", "65", "6C"]);
  });

  it("말풍선: 4, 3, 2계층은 이 예의 헤더 값을 보인다", () => {
    const frames = osiFrames(web);
    const at = (side: string, layer: number) =>
      frames.find((f) => f.state.side === side && f.state.layer === layer)!.state.detail;
    expect(at("sender", 4)).toBe("TCP 헤더: 출발 포트 50000, 도착 포트 5000");
    expect(at("sender", 3)).toBe("IP 헤더: 출발 192.0.2.10, 도착 198.51.100.20, 프로토콜 6");
    // 문서용 MAC 범위 00-00-5E-00-53-00 ~ FF (RFC 9542)
    expect(at("sender", 2)).toBe("ETH 헤더: 도착 MAC 00:00:5E:00:53:02, 종류 0x0800");
    expect(at("receiver", 4)).toContain("5000");
  });
});

describe("OSI 장면 배치", () => {
  it("TCP/IP 4계층 묶음: 응용 7~5, 전송 4, 인터넷 3, 링크 2~1 (RFC 1122)", () => {
    expect(TCPIP_LAYERS.map((g) => `${g.id}:${g.from}-${g.to}`)).toEqual([
      "app:7-5",
      "transport:4-4",
      "internet:3-3",
      "link:2-1",
    ]);
    // 칸은 위에서 아래로 7 -> 1, 겹치지 않고, 각 칸은 자기 묶음 틀 안에 있다
    for (let layer = 7; layer > 1; layer--)
      expect(rowY(layer - 1)).toBeGreaterThanOrEqual(rowY(layer) + ROW_H);
    for (const g of TCPIP_LAYERS) {
      const span = groupSpan(g.id);
      for (let layer = g.from; layer >= g.to; layer--) {
        expect(rowY(layer)).toBeGreaterThan(span.top);
        expect(rowY(layer) + ROW_H).toBeLessThanOrEqual(span.bottom);
      }
    }
    expect(STACK_BOTTOM).toBeLessThan(WIRE_Y);
  });

  it("모든 단계에서 PDU, 말풍선, 아래 두 줄이 계층 더미 위쪽과 매체 선 사이에 있고 PDU 는 자기 칸에 걸친다", () => {
    for (const scenario of OSI_SCENARIOS) {
      for (const locale of ["ko", "en"] as const) {
        for (const f of osiFrames(scenario, locale)) {
          const where = `${scenario.id} ${locale} ${f.state.side} ${f.state.layer}`;
          const p = placePdu(f.state, scenario.bitsSample);
          if (f.state.layer !== null) {
            expect(p.top - p.above, where).toBeGreaterThanOrEqual(STACK_TOP - 4);
            expect(p.top + p.h + p.below, where).toBeLessThanOrEqual(WIRE_Y - 8);
            const row = rowY(f.state.layer);
            expect(p.top < row + ROW_H && p.top + p.h > row, where).toBe(true);
          }
          expect(p.x0, where).toBeGreaterThanOrEqual(MID_LEFT);
          expect(p.x0 + p.w, where).toBeLessThanOrEqual(MID_RIGHT);
        }
      }
    }
  });

  it("말풍선, 구성 한 줄, 글자 -> 바이트 표는 두 계층 더미 사이에 들어간다 (두 언어)", () => {
    for (const scenario of OSI_SCENARIOS) {
      for (const locale of ["ko", "en"] as const) {
        for (const f of osiFrames(scenario, locale)) {
          const where = `${scenario.id} ${locale} ${f.state.side} ${f.state.layer}`;
          expect(calloutWidth(f.state.detail), `${where} ${f.state.detail}`).toBeLessThanOrEqual(
            PDU_MAX_W,
          );
          const left = calloutLeft(f.state.detail, MID_LEFT);
          expect(left, where).toBeGreaterThanOrEqual(MID_LEFT);
          expect(left + calloutWidth(f.state.detail), where).toBeLessThanOrEqual(MID_RIGHT);
          expect(monoWidth(f.state.formula, 12), `${where} ${f.state.formula}`).toBeLessThanOrEqual(
            PDU_MAX_W,
          );
        }
      }
      // 표 왼쪽에 줄 이름(UTF-8)을 둘 자리까지
      expect(stripWidth(scenario.data) + 2 * 40).toBeLessThanOrEqual(PDU_MAX_W);
    }
    expect(VIEW_W).toBeLessThanOrEqual(688);
    expect(CALLOUT_GAP).toBeGreaterThan(0);
  });

  it("좁은 배치: 두 더미가 나란히 그림 안에, 매체 선은 더미 아래, PDU 띠는 매체 글자 아래, 범례는 띠 아래", () => {
    const l = NARROW;
    // 묶음 틀(칸 바깥 GROUP_PAD)까지 그림 안, 두 더미는 겹치지 않는다
    expect(l.leftX - GROUP_PAD).toBeGreaterThanOrEqual(4);
    expect(l.rightX + l.stackW + GROUP_PAD).toBeLessThanOrEqual(l.w - 4);
    expect(l.leftX + l.stackW + GROUP_PAD).toBeLessThan(l.rightX - GROUP_PAD - 4);
    for (const layer of [7, 6, 5, 4, 3, 2, 1]) {
      for (const text of [`${layer} ${LAYER_NAMES[layer].en}`, `${layer} ${LAYER_NAMES[layer].ko}`])
        expect(8 + monoWidth(text, 14), text).toBeLessThan(l.stackW - 4);
      for (const loc of ["ko", "en"] as const)
        expect(8 + monoWidth(LAYER_EXAMPLES[layer][loc], 11)).toBeLessThan(l.stackW - 4);
    }
    expect(groupSpan("link").bottom).toBeLessThan(l.wireY);
    expect(l.wireLabelY).toBeGreaterThan(l.wireY);
    expect(l.bandTop!).toBeGreaterThan(l.wireLabelY + 4);
    for (const scenario of OSI_SCENARIOS) {
      for (const locale of ["ko", "en"] as const) {
        for (const f of osiFrames(scenario, locale)) {
          const where = `${scenario.id} ${locale} ${f.state.side} ${f.state.layer}`;
          const p = placePdu(f.state, scenario.bitsSample, l);
          expect(p.top - p.above, where).toBeGreaterThanOrEqual(l.bandTop!);
          expect(p.top + p.h + p.below, where).toBeLessThanOrEqual(l.legendTop - 4);
          expect(p.x0, where).toBeGreaterThanOrEqual(l.midLeft);
          expect(p.x0 + p.w, where).toBeLessThanOrEqual(l.midRight);
          const w = calloutWidth(f.state.detail);
          expect(w, `${where} ${f.state.detail}`).toBeLessThanOrEqual(l.midRight - l.midLeft);
          const left = calloutLeft(f.state.detail, l.midLeft, l);
          expect(left, where).toBeGreaterThanOrEqual(l.midLeft);
          expect(left + w, where).toBeLessThanOrEqual(l.midRight);
          expect(monoWidth(f.state.formula, 12), where).toBeLessThanOrEqual(l.midRight - l.midLeft);
        }
      }
      expect(stripWidth(scenario.data) + 2 * 40).toBeLessThanOrEqual(l.midRight - l.midLeft);
    }
    expect(l.legendTop + 2 * 18 + 10).toBeLessThanOrEqual(l.h);
  });
});
