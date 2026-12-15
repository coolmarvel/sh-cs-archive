import { describe, expect, it } from "vitest";
import { arpFramesFor, HOSTS, PREFIX, REMOTE_IP, sameNetwork } from "./frames";
import { SCENE_TEXT, stageLabel } from "./arp-demo";
import {
  ARP_COLS,
  CHIP_CY,
  CHIP_H,
  FRAME_COLS,
  HOST_H,
  HOST_W,
  HOST_Y,
  hostX,
  MAC_COLS,
  MAC_X,
  SWITCH_Y,
  VIEW_W,
} from "./layout";

/** 글자 폭 어림: 한글은 글자 크기만큼, 나머지는 0.6 배 */
const textW = (s: string, px: number) =>
  [...s].reduce((w, c) => w + (/[ㄱ-힣]/.test(c) ? px : px * 0.6), 0);

describe("같은 네트워크 판단", () => {
  it("/24 에서 192.168.0.x 는 같은 네트워크, 203.0.113.20 과 192.168.1.10 은 아니다", () => {
    expect(sameNetwork("192.168.0.10", "192.168.0.20", PREFIX)).toBe(true);
    expect(sameNetwork("192.168.0.10", REMOTE_IP, PREFIX)).toBe(false);
    expect(sameNetwork("192.168.0.10", "192.168.1.10", PREFIX)).toBe(false);
    expect(sameNetwork("192.168.0.10", "192.168.1.10", 16)).toBe(true);
  });
});

describe("CASE-056 ARP 요청과 응답", () => {
  it("요청은 브로드캐스트로 2, 3, 4 에 넘치고, 응답은 1 로만, IP 프레임은 2 로만 간다", () => {
    const labels = arpFramesFor("arp", "ko").map((f) => stageLabel(f.state));
    expect(labels).toEqual([
      "start | - | wire - | sw - | arp -",
      "send | ff<0a 0x0806 | wire 1d | sw - | arp -",
      "learn | ff<0a 0x0806 | wire - | sw 0a:1 | arp -",
      "flood | ff<0a 0x0806 | wire 2u 3u 4u | sw 0a:1 | arp -",
      "ignore | ff<0a 0x0806 | wire - | sw 0a:1 | arp -",
      "reply | 0a<0b 0x0806 | wire 2d | sw 0a:1 | arp -",
      "learn | 0a<0b 0x0806 | wire - | sw 0a:1 0b:2 | arp -",
      "forward | 0a<0b 0x0806 | wire 1u | sw 0a:1 0b:2 | arp -",
      "cache | 0a<0b 0x0806 | wire - | sw 0a:1 0b:2 | arp 20=0b",
      "send | 0b<0a 0x0800 | wire 1d | sw 0a:1 0b:2 | arp 20=0b",
      "forward | 0b<0a 0x0800 | wire 2u | sw 0a:1 0b:2 | arp 20=0b",
      "end | 0b<0a 0x0800 | wire - | sw 0a:1 0b:2 | arp 20=0b",
    ]);
    const ignore = arpFramesFor("arp", "ko")[4].state;
    expect([ignore.dim, ignore.ring]).toEqual([[2, 3], 1]);
  });
});

describe("CASE-057 스위치 배우기", () => {
  it("표가 빈 스위치: C 가 B 에게 보내면 0c 를 배우고 1, 2, 4 로 넘친다. B 의 답은 3 으로만, 다시 보내면 2 로만", () => {
    const f = arpFramesFor("switch", "en");
    expect(f.map((x) => stageLabel(x.state))).toEqual([
      "start | - | wire - | sw - | arp 20=0b",
      "send | 0b<0c 0x0800 | wire 3d | sw - | arp 20=0b",
      "learn | 0b<0c 0x0800 | wire - | sw 0c:3 | arp 20=0b",
      "flood | 0b<0c 0x0800 | wire 1u 2u 4u | sw 0c:3 | arp 20=0b",
      "ignore | 0b<0c 0x0800 | wire - | sw 0c:3 | arp 20=0b",
      "reply | 0c<0b 0x0800 | wire 2d | sw 0c:3 | arp 20=0b",
      "learn | 0c<0b 0x0800 | wire - | sw 0c:3 0b:2 | arp 20=0b",
      "forward | 0c<0b 0x0800 | wire 3u | sw 0c:3 0b:2 | arp 20=0b",
      "send | 0b<0c 0x0800 | wire 3d | sw 0c:3 0b:2 | arp 20=0b",
      "forward | 0b<0c 0x0800 | wire 2u | sw 0c:3 0b:2 | arp 20=0b",
      "end | 0b<0c 0x0800 | wire - | sw 0c:3 0b:2 | arp 20=0b",
    ]);
    expect(f[2].state.decision).toEqual(["learn 0c = port 3", "unknown 0b: flood to 1, 2, 4"]);
    expect([f[4].state.dim, f[4].state.ring]).toEqual([[0, 3], 1]);
    // 왼쪽 표는 C 의 캐시
    expect(f.every((x) => x.state.cacheOwner === 2)).toBe(true);
    expect(arpFramesFor("arp", "en").every((x) => x.state.cacheOwner === 0)).toBe(true);
  });
});

