import { describe, expect, it } from "vitest";
import { FIRST_SEQ, INITIAL_RTO, PAYLOAD, TRAVEL, simulate, tcpUdpFrames } from "./frames";
import { CELL, HOST_H, NARROW, PKT_H, PKT_W, WIDE, cellX, packetX } from "./layout";
import { SCENE_TEXT } from "./tcp-udp-demo";

const letters = (idx: number[]) => idx.map((i) => PAYLOAD[i]).join("");

describe("CASE-027 TCP 와 UDP: 같은 네트워크(3번째 손실, 5번째가 4번째를 앞지름)", () => {
  it("TCP: 사건 시각과 단계 수. 왕복 8, 첫 RTO 10 이라 헛된 재전송이 없다", () => {
    const f = tcpUdpFrames("tcp", "ko");
    expect(f.map((x) => x.state.t)).toEqual([0, 2, 4, 5, 8, 9, 12, 13, 19, 23, 27]);
    expect(INITIAL_RTO).toBeGreaterThan(2 * TRAVEL);
    expect(f.map((x) => x.state.what)).toEqual([
      "start",
      "flight",
      "arrive",
      "arrive",
      "outOfOrder",
      "outOfOrder",
      "dupAck",
      "dupAck",
      "timeout",
      "fill",
      "done",
    ]);
  });

  it("TCP: 기다리는 번호(RCV.NXT), 보관, 중복 ACK, 타이머", () => {
    const s = tcpUdpFrames("tcp", "ko").map((x) => x.state);
    // H, E 를 받은 뒤 기다리는 번호는 3 (L)
    expect(s[3].rcvNext).toBe(FIRST_SEQ + 2);
    // O(5), L(4) 가 먼저 와 보관된다
    expect(s[4].hold).toEqual(["delivered", "delivered", "empty", "empty", "held"]);
    expect(s[5].hold).toEqual(["delivered", "delivered", "empty", "held", "held"]);
    // ACK 2, 3 이 오면 타이머를 다시 켠다: 8 + 10, 9 + 10
    expect([s[4].timerAt, s[5].timerAt]).toEqual([18, 19]);
    // 중복 ACK 두 개: 빠른 재전송(3개) 조건이 아니다
    expect([s[6].dupAcks, s[7].dupAcks]).toEqual([1, 2]);
    // 타이머 만료: 가장 이른 미확인 조각(순번 2, 번호 3) 재전송, RTO 두 배, 다시 켬
    expect(s[8]).toMatchObject({ focus: [2], rto: 20, timerAt: 39 });
    expect(s[8].packets.find((p) => p.retransmit)).toMatchObject({ value: 2, x: 0, fresh: true });
    // 빈자리가 채워지면 L, L, O 를 차례로 넘기고 ACK 6
    expect(s[9]).toMatchObject({ rcvNext: 6, delivered: [0, 1, 2, 3, 4] });
    expect(letters(s[10].delivered)).toBe("HELLO");
    expect(s[10]).toMatchObject({ ackSeen: 6, timerAt: null, sender: Array(5).fill("acked") });
  });

  it("UDP: 번호도 ACK 도 없이 도착 순서대로. 앱은 H, E, O, L", () => {
    const f = tcpUdpFrames("udp", "ko");
    expect(f.map((x) => x.state.t)).toEqual([0, 2, 4, 5, 8, 9]);
    const last = f.at(-1)!.state;
    expect(letters(last.delivered)).toBe("HEOL");
    expect(last.what).toBe("done");
    expect(f.every((x) => x.state.packets.every((p) => p.kind === "data"))).toBe(true);
    expect(f.every((x) => x.state.rcvNext === null && x.state.timerAt === null)).toBe(true);
    expect(simulate("udp").packets).toHaveLength(PAYLOAD.length);
  });

  it("손실은 가는 길 가운데(x 0.5)에서 그 시각 프레임에만 보인다", () => {
    for (const proto of ["tcp", "udp"] as const) {
      const f = tcpUdpFrames(proto, "en");
      const lost = f.flatMap((x) =>
        x.state.packets.filter((p) => p.lost).map((p) => [x.state.t, p.x]),
      );
      expect(lost).toEqual([[4, 0.5]]);
    }
  });

  it("길 위 조각 위치는 0 과 1 사이, 출발 전 조각은 대기", () => {
    for (const proto of ["tcp", "udp"] as const)
      for (const locale of ["ko", "en"] as const)
        for (const { state, caption } of tcpUdpFrames(proto, locale)) {
          expect(caption.length).toBeGreaterThan(10);
          for (const p of state.packets) {
            expect(p.x).toBeGreaterThanOrEqual(0);
            expect(p.x).toBeLessThanOrEqual(1); // 막 떠난 ACK 는 받는 쪽 끝(1)
          }
        }
    expect(tcpUdpFrames("tcp", "ko")[1].state.sender).toEqual([
      "sent",
      "sent",
      "sent",
      "wait",
      "wait",
    ]);
  });
});

