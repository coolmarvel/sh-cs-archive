import { describe, expect, it } from "vitest";
import { receive, send, tcpFrames, type TcpScenario } from "./frames";
import { logCells, SCENE_TEXT, stageLabel, varCells } from "./tcp-handshake-demo";
import {
  arrowOf,
  arrowText,
  LABEL_PX,
  laneX,
  MARK_PX,
  markY,
  MAX_SEGMENTS,
  NARROW,
  ROW_H,
  sendY,
  WIDE,
  type TableBox,
  type TcpLayout,
} from "./layout";

/** 글자 폭 어림: 한글은 글자 크기만큼, 나머지는 0.6 배 */
const textW = (s: string, px: number) =>
  [...s].reduce((w, c) => w + (/[ㄱ-힣]/.test(c) ? px : px * 0.6), 0);
const SCENARIOS: TcpScenario[] = ["open", "data", "close"];
const labels = (sc: TcpScenario) => tcpFrames(sc, "ko").map((f) => stageLabel(f.state));

describe("송수신 규칙 (RFC 9293)", () => {
  it("SYN 과 FIN 은 번호 하나, 데이터는 바이트마다 하나를 쓴다", () => {
    const a = { state: "CLOSED" as const, iss: 7, una: null, nxt: null, rcv: null };
    const syn = send(a, "client", ["SYN"]);
    expect([syn.seq, syn.ack, a.una, a.nxt]).toEqual([7, null, 7, 8]);
    const b = { state: "LISTEN" as const, iss: 90, una: null, nxt: null, rcv: null };
    receive(b, syn);
    expect(b.rcv).toBe(8);
    const synAck = send(b, "server", ["SYN", "ACK"]);
    expect([synAck.seq, synAck.ack, b.nxt]).toEqual([90, 8, 91]);
    receive(a, synAck);
    expect([a.una, a.rcv]).toEqual([8, 91]);
    const data = send(a, "client", ["ACK"], 10);
    expect([data.seq, data.ack, a.nxt]).toEqual([8, 91, 18]);
    receive(b, data);
    expect(b.rcv).toBe(18);
    const fin = send(a, "client", ["FIN", "ACK"]);
    expect([fin.seq, a.nxt]).toEqual([18, 19]);
    receive(b, fin);
    expect(b.rcv).toBe(19);
  });
  it("순서가 아닌 조각은 RCV.NXT 를 넘기지 않고, 이미 받은 확인 응답은 SND.UNA 를 바꾸지 않는다", () => {
    const b = { state: "ESTABLISHED" as const, iss: 0, una: 50, nxt: 60, rcv: 100 };
    receive(b, { from: "client", flags: ["ACK"], seq: 120, ack: 40, len: 5 });
    expect([b.rcv, b.una]).toEqual([100, 50]);
    receive(b, { from: "client", flags: ["ACK"], seq: 100, ack: 61, len: 5 });
    expect([b.rcv, b.una]).toEqual([105, 50]);
  });
});

describe("CASE-066 연결 맺기", () => {
  it("SYN seq=1000, SYN-ACK seq=5000 ack=1001, ACK seq=1001 ack=5001. 상태는 RFC 9293 순서대로", () => {
    expect(labels("open")).toEqual([
      "start | C CLOSED -/-/- | S LISTEN -/-/- | -",
      "syn | C SYN-SENT 1000/1001/- | S LISTEN -/-/- | C>S SYN 1000/-/0",
      "synack | C SYN-SENT 1000/1001/- | S SYN-RECEIVED 5000/5001/1001 | S>C SYN+ACK 5000/1001/0",
      "ack | C ESTABLISHED 1001/1001/5001 | S SYN-RECEIVED 5000/5001/1001 | C>S ACK 1001/5001/0",
      "established | C ESTABLISHED 1001/1001/5001 | S ESTABLISHED 5001/5001/1001 | -",
    ]);
  });
});

describe("CASE-067 데이터와 ACK", () => {
  it("100바이트 seq=1001 -> ack=1101, 300바이트 seq=5001 -> ack=5301", () => {
    expect(labels("data")).toEqual([
      "start | C ESTABLISHED 1001/1001/5001 | S ESTABLISHED 5001/5001/1001 | -",
      "data-c | C ESTABLISHED 1001/1101/5001 | S ESTABLISHED 5001/5001/1001 | C>S ACK 1001/5001/100",
      "ack-s | C ESTABLISHED 1001/1101/5001 | S ESTABLISHED 5001/5001/1101 | S>C ACK 5001/1101/0",
      "data-s | C ESTABLISHED 1101/1101/5001 | S ESTABLISHED 5001/5301/1101 | S>C ACK 5001/1101/300",
      "ack-c | C ESTABLISHED 1101/1101/5301 | S ESTABLISHED 5001/5301/1101 | C>S ACK 1101/5301/0",
      "end | C ESTABLISHED 1101/1101/5301 | S ESTABLISHED 5301/5301/1101 | -",
    ]);
  });
});