describe("CASE-058 다른 네트워크로", () => {
  it("203.0.113.20 으로 보낼 때 게이트웨이 192.168.0.1 의 MAC 을 묻고, IP 프레임의 목적지 MAC 은 라우터, IP 목적지는 203.0.113.20", () => {
    const f = arpFramesFor("gateway", "ko");
    const labels = f.map((x) => stageLabel(x.state));
    expect(f[1].state.frame?.payload).toBe("who-has 192.168.0.1 tell 192.168.0.10");
    expect(f[4].state.ring).toBe(3);
    expect(labels).toContain("cache | 0a<01 0x0806 | wire - | sw 0a:1 01:4 | arp 1=01");
    const ip = f.find((x) => x.state.frame?.type === "0x0800")!.state.frame!;
    expect([ip.dst, ip.payload]).toEqual([HOSTS[3].mac, "IPv4 192.168.0.10 > 203.0.113.20"]);
    expect(labels).toContain("forward | 01<0a 0x0800 | wire 4u | sw 0a:1 01:4 | arp 1=01");
  });
});

describe("이더넷과 ARP 장면 배치", () => {
  it("호스트 상자와 글자가 그림 안, 칩이 선 안, 표와 프레임 칸에 글자가 든다", () => {
    expect(hostX(3) + HOST_W).toBeLessThanOrEqual(VIEW_W - 8);
    expect(CHIP_CY - CHIP_H / 2 - 10).toBeGreaterThan(HOST_Y + HOST_H);
    expect(CHIP_CY + CHIP_H / 2 + 10).toBeLessThan(SWITCH_Y);
    expect(MAC_X + MAC_COLS[0] + MAC_COLS[1]).toBeLessThanOrEqual(VIEW_W - 8);
    for (const loc of ["ko", "en"] as const) {
      const t = SCENE_TEXT[loc];
      expect(textW(`R (${t.router})`, 14)).toBeLessThan(HOST_W - 8);
      for (const h of HOSTS)
        expect(textW(t.arpTitle(h.name), 12)).toBeLessThan(ARP_COLS[0] + ARP_COLS[1]);
      for (const h of HOSTS) {
        expect(textW(h.ip, 12)).toBeLessThan(HOST_W - 8);
        expect(textW(h.mac, 11)).toBeLessThan(HOST_W - 8);
      }
      t.frameHeads.forEach((h, i) => expect(textW(h, 11)).toBeLessThan(FRAME_COLS[i] - 4));
      for (const sc of ["arp", "switch", "gateway"] as const)
        for (const fr of arpFramesFor(sc, loc)) {
          const s = fr.state;
          if (s.frame)
            [s.frame.dst, s.frame.src, s.frame.type, s.frame.payload].forEach((v, i) =>
              expect(textW(v, 12)).toBeLessThan(FRAME_COLS[i] - 6),
            );
          for (const r of s.arpCache) {
            expect(textW(r.ip, 12)).toBeLessThan(ARP_COLS[0] - 6);
            expect(textW(r.mac, 12)).toBeLessThan(ARP_COLS[1] - 6);
          }
          for (const line of s.decision ?? []) expect(textW(line, 12)).toBeLessThan(VIEW_W - 40);
          expect(s.macTable.length).toBeLessThanOrEqual(3);
        }
    }
  });
});
