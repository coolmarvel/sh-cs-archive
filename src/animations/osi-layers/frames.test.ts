import { describe, expect, it } from "vitest";
import { OSI_SCENARIOS, osiFrames } from "./frames";
import { PDU_MAX_W, bitsWidth, nestLayout } from "./layout";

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
      // 구성 한 줄(formula)만 언어별 문구이고 나머지 상태는 같다
      const strip = (state: (typeof ko)[number]["state"]) => ({ ...state, formula: "" });
      expect(en.map((f) => strip(f.state))).toEqual(ko.map((f) => strip(f.state)));
      for (const f of [...ko, ...en]) expect(f.state.formula.length).toBeGreaterThan(5);
      for (const f of [...ko, ...en]) expect(f.caption.length).toBeGreaterThan(10);
    }
  });

  it("모든 단계에서 PDU 가 두 계층 더미 사이에 들어간다 (그림 겹침 방지)", () => {
    for (const scenario of OSI_SCENARIOS) {
      for (const f of osiFrames(scenario)) {
        expect(bitsWidth(f.state.parts, scenario.bitsSample)).toBeLessThanOrEqual(PDU_MAX_W);
        expect(
          nestLayout(f.state.parts).w,
          `${scenario.id} ${f.state.side} ${f.state.layer}`,
        ).toBeLessThanOrEqual(PDU_MAX_W);
      }
    }
  });

  it("PDU 상자 안의 상자: 계층마다 감싸는 상자가 안쪽 PDU 를 모두 품는다", () => {
    const frames = osiFrames(web);
    const frame = frames.find((f) => f.state.side === "sender" && f.state.layer === 2)!;
    const { boxes, w, h } = nestLayout(frame.state.parts);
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
        const solid = nestLayout(f.state.parts).boxes.filter((b) => b.kind !== "wrap");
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

  it("PDU 구성 한 줄: 2계층은 헤더 + 패킷 + 트레일러, 매체는 비트", () => {
    const frames = osiFrames(web);
    const at = (side: string, layer: number | null) =>
      frames.find((f) => f.state.side === side && f.state.layer === layer)!.state.formula;
    expect(at("sender", 7)).toBe("= 보낼 데이터 Hello World 그 자체");
    expect(at("sender", 4)).toBe("= TCP 헤더 + 데이터 Hello World");
    expect(at("sender", 5)).toBe("= 데이터 Hello World 그대로 (헤더 없음)");
    expect(at("sender", 3)).toBe("= IP 헤더 + 세그먼트");
    expect(at("sender", 2)).toBe("= ETH 헤더 + 패킷 + FCS 트레일러");
    expect(at("receiver", 2)).toBe(at("sender", 2));
    expect(at("wire", null)).toContain("0 과 1");
    const pure = osiFrames(osi);
    expect(pure.find((f) => f.state.layer === 6)!.state.formula).toBe("= PH 헤더 + 7계층 PDU");
    expect(osiFrames(web, "en").find((f) => f.state.layer === 3)!.state.formula).toBe(
      "= IP header + segment",
    );
  });
});
