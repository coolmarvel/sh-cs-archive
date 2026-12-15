import { describe, expect, it } from "vitest";
import { ADDR, NAT_TEXT, epText, natFrames, type NatScenario } from "./frames";
import { NARROW, ROWS_MAX, WIDE, colX, rowTop, tableW, textW, type Box } from "./layout";
import { routeText, ruleText, stageLabel } from "./nat-demo";

const SCENARIOS: NatScenario[] = ["outbound", "samePort", "inbound"];
const ko = (s: NatScenario) => natFrames(s, "ko");

describe("NAT 프레임", () => {
  it("시나리오마다 단계 수: 7, 8, 9", () => {
    expect(SCENARIOS.map((s) => ko(s).length)).toEqual([7, 8, 9]);
    for (const s of SCENARIOS) expect(natFrames(s, "en").length).toBe(ko(s).length);
  });

  it("CASE-090 나가는 연결: 바깥 포트 50000 을 그대로 쓰고 답장에서 목적지를 되돌린다", () => {
    const f = ko("outbound").map((x) => x.state);
    expect(f[0].packet).toBeNull();
    expect(f[0].rows).toEqual([]);
    expect(f[2].newRow).toBe(0);
    expect(f[2].rows.map((r) => epText(r.outside))).toEqual(["198.51.100.40:50000"]);
    expect(epText(f[3].packet!.src)).toBe("198.51.100.40:50000");
    expect(f[3].packet!.changed).toEqual(["src"]);
    expect(f[3].sums).toBe("TTL 64 -> 63, IP beda -> 5631, TCP 1774 -> adca");
    expect(f[5].hitRow).toBe(0);
    expect(epText(f[6].packet!.dst)).toBe("192.168.0.10:50000");
    expect(f[6].packet!.changed).toEqual(["dst"]);
    expect(f[6].packet!.to).toBe("A");
    expect(f[6].rows).toHaveLength(1);
  });

  it("CASE-091 두 PC 같은 포트: B 는 3732 를 받고 답은 각자에게 간다", () => {
    const f = ko("samePort").map((x) => x.state);
    expect(f[0].rows).toHaveLength(1);
    expect(epText(f[1].packet!.src)).toBe("192.168.0.20:50000");
    expect(f[2].newRow).toBe(1);
    expect(f[2].rows[1].outside.port).toBe(3732);
    expect(f[2].rows[1].outside.port).not.toBe(f[2].rows[0].outside.port);
    expect(epText(f[3].packet!.src)).toBe("198.51.100.40:3732");
    expect(f[3].sums).toBe("TCP 9c75 -> e792");
    expect(f[5].hitRow).toBe(1);
    expect(f[6].packet!.to).toBe("B");
    expect(epText(f[6].packet!.dst)).toBe("192.168.0.20:50000");
    expect(f[7].packet!.to).toBe("A");
    expect(f[7].packet!.kind).toBe("data");
    expect(f[7].hitRow).toBe(0);
    expect(epText(f[7].packet!.dst)).toBe("192.168.0.10:50000");
  });

  it("CASE-092 들어오는 연결: 규칙 없으면 막고, 포트 포워딩 뒤에는 목적지만 바꾼다", () => {
    const f = ko("inbound").map((x) => x.state);
    expect(f[2].packet!.blocked).toBe(true);
    expect(f[2].rows).toEqual([]);
    expect(f[2].rule).toBeNull();
    expect(f[3].packet).toBeNull();
    expect(f[3].ruleNew).toBe(true);
    expect(f[3].rule).toEqual({ port: 8080, to: { ip: ADDR.B, port: 80 } });
    expect(f[5].newRow).toBe(0);
    expect(f[5].rows[0].via).toBe("forward");
    expect(epText(f[6].packet!.src)).toBe("192.0.2.77:40000");
    expect(epText(f[6].packet!.dst)).toBe("192.168.0.20:80");
    expect(f[6].packet!.changed).toEqual(["dst"]);
    expect(f[7].hitRow).toBe(0);
    expect(epText(f[8].packet!.src)).toBe("198.51.100.40:8080");
    expect(f[8].packet!.changed).toEqual(["src"]);
    expect(f[8].packet!.to).toBe("C");
  });

  it("어느 단계에서도 두 줄의 (바깥, 상대) 가 같지 않다", () => {
    for (const s of SCENARIOS)
      for (const { state } of ko(s)) {
        const keys = state.rows.map((r) => `${epText(r.outside)} ${epText(r.peer)}`);
        expect(new Set(keys).size).toBe(keys.length);
        expect(state.rows.length).toBeLessThanOrEqual(ROWS_MAX);
      }
  });

  it("R 이 안쪽으로 넘기는 단계는 앞 단계에서 줄을 찾았거나 적었다", () => {
    for (const s of SCENARIOS) {
      const f = ko(s).map((x) => x.state);
      f.forEach((st, i) => {
        const p = st.packet;
        if (!p || p.from !== "R" || !["A", "B"].includes(p.to)) return;
        const prev = f[i - 1];
        expect(
          st.hitRow !== null || prev.hitRow !== null || prev.newRow !== null,
          `${s} ${i}`,
        ).toBe(true);
      });
    }
  });

  it("두 언어 단계 설명에 em-dash 와 유니코드 화살표가 없다", () => {
    for (const s of SCENARIOS)
      for (const lc of ["ko", "en"] as const)
        for (const f of natFrames(s, lc)) expect(f.caption).not.toMatch(/[\u2014\u2190-\u21ff]/);
  });

  it("장면 요약에 패킷과 표가 들어간다", () => {
    const last = ko("samePort").at(-1)!.state;
    expect(stageLabel(last)).toBe(
      "data R -> A in 203.0.113.80:443 -> 192.168.0.10:50000 | 1: 192.168.0.10:50000 198.51.100.40:50000 203.0.113.80:443 out, 2: 192.168.0.20:50000 198.51.100.40:3732 203.0.113.80:443 out | rule -",
    );
  });
});

