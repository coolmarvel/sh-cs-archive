import { describe, expect, it } from "vitest";
import {
  NODES,
  ICMP_TOTAL_LENGTH,
  headerBytes,
  headerChecksum,
  initialHeader,
  ipTtlFrames,
  onesSum,
} from "./frames";
import { SCENE_TEXT, fieldValue } from "./ip-ttl-demo";
import { FIELD_LAYOUT, NARROW, WIDE, fieldBox, hexByteX, nodeX } from "./layout";

const hex = (bytes: number[]) => bytes.map((b) => b.toString(16).padStart(2, "0")).join(" ");

describe("CASE-029 IP 헤더와 TTL: 라우터마다 TTL 감소와 체크섬 다시 계산", () => {
  it("HELLO 패킷 헤더 20바이트와 RFC 1071 체크섬 (TTL 64 -> 0x3CAB)", () => {
    const h = initialHeader(64);
    expect(hex(headerBytes(h))).toBe("45 00 00 2d 00 01 40 00 40 06 3c ab c0 00 02 0a cb 00 71 14");
    // 체크섬 칸까지 넣어 더하면 비트가 모두 1
    expect(onesSum(headerBytes(h))).toBe(0xffff);
    expect([64, 63, 62, 61, 2, 1].map((ttl) => headerChecksum(initialHeader(ttl)))).toEqual([
      0x3cab, 0x3dab, 0x3eab, 0x3fab, 0x7aab, 0x7bab,
    ]);
  });

  it("TTL 64: 만들기, 라우터 셋마다 검사와 넘기기, B 가 TTL 61 로 받음 (8단계)", () => {
    const f = ipTtlFrames("ttl64", "ko").map((x) => x.state);
    expect(f.map((s) => s.what)).toEqual([
      "build",
      "verify",
      "forward",
      "verify",
      "forward",
      "verify",
      "forward",
      "deliver",
    ]);
    expect(f.map((s) => s.header.ttl)).toEqual([64, 64, 63, 63, 62, 62, 61, 61]);
    expect(f[2]).toMatchObject({ prev: { ttl: 64, checksum: 0x3cab }, pos: 1.5 });
    expect(f[2].header.checksum).toBe(0x3dab);
    // 검사 단계와 받는 단계의 합은 늘 FFFF, 바뀐 필드는 TTL 과 체크섬뿐
    for (const s of f) if (s.verify !== null) expect(s.verify).toBe(0xffff);
    for (const s of f.filter((x) => x.what === "forward"))
      expect(s.changed).toEqual(["ttl", "checksum"]);
    expect(f.at(-1)).toMatchObject({ pos: 4, at: 4 });
  });

  it("TTL 2: R2 에서 0 이 되어 버리고 ICMP Time Exceeded 가 R1 을 거쳐 A 로 (8단계)", () => {
    const f = ipTtlFrames("ttl2", "ko").map((x) => x.state);
    expect(f.map((s) => s.what)).toEqual([
      "build",
      "verify",
      "forward",
      "verify",
      "drop",
      "icmp",
      "forward",
      "deliver",
    ]);
    expect(f[4]).toMatchObject({ dropped: true, at: 2, prev: { ttl: 1 } });
    expect(f[4].header.ttl).toBe(0);
    // 버린 패킷의 체크섬은 다시 계산하지 않는다(그대로 TTL 1 의 값)
    expect(f[4].header.checksum).toBe(0x7bab);
    const icmp = f[5].header;
    expect(icmp).toMatchObject({
      protocol: 1,
      totalLength: ICMP_TOTAL_LENGTH,
      src: [198, 51, 100, 2],
      dst: [192, 0, 2, 10],
    });
    expect(ICMP_TOTAL_LENGTH).toBe(56);
    expect(onesSum(headerBytes(icmp))).toBe(0xffff);
    // 돌아가는 길의 R1 도 TTL 을 줄이고 체크섬을 다시 계산한다
    expect(f[6]).toMatchObject({ kind: "icmp", at: 1, pos: 0.5 });
    expect(f[6].header.ttl).toBe(icmp.ttl - 1);
    expect(f[7]).toMatchObject({ kind: "icmp", pos: 0, verify: 0xffff });
  });

  it("단계 설명은 두 언어 모두 있고 체크섬은 0x 네 자리", () => {
    for (const s of ["ttl64", "ttl2"] as const)
      for (const l of ["ko", "en"] as const) {
        const f = ipTtlFrames(s, l);
        expect(f.every((x) => x.caption.length > 20)).toBe(true);
      }
    expect(ipTtlFrames("ttl64", "en")[2].caption).toContain("0x3CAB -> 0x3DAB");
  });
});

