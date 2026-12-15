import { describe, expect, it } from "vitest";
import {
  DNS_TEXT,
  LANES,
  arrowLabel,
  dnsFrames,
  headerText,
  rrText,
  type DnsScenario,
  type DnsState,
} from "./frames";
import {
  LABEL_PAD,
  SCENARIO_LABELS,
  laneHost,
  laneName,
  sectionLines,
  stageLabel,
  textW,
} from "./dns-demo";
import { MAX_CACHE, MAX_MSG_LINES, MAX_MSGS, NARROW, WIDE, arrowY } from "./layout";

const sum = (s: DnsState) => {
  const m = s.current;
  return m ? `${m.from}->${m.to} ${arrowLabel(m)} ${headerText(m, "ko")}` : "-";
};
const run = (sc: DnsScenario) => dnsFrames(sc, "ko").map((f) => sum(f.state));
const lastCache = (sc: DnsScenario) =>
  dnsFrames(sc, "ko")
    .at(-1)!
    .state.cache.map((c) => c.text);

describe("DNS 이름 풀이 (NET-007)", () => {
  it("CASE-081 처음 묻기: 루트, com 의 위임 안내 두 번, 권한 있는 답, 스텁에게", () => {
    expect(run("first")).toEqual([
      "-",
      "0->1 Q 4321 질의 id 4321, RD=1",
      "1->2 Q 50213 질의 id 50213, RD=0",
      "2->1 R 50213 응답 id 50213, AA=0 RD=0 RA=0, NOERROR",
      "1->3 Q 1777 질의 id 1777, RD=0",
      "3->1 R 1777 응답 id 1777, AA=0 RD=0 RA=0, NOERROR",
      "1->4 Q 61034 질의 id 61034, RD=0",
      "4->1 R 61034 응답 id 61034, AA=1 RD=0 RA=0, NOERROR",
      "1->0 R 4321 응답 id 4321, AA=0 RD=1 RA=1, NOERROR",
    ]);
    const f = dnsFrames("first", "ko");
    expect(f[3].state.current!.authority.map(rrText)).toEqual([
      "com. 172800 NS a.gtld-servers.net.",
    ]);
    expect(f[3].state.current!.additional.map(rrText)).toEqual([
      "a.gtld-servers.net. 172800 A 192.5.6.30",
    ]);
    expect(f[5].state.current!.additional.map(rrText)).toEqual([
      "ns1.example.com. 172800 A 198.51.100.53",
    ]);
    expect(f[8].state.current!.answer.map(rrText)).toEqual(["www.example.com. 300 A 203.0.113.80"]);
    expect(f[0].state.cache.map((c) => c.text)).toEqual([
      ". 3600000 NS a.root-servers.net.",
      "a.root-servers.net. 3600000 A 198.41.0.4",
    ]);
    expect(lastCache("first")).toHaveLength(7);
    expect(f[3].state.cache.filter((c) => c.fresh)).toHaveLength(2);
    expect(f[8].caption).toContain("질의 3번");
    expect(f[3].caption).toContain("a.gtld-servers.net. 의 주소");
    expect(f[5].caption).toContain("ns1.example.com. 의 주소");
  });

  it("CASE-082 캐시와 CNAME: 캐시에서 TTL 180, shop 은 ns1 에게 바로", () => {
    expect(run("cache")).toEqual([
      "-",
      "0->1 Q 4322 질의 id 4322, RD=1",
      "1->0 R 4322 응답 id 4322, AA=0 RD=1 RA=1, NOERROR",
      "0->1 Q 4323 질의 id 4323, RD=1",
      "1->4 Q 22610 질의 id 22610, RD=0",
      "4->1 R 22610 응답 id 22610, AA=1 RD=0 RA=0, NOERROR",
      "1->0 R 4323 응답 id 4323, AA=0 RD=1 RA=1, NOERROR",
    ]);
    const f = dnsFrames("cache", "ko");
    expect(f[2].state.current!.answer.map(rrText)).toEqual(["www.example.com. 180 A 203.0.113.80"]);
    expect(f[2].state.cache.find((c) => c.used)!.text).toBe("www.example.com. 180 A 203.0.113.80");
    expect(f[4].state.cache.filter((c) => c.used).map((c) => c.text)).toEqual([
      "example.com. 172680 NS ns1.example.com.",
      "ns1.example.com. 172680 A 198.51.100.53",
    ]);
    expect(f[5].state.current!.answer.map(rrText)).toEqual([
      "shop.example.com. 300 CNAME www.example.com.",
      "www.example.com. 300 A 203.0.113.80",
    ]);
    expect(lastCache("cache")).toContain("www.example.com. 300 A 203.0.113.80");
    expect(lastCache("cache")).toHaveLength(8);
  });

  it("CASE-083 없는 이름: NXDOMAIN 과 SOA 900, 30초 뒤 부정 캐시에서 870", () => {
    expect(run("nx")).toEqual([
      "-",
      "0->1 Q 4324 질의 id 4324, RD=1",
      "1->4 Q 39001 질의 id 39001, RD=0",
      "4->1 R 39001 NX 응답 id 39001, AA=1 RD=0 RA=0, NXDOMAIN",
      "1->0 R 4324 NX 응답 id 4324, AA=0 RD=1 RA=1, NXDOMAIN",
      "0->1 Q 4325 질의 id 4325, RD=1",
      "1->0 R 4325 NX 응답 id 4325, AA=0 RD=1 RA=1, NXDOMAIN",
    ]);
    const f = dnsFrames("nx", "ko");
    expect(f[3].state.current!.authority[0].ttl).toBe(900);
    expect(f[3].state.cache.find((c) => c.fresh)!.text).toBe("wwww.example.com. 900 NXDOMAIN");
    expect(f[6].state.current!.authority[0].ttl).toBe(870);
    expect(f[6].state.t).toBe(150);
    expect(f[6].state.gapBefore).toBe(4);
    expect(f[6].state.cache.find((c) => c.used)!.text).toBe("wwww.example.com. 870 NXDOMAIN");
  });

  it("두 언어의 단계 수가 같고 설명이 비지 않는다", () => {
    for (const sc of ["first", "cache", "nx"] as const) {
      const ko = dnsFrames(sc, "ko");
      const en = dnsFrames(sc, "en");
      expect(ko.length).toBe(en.length);
      expect(ko.length).toBe(sc === "first" ? 9 : 7);
      for (const f of [...ko, ...en]) expect(f.caption.length).toBeGreaterThan(10);
    }
  });
});