const inside = (inner: { x: number; w: number }, outer: { x: number; w: number }) =>
  inner.x >= outer.x && inner.x + inner.w <= outer.x + outer.w;
const PAD = 8;

describe.each([
  ["넓은 배치", WIDE],
  ["좁은 배치", NARROW],
])("NAT %s", (_name, l) => {
  it("호스트는 제 영역 안, R 은 두 영역과 겹치지 않는다", () => {
    for (const h of ["A", "B"] as const) expect(inside(l.hosts[h], l.inside)).toBe(true);
    for (const h of ["S", "C"] as const) expect(inside(l.hosts[h], l.outside)).toBe(true);
    const r = l.router;
    const overlapY = (a: Box, b: Box) => a.y < b.y + b.h && b.y < a.y + a.h;
    const overlapX = (a: Box, b: Box) => a.x < b.x + b.w && b.x < a.x + a.w;
    for (const z of [l.inside, l.outside]) expect(overlapX(r, z) && overlapY(r, z)).toBe(false);
  });

  it("호스트와 R 의 글자가 상자 안에 든다", () => {
    for (const h of ["A", "B", "S", "C"] as const) {
      const b = l.hosts[h];
      const ip = ADDR[h];
      expect(38 + textW(ip, 12) + PAD).toBeLessThanOrEqual(b.w);
    }
    for (const lc of ["ko", "en"] as const) {
      const word = lc === "ko" ? "밖 " : "out ";
      expect(l.routerIpX + textW(word + ADDR.ROUT, 12)).toBeLessThanOrEqual(
        l.router.x + l.router.w - 6,
      );
    }
  });

  it("링크는 호스트와 R 의 가장자리를 잇는다", () => {
    for (const h of ["A", "B", "S", "C"] as const) {
      const k = l.links[h];
      const b = l.hosts[h];
      const r = l.router;
      // 호스트 쪽 끝은 호스트 가장자리, R 쪽 끝은 R 가장자리 위
      const onEdge = (x: number, y: number, box: Box) =>
        (x >= box.x - 0.5 && x <= box.x + box.w + 0.5 && (y === box.y || y === box.y + box.h)) ||
        (y >= box.y - 0.5 && y <= box.y + box.h + 0.5 && (x === box.x || x === box.x + box.w));
      expect(onEdge(k.x1, k.y1, b), `${h} 호스트 쪽`).toBe(true);
      expect(onEdge(k.x2, k.y2, r), `${h} R 쪽`).toBe(true);
    }
  });

  it("패킷 줄: 칩, 출발 칸, 도착 칸, 구간 글자가 들어가고 겹치지 않는다", () => {
    for (const lc of ["ko", "en"] as const) {
      const t = NAT_TEXT[lc];
      const longest = "198.51.100.40:50000";
      for (const label of [t.from, t.to])
        expect(PAD + textW(`${label} ${longest}`, 12) + PAD).toBeLessThanOrEqual(l.srcBox.w);
      for (const k of Object.values(t.kind))
        expect(textW(k, 12) + 12).toBeLessThanOrEqual(l.kindChip.w);
      const route = Math.max(
        textW(t.blocked, 12),
        textW(routeText({ leg: "at" } as never, lc), 12),
        textW("SYN-ACK", 12),
      );
      expect(l.routeX + route).toBeLessThanOrEqual(l.w - 4);
    }
    expect(l.kindChip.x + l.kindChip.w).toBeLessThan(l.narrow ? l.routeX : l.srcBox.x);
    expect(l.srcBox.x + l.srcBox.w).toBeLessThan(l.dstBox.x);
    expect(l.dstBox.x + l.dstBox.w).toBeLessThanOrEqual(l.w - 8);
    if (!l.narrow) expect(l.dstBox.x + l.dstBox.w).toBeLessThan(l.routeX);
    expect(l.kindChip.y).toBeGreaterThan(
      Math.max(l.inside.y + l.inside.h, l.outside.y + l.outside.h),
    );
  });

  it("체크섬과 규칙 줄이 표 폭 안에 든다", () => {
    const sums = ["TTL 64 -> 63, IP beda -> 5631, TCP 1774 -> adca"];
    for (const lc of ["ko", "en"] as const) {
      const prefix = l.notePrefix ? (lc === "ko" ? "다시 계산한 값: " : "recomputed: ") : "";
      for (const s of sums) expect(8 + textW(prefix + s, 12)).toBeLessThanOrEqual(tableW(l));
      const f = natFrames("inbound", lc).at(-1)!.state;
      expect(8 + textW(ruleText(f, lc), 12) + 8).toBeLessThanOrEqual(tableW(l));
    }
    expect(l.noteY).toBeGreaterThan(Math.max(l.srcBox.y, l.dstBox.y) + l.srcBox.h + 12);
    expect(l.tableTitleY).toBeGreaterThan(l.noteY + 6 + 12);
  });

  it("NAT 표: 칸 글자가 열 폭 안에 들고, 표가 그림 안에 든다", () => {
    const widest = ["192.168.0.10:50000", "198.51.100.40:50000", "203.0.113.80:443"];
    expect(textW(widest[0], 12) + PAD).toBeLessThanOrEqual(l.cols[1]);
    expect(textW(widest[1], 12) + PAD).toBeLessThanOrEqual(l.cols[2]);
    for (const lc of ["ko", "en"] as const) {
      const t = NAT_TEXT[lc];
      const viaCol = l.cols.at(-1)!;
      for (const v of Object.values(t.via)) expect(textW(v, 12) + PAD).toBeLessThanOrEqual(viaCol);
      const head = l.narrow
        ? [t.head.inside, t.head.outside, t.head.via]
        : [t.head.inside, t.head.outside, t.head.peer, t.head.via];
      head.forEach((h, i) => expect(textW(h, 11) + PAD).toBeLessThanOrEqual(l.cols[i + 1]));
      if (l.narrow)
        expect(PAD + textW(`${t.peer} ${widest[2]}`, 12)).toBeLessThanOrEqual(
          tableW(l) - l.cols[0],
        );
    }
    if (!l.narrow) expect(textW(widest[2], 12) + PAD).toBeLessThanOrEqual(l.cols[3]);
    expect(colX(l, l.cols.length - 1) + l.cols.at(-1)!).toBeLessThanOrEqual(l.w - 8);
    expect(rowTop(l, ROWS_MAX)).toBeLessThanOrEqual(l.h - 6);
    expect(l.headY).toBeGreaterThan(l.tableTitleY);
  });
});