describe("IP 헤더 장면 배치", () => {
  it("필드는 한 줄 32비트를 빈틈없이 겹침 없이 채운다", () => {
    const rows = new Map<number, number>();
    for (const f of Object.values(FIELD_LAYOUT)) rows.set(f.row, (rows.get(f.row) ?? 0) + f.bits);
    expect([...rows.values()]).toEqual([32, 32, 32, 32, 32]);
  });

  it("칸 글자(이름 11px 또는 10px, 값 13px mono)가 두 배치의 칸 폭 안에 들어간다", () => {
    const h = initialHeader(64);
    const mono = 13 * 0.6;
    for (const l of [WIDE, NARROW])
      for (const key of Object.keys(FIELD_LAYOUT) as (keyof typeof FIELD_LAYOUT)[]) {
        const box = fieldBox(key, l);
        const name = FIELD_LAYOUT[key].name.length * l.nameSize * 0.58;
        expect(name + 2 * l.namePad, `${l.w} ${key}`).toBeLessThanOrEqual(box.w);
        for (const prev of [
          undefined,
          key === "ttl" ? 64 : key === "checksum" ? 0x3cab : undefined,
        ]) {
          expect(fieldValue(key, h, prev).length * mono + 4, `${l.w} ${key}`).toBeLessThanOrEqual(
            box.w,
          );
        }
      }
  });

  it("길, 노드 주소, 바이트 표, 검사 줄이 두 배치의 그림 안에 있다", () => {
    const addrW = (i: number) => {
      const n = NODES[i].addr;
      return `${n[0]}.${n[1]}.${n[2]}.${n[3]}`.length * 11 * 0.6;
    };
    for (const l of [WIDE, NARROW]) {
      expect(nodeX(0, l) - l.nodeW / 2).toBeGreaterThanOrEqual(0);
      expect(nodeX(4, l) + l.nodeW / 2).toBeLessThanOrEqual(l.w);
      expect(nodeX(0, l) - l.chipW / 2).toBeGreaterThanOrEqual(0);
      expect(nodeX(4, l) + l.chipW / 2).toBeLessThanOrEqual(l.w);
      for (let i = 0; i < 5; i++) {
        expect(nodeX(i, l) - addrW(i) / 2, `${l.w} ${i}`).toBeGreaterThanOrEqual(0);
        expect(nodeX(i, l) + addrW(i) / 2, `${l.w} ${i}`).toBeLessThanOrEqual(l.w);
        // 같은 줄에 쓰는 주소끼리는 겹치지 않는다
        const next = l.addrY[0] === l.addrY[1] ? i + 1 : i + 2;
        if (next < 5)
          expect(nodeX(next, l) - nodeX(i, l), `${l.w} ${i}`).toBeGreaterThanOrEqual(
            (addrW(i) + addrW(next)) / 2 + 6,
          );
      }
      expect(l.gridX + 32 * l.bitW).toBeLessThanOrEqual(l.w - 12);
      expect(hexByteX(l, 3) + 2 * 13 * 0.6).toBeLessThanOrEqual(l.w);
      expect(l.hex.y0 + 4 * l.hex.dy).toBeLessThan(l.verifyY - 10);
      expect(l.verifyY + 8).toBeLessThanOrEqual(l.h);
      for (const loc of ["ko", "en"] as const)
        expect(SCENE_TEXT[loc].verify(0xffff).length * 12 * 0.6).toBeLessThanOrEqual(
          l.w - 2 * l.gridX,
        );
    }
    expect(WIDE.hex.x).toBeGreaterThanOrEqual(WIDE.gridX + 32 * WIDE.bitW + 12);
    expect(NARROW.hex.headY).toBeGreaterThan(NARROW.gridY + 5 * NARROW.rowH);
  });
});