describe("TCP 와 UDP 장면 배치 (넓은 688, 좁은 400)", () => {
  /** 글자 폭 어림: 한글 1em, 고정폭(mono) 글자 0.6em, 비례 글꼴의 빈칸 0.3em, 그 밖 0.55em */
  const textW = (s: string, px: number, mono = false) =>
    [...s].reduce(
      (w, c) => w + (/[ㄱ-힣]/.test(c) ? px : mono ? px * 0.6 : c === " " ? px * 0.3 : px * 0.55),
      0,
    );
  it("두 상자, 바이트 칸, 길, 상자 안 글자가 그림 안에 겹치지 않고 든다", () => {
    for (const l of [WIDE, NARROW]) {
      expect(l.senderX).toBeGreaterThanOrEqual(0);
      expect(l.senderX + l.hostW).toBeLessThan(l.receiverX);
      expect(l.receiverX + l.hostW).toBeLessThanOrEqual(l.w);
      expect(l.hostY + HOST_H).toBeLessThanOrEqual(l.h);
      // 바이트 칸 다섯이 상자 안
      for (const hx of [l.senderX, l.receiverX]) {
        expect(cellX(l, hx, 0)).toBeGreaterThanOrEqual(hx + 4);
        expect(cellX(l, hx, 4) + CELL).toBeLessThanOrEqual(hx + l.hostW - 4);
      }
      // 길과 조각
      expect(packetX(l, 0)).toBe(l.laneX0);
      expect(packetX(l, 1) + PKT_W).toBe(l.laneX1);
      expect(l.laneX0).toBeGreaterThanOrEqual(0);
      expect(l.laneX1).toBeLessThanOrEqual(l.w);
      expect(l.ackY + PKT_H).toBeLessThanOrEqual(l.h);
      // 좁은 배치는 길이 두 상자 아래, 넓은 배치는 두 상자 사이
      if (l.laneX0 < l.senderX + l.hostW) expect(l.dataY - 18).toBeGreaterThan(l.hostY + HOST_H);
      else expect(l.laneX1).toBeLessThanOrEqual(l.receiverX);
      for (const loc of ["ko", "en"] as const) {
        const t = SCENE_TEXT[loc];
        // 상자 안 글자는 왼쪽 8 에서 시작해 상자 오른쪽 끝 앞에서 끝난다
        const inner = l.hostW - 10;
        expect(textW(t.sender, 13), `${l.w} ${loc}`).toBeLessThanOrEqual(inner);
        for (const s of [
          t.ackSeen(5, 2),
          t.timer(19, 10),
          t.timer(null, 10),
          t.udpSender,
          t.udpSender2,
        ])
          expect(textW(s, 12, true), `${l.w} ${loc} ${s}`).toBeLessThanOrEqual(inner);
        for (const s of [t.udpBuffer, t.app])
          expect(textW(s, 12), `${l.w} ${loc} ${s}`).toBeLessThanOrEqual(inner);
        for (const s of [t.data, t.detour, t.ack])
          expect(textW(s, 12)).toBeLessThan(l.laneX1 - l.laneX0 - PKT_W);
      }
    }
  });
});