describe("CASE-068 연결 끊기", () => {
  it("FIN seq=1101, ACK 1102, FIN seq=5301, ACK 5302. 먼저 닫은 클라이언트가 TIME-WAIT 뒤 CLOSED", () => {
    expect(labels("close")).toEqual([
      "start | C ESTABLISHED 1101/1101/5301 | S ESTABLISHED 5301/5301/1101 | -",
      "fin-c | C FIN-WAIT-1 1101/1102/5301 | S ESTABLISHED 5301/5301/1101 | C>S FIN+ACK 1101/5301/0",
      "ack-s | C FIN-WAIT-1 1101/1102/5301 | S CLOSE-WAIT 5301/5301/1102 | S>C ACK 5301/1102/0",
      "half | C FIN-WAIT-2 1102/1102/5301 | S CLOSE-WAIT 5301/5301/1102 | -",
      "fin-s | C FIN-WAIT-2 1102/1102/5301 | S LAST-ACK 5301/5302/1102 | S>C FIN+ACK 5301/1102/0",
      "ack-c | C TIME-WAIT 1102/1102/5302 | S LAST-ACK 5301/5302/1102 | C>S ACK 1102/5302/0",
      "closed-s | C TIME-WAIT 1102/1102/5302 | S CLOSED 5302/5302/1102 | -",
      "end | C CLOSED 1102/1102/5302 | S CLOSED 5302/5302/1102 | -",
    ]);
    const f = tcpFrames("close", "en");
    expect(f.map((x) => x.state.timeWait)).toEqual([
      false,
      false,
      false,
      false,
      false,
      true,
      true,
      true,
    ]);
    // 바뀐 칸 강조: 반만 닫힌 단계는 클라이언트의 상태와 SND.UNA
    expect(f[3].state.changed).toEqual(["client.state", "client.una"]);
  });
  it("두 언어의 단계 수와 설명 수가 같다", () => {
    for (const sc of SCENARIOS) {
      const ko = tcpFrames(sc, "ko");
      const en = tcpFrames(sc, "en");
      expect(ko.length).toBe(en.length);
      for (const f of [...ko, ...en]) expect(f.caption.length).toBeGreaterThan(10);
    }
  });
});

/** 점 p 를 화살표 i 의 글자 상자(돌린 좌표) 안에서 찾는다 */
function inLabel(
  l: TcpLayout,
  s: { segments: Parameters<typeof arrowOf>[1] },
  i: number,
  px: number,
  py: number,
) {
  const a = arrowOf(l, s.segments, i);
  const r = (a.angle * Math.PI) / 180;
  const dx = px - a.cx;
  const dy = py - a.cy;
  // 글자 좌표: u 는 글자 방향, v 는 아래쪽
  const u = dx * Math.cos(r) + dy * Math.sin(r);
  const v = -dx * Math.sin(r) + dy * Math.cos(r);
  const half = textW(arrowText(s.segments[i]), LABEL_PX) / 2 + 2;
  return Math.abs(u) <= half && v >= -LABEL_PX - 1 && v <= 3;
}

function tableBottom(b: TableBox, rows: number) {
  return b.y + (rows + 1) * ROW_H;
}