describe("DNS 장면 배치 (넓은 688, 좁은 400)", () => {
  it("세로줄 머리, 화살표 글자, 메시지 상자, 캐시 줄이 제자리에 든다", () => {
    const SC = ["first", "cache", "nx"] as const;
    for (const l of [WIDE, NARROW])
      for (const loc of ["ko", "en"] as const) {
        const t = DNS_TEXT[loc];
        const gap = l.lanes[1] - l.lanes[0];
        for (let i = 0; i < 5; i++) {
          const x = l.lanes[i];
          const items: [string, number][] = [
            [laneName(i, loc), 12],
            [LANES[i].addr, 11],
          ];
          if (l.hostY !== null) items.push([laneHost(i, loc), 11]);
          for (const [text, px] of items) {
            const w = textW(text, px);
            expect(x - w / 2, `${l.w} ${loc} ${text}`).toBeGreaterThanOrEqual(0);
            expect(x + w / 2, `${l.w} ${loc} ${text}`).toBeLessThanOrEqual(l.w);
          }
          // 같은 줄의 이웃끼리 겹치지 않는다
          const step = l.addrY[0] === l.addrY[1] ? 1 : 2;
          if (i + step < 5)
            expect(
              (textW(LANES[i].addr, 11) + textW(LANES[i + step].addr, 11)) / 2 + 6,
              `${l.w} addr ${i}`,
            ).toBeLessThanOrEqual(step * gap);
          if (i + 1 < 5) {
            expect(
              (textW(laneName(i, loc), 12) + textW(laneName(i + 1, loc), 12)) / 2 + 6,
              `${l.w} ${loc} name ${i}`,
            ).toBeLessThanOrEqual(gap);
            if (l.hostY !== null)
              expect(
                (textW(laneHost(i, loc), 11) + textW(laneHost(i + 1, loc), 11)) / 2 + 4,
                `${l.w} ${loc} host ${i}`,
              ).toBeLessThanOrEqual(gap);
          }
        }
        for (const sc of SC)
          for (const f of dnsFrames(sc, loc)) {
            const s = f.state;
            const tag = `${l.w} ${loc} ${sc}`;
            expect(s.log.length, tag).toBeLessThanOrEqual(MAX_MSGS);
            expect(s.cache.length, tag).toBeLessThanOrEqual(MAX_CACHE);
            s.log.forEach((m, i) => {
              const span = Math.abs(l.lanes[m.to] - l.lanes[m.from]);
              // 글자는 보내는 세로줄 옆에서 시작해 다음 세로줄 앞에서 끝난다
              expect(
                textW(arrowLabel(m), 11) + LABEL_PAD + 4,
                `${tag} ${arrowLabel(m)}`,
              ).toBeLessThanOrEqual(gap);
              expect(span).toBeGreaterThanOrEqual(gap);
              expect(arrowY(l, i, s.gapBefore)).toBeLessThanOrEqual(l.laneBottom - 6);
            });
            expect(textW(t.time(s.t), 11) + 12).toBeLessThan(l.lanes[0] + 30);
            const m = s.current;
            const title = m ? t.msgTitle(laneName(m.from, loc), laneName(m.to, loc)) : t.noMsg;
            expect(textW(title, 12), `${tag} ${title}`).toBeLessThanOrEqual(l.msg.w);
            if (m) {
              expect(textW(headerText(m, loc), 11), tag).toBeLessThanOrEqual(l.msg.w);
              const lines = sectionLines(m, l, loc);
              expect(lines.length, `${tag} lines`).toBeLessThanOrEqual(MAX_MSG_LINES);
              const lw = Math.max(...t.sections.map((x) => textW(x, 11))) + 8;
              for (const [, text] of lines)
                expect(lw + textW(text, 11), `${tag} ${text}`).toBeLessThanOrEqual(l.msg.w);
            }
            for (const c of s.cache)
              expect(textW(c.text, 11) + 8, `${tag} ${c.text}`).toBeLessThanOrEqual(l.cache.w);
          }
        expect(l.msg.top + (MAX_MSG_LINES - 1) * l.msg.lineH).toBeLessThan(
          l.cache.x === l.msg.x ? l.cache.titleY - 14 : l.h,
        );
        expect(l.cache.top + (MAX_CACHE - 1) * l.cache.lineH + 8).toBeLessThanOrEqual(l.h);
        expect(l.cache.x + l.cache.w).toBeLessThanOrEqual(l.w - 12);
        if (l.cache.x !== l.msg.x) expect(l.msg.x + l.msg.w + 8).toBeLessThanOrEqual(l.cache.x);
        for (const sc of SC) expect(SCENARIO_LABELS[loc][sc]).toBeTruthy();
      }
  });

  it("장면 요약은 영어 열쇠로 같다", () => {
    expect(stageLabel(dnsFrames("first", "en")[2].state)).toBe(
      "t=0 | resolver->root Q 50213 | cache 2",
    );
    expect(stageLabel(dnsFrames("nx", "ko")[6].state)).toBe(
      "t=150 | resolver->stub R 4325 NX | cache 8",
    );
  });
});
