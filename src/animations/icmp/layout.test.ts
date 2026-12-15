// ICMP 장면 배치 검사 (ADR-0008): 두 배치 모두 모든 시나리오, 두 언어, 모든 단계에서 글자가 칸 안에 들고
// 칸끼리 겹치지 않는지. 글자 폭은 textW 어림(한글 1em, 그 밖 0.6em).
import { describe, expect, it } from "vitest";
import { boxText, ICMP_SCENARIOS, ICMP_SCENE_TEXT, termRows } from "./icmp-demo";
import { LINK_MTU, NODES, NODE_ORDER, icmpFrames, packetName } from "./frames";
import {
  BOX_PX,
  CHIP_H,
  CHIP_W,
  LINE,
  NARROW,
  TIP,
  WIDE,
  chipX,
  linkMid,
  termCols,
  termH,
  textW,
  wrapTerm,
  type IcmpLayout,
} from "./layout";

const LAYOUTS: [string, IcmpLayout][] = [
  ["wide", WIDE],
  ["narrow", NARROW],
];
const LOCALES = ["ko", "en"] as const;

const all = () =>
  ICMP_SCENARIOS.flatMap((sc) =>
    LOCALES.flatMap((locale) =>
      icmpFrames(sc, locale).map((f, i) => ({ f, locale, where: `${sc} ${locale} ${i}` })),
    ),
  );

describe("wrapTerm", () => {
  it("쉼표 뒤에서 먼저 접고, 이어지는 줄은 두 칸 들여 쓴다", () => {
    expect(
      wrapTerm("traceroute to 10.0.3.10 (10.0.3.10), 30 hops max, 60 byte packets", 54),
    ).toEqual(["traceroute to 10.0.3.10 (10.0.3.10), 30 hops max,", "  60 byte packets"]);
  });
  it('"=" 양옆은 갈라지지 않는다', () => {
    expect(wrapTerm("From 10.0.2.1 icmp_seq=1 Frag needed and DF set (mtu = 1400)", 54)).toEqual([
      "From 10.0.2.1 icmp_seq=1 Frag needed and DF set",
      "  (mtu = 1400)",
    ]);
  });
  it("들어가는 줄은 그대로", () => {
    expect(wrapTerm("ping: sendmsg: Message too large", 54)).toEqual([
      "ping: sendmsg: Message too large",
    ]);
  });
});