describe("TCP 장면 배치 (넓은 640, 좁은 400)", () => {
  it("상자, 레인 표시, 화살표 글자, 표, 설명 줄이 그림 안에 있고 서로 겹치지 않는다", () => {
    for (const l of [WIDE, NARROW])
      for (const loc of ["ko", "en"] as const) {
        const t = SCENE_TEXT[loc];
        // 상자 글자
        for (const side of ["client", "server"] as const) {
          const x = laneX(l, side) - l.box.w / 2;
          expect(x).toBeGreaterThanOrEqual(8);
          expect(x + l.box.w).toBeLessThanOrEqual(l.w - 8);
          expect(10 + textW("192.0.2.10:50000", 12)).toBeLessThan(l.box.w - 8);
          expect(10 + textW("198.51.100.20:80", 12)).toBeLessThan(l.box.w - 8);
          expect(10 + textW("SYN-RECEIVED", 13)).toBeLessThan(l.box.w - 8);
        }
        expect(l.initY - 10).toBeGreaterThan(l.box.y + l.box.h);
        for (const sc of SCENARIOS)
          for (const fr of tcpFrames(sc, loc)) {
            const s = fr.state;
            expect(s.segments.length).toBeLessThanOrEqual(MAX_SEGMENTS);
            // 레인 표시: 바깥쪽에 들어가고, 같은 레인의 표시끼리 12 이상 떨어진다
            for (const m of s.marks) {
              const x = laneX(l, m.side);
              const w = textW(m.state, MARK_PX);
              if (m.side === "client") expect(x - 8 - w, `${sc} ${m.state}`).toBeGreaterThan(8);
              else expect(x + 8 + w, `${sc} ${m.state}`).toBeLessThan(l.w - 8);
              expect(markY(l, s, m)).toBeLessThan(l.laneBottom - 4);
            }
            for (const side of ["client", "server"] as const) {
              const ys = s.marks.filter((m) => m.side === side).map((m) => markY(l, s, m));
              ys.sort((a, b) => a - b);
              for (let k = 1; k < ys.length; k++)
                expect(ys[k] - ys[k - 1]).toBeGreaterThanOrEqual(12);
            }
            // 화살표 글자: 레인 사이에 들어가고, 다른 화살표의 선과 겹치지 않는다
            s.segments.forEach((g, i) => {
              const a = arrowOf(l, s.segments, i);
              const w = textW(arrowText(g), LABEL_PX);
              expect(w).toBeLessThan(l.lane[1] - l.lane[0] - 24);
              expect(a.y2).toBeLessThan(l.laneBottom);
              s.segments.forEach((_, j) => {
                // 제 선도 검사한다: 글자는 선에서 LABEL_GAP 만큼 떠 있다
                const b = arrowOf(l, s.segments, j);
                for (let k = 0; k <= 100; k++) {
                  const px = b.x1 + ((b.x2 - b.x1) * k) / 100;
                  const py = b.y1 + ((b.y2 - b.y1) * k) / 100;
                  expect(inLabel(l, s, i, px, py), `${sc} label ${i} vs arrow ${j}`).toBe(false);
                }
              });
            });
            // 2MSL 글자는 마지막 화살표 아래, 레인 사이
            if (s.timeWait) {
              const y1 = sendY(l, s.segments, s.segments.length - 1);
              const base = y1 + l.tail / 2 + 12;
              const a = arrowOf(l, s.segments, s.segments.length - 1);
              const right = l.lane[0] + 8 + textW(t.msl, MARK_PX);
              const arrowYAtRight = a.y1 + ((right - a.x1) * (a.y2 - a.y1)) / (a.x2 - a.x1);
              expect(base - MARK_PX).toBeGreaterThan(arrowYAtRight + 3);
              expect(base).toBeLessThan(l.laneBottom);
            }
            // 표
            const both = [l.log, l.vars];
            for (const b of both) {
              const w = b.cols.reduce((a, c) => a + c, 0);
              expect(b.x + w).toBeLessThanOrEqual(l.w - 8);
              expect(b.titleY - 12).toBeGreaterThan(l.laneBottom);
            }
            expect(tableBottom(l.log, MAX_SEGMENTS)).toBeLessThanOrEqual(l.h - 4);
            if (l.vars.y > l.log.y)
              expect(l.vars.titleY - 14).toBeGreaterThan(tableBottom(l.log, MAX_SEGMENTS));
            else expect(l.log.x + l.log.cols.reduce((a, c) => a + c, 0)).toBeLessThan(l.vars.x - 8);
            t.logHeads.forEach((h, i) => expect(textW(h, 12)).toBeLessThan(l.log.cols[i] - 6));
            t.varsHeads.forEach((h, i) => expect(textW(h, 12)).toBeLessThan(l.vars.cols[i] - 6));
            s.segments.forEach((g, i) =>
              logCells(g, i).forEach((c, k) =>
                expect(textW(c, 12), c).toBeLessThan(l.log.cols[k] - 6),
              ),
            );
            for (const side of ["client", "server"] as const)
              varCells(s[side], t.side[side]).forEach((c, k) =>
                expect(textW(c, 12), c).toBeLessThan(l.vars.cols[k] - 6),
              );
            // 설명 줄: 번호 표 아래, 그림 안
            expect(l.legendY[0] - 12).toBeGreaterThan(tableBottom(l.vars, 2));
            t.legend.forEach((line, i) => {
              expect(l.vars.x + textW(line, 12), line).toBeLessThan(l.w - 8);
              expect(l.legendY[i]).toBeLessThanOrEqual(l.h - 6);
            });
          }
      }
  });
});