describe.each(LAYOUTS)("ICMP 배치 %s", (_name, l) => {
  it("망 줄: 상자 넷이 그림 안에 겹치지 않고, 주소와 MTU 글자가 든다", () => {
    expect(l.nodeX[0]).toBeGreaterThanOrEqual(4);
    expect(l.nodeX[3] + l.nodeW).toBeLessThanOrEqual(l.w - 4);
    for (let i = 0; i < 3; i++) {
      const gap = l.nodeX[i + 1] - l.nodeX[i] - l.nodeW;
      expect(gap).toBeGreaterThanOrEqual(12);
      const mtuW = textW(`MTU ${LINK_MTU[i]}`, 11);
      if (!l.narrow) expect(mtuW).toBeLessThanOrEqual(gap - 4);
      else if (i < 2) expect(linkMid(l, i) + mtuW / 2).toBeLessThan(linkMid(l, i + 1) - mtuW / 2);
    }
    if (l.narrow) expect(l.mtuY - 11).toBeGreaterThan(l.nodeY + l.nodeH);
    for (const id of NODE_ORDER)
      for (const f of NODES[id].ifaces)
        expect(textW(f.addr, 11), f.addr).toBeLessThanOrEqual(l.nodeW - 12);
    for (const locale of LOCALES) {
      // 버림 꼬리표는 라우터 상자 오른쪽 위, 4 만큼 밖으로
      const badge = textW(ICMP_SCENE_TEXT[locale].dropped, 11) + 10;
      expect(badge).toBeLessThan(l.nodeW - 24);
      expect(l.nodeX[2] + l.nodeW + 4).toBeLessThanOrEqual(l.w);
    }
  });

  it("세로 순서: 망 줄, MTU, 칩, 패킷 상자, 터미널, 그림 끝", () => {
    expect(l.chipY).toBeGreaterThan(Math.max(l.nodeY + l.nodeH, l.mtuY + 4));
    expect(l.chipY + CHIP_H).toBeLessThan(l.box.y);
    expect(l.box.y + l.box.h).toBeLessThan(l.term.y);
    expect(l.term.y + termH(l)).toBeLessThanOrEqual(l.h);
    for (const s of l.sections) {
      expect(s.x).toBeGreaterThan(l.box.x);
      expect(s.x + s.w).toBeLessThan(l.box.x + l.box.w);
      expect(s.y - 12).toBeGreaterThanOrEqual(l.box.y);
      expect(s.y + 3 * LINE + 4).toBeLessThanOrEqual(l.box.y + l.box.h);
    }
    if (l.narrow) expect(l.sections[2].y - 12).toBeGreaterThan(l.sections[0].y + 3 * LINE);
  });

  it("모든 단계: 칩과 화살촉이 그림 안, 칩 글자가 칩 안에 든다", () => {
    for (const { f, locale, where } of all()) {
      const fl = f.state.flight;
      if (!fl) continue;
      const x = chipX(l, fl.at, fl.toward);
      expect(x - TIP, where).toBeGreaterThanOrEqual(l.box.x);
      expect(x + CHIP_W + TIP, where).toBeLessThanOrEqual(l.box.x + l.box.w);
      expect(textW(packetName(fl.packet, locale), 12), where).toBeLessThanOrEqual(CHIP_W - 10);
      expect(textW(`TTL ${fl.packet.ttl}, ${fl.packet.length} B`, 11), where).toBeLessThanOrEqual(
        CHIP_W - 10,
      );
    }
    for (const locale of LOCALES) {
      expect(textW(ICMP_SCENE_TEXT[locale].refusedChip, 11)).toBeLessThanOrEqual(CHIP_W - 10);
      expect(textW(locale === "ko" ? "Echo 요청 1500 B" : "Echo Request 1500 B", 12)).toBeLessThan(
        CHIP_W - 10,
      );
    }
  });

  it("모든 단계: 패킷 상자 칸 글자가 칸 폭 안에 든다", () => {
    for (const { f, locale, where } of all()) {
      const fl = f.state.flight;
      const t = ICMP_SCENE_TEXT[locale];
      expect(textW(t.noPacket, 12)).toBeLessThan(l.box.w - 24);
      expect(textW(t.refusedBox, 12)).toBeLessThan(l.box.w - 24);
      if (!fl) continue;
      boxText(fl.packet, f.state.event, locale).forEach(([title, lines], i) => {
        const w = l.sections[i].w;
        expect(textW(title, 11), `${where} ${title}`).toBeLessThanOrEqual(w);
        expect(textW(t.quotedNone, 11)).toBeLessThanOrEqual(w);
        expect(lines.length).toBeLessThanOrEqual(3);
        for (const line of lines)
          expect(textW(line.text, BOX_PX), `${where} ${line.text}`).toBeLessThanOrEqual(w);
      });
    }
  });

  it("모든 단계: 터미널 줄 수가 자리 안, 줄과 홉 꼬리말이 겹치지 않고, 제목 줄이 든다", () => {
    const cols = termCols(l);
    const inner = l.term.w - 24;
    for (const { f, locale, where } of all()) {
      const rows = termRows(f.state, cols);
      expect(rows.length, where).toBeLessThanOrEqual(l.term.rows);
      for (const r of rows) {
        const w = textW((r.prompt ? "$ " : "") + r.text, l.term.px);
        expect(w, `${where} ${r.text}`).toBeLessThanOrEqual(inner);
        if (r.note)
          expect(w + 16 + textW(r.note, 11), `${where} ${r.note}`).toBeLessThanOrEqual(inner);
      }
      const t = ICMP_SCENE_TEXT[locale];
      expect(textW(t.terminal, 11) + 16 + textW(t.pmtu(f.state.pmtu ?? 1400), 11)).toBeLessThan(
        inner,
      );
      expect(textW(t.terminal, 11) + 16 + textW(t.pmtu(null), 11)).toBeLessThan(inner);
    }
  });
});
