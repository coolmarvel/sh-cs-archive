import { describe, expect, it } from "vitest";
import { hex } from "@/lib/bytes";
import { BYTES, describe as say, scenarios, type LengthState, type WallState } from "./frames";
import { HELLO, headerBytes, headerChecksum, onesSum, words } from "./model";

const [wall, length] = scenarios("ko");
const walls = wall.frames.map((f) => f.state as WallState);
const lengths = length.frames.map((f) => f.state as LengthState);

describe("IPv4 헤더 20바이트 (NET-004, CASE-029)", () => {
  it("HELLO 패킷의 헤더는 45 00 00 2D ... 이고 체크섬은 3CAB 다", () => {
    expect(BYTES.map(hex).join(" ")).toBe(
      "45 00 00 2D 00 01 40 00 40 06 3C AB C0 00 02 0A CB 00 71 14",
    );
    expect(onesSum(words(BYTES))).toBe(0xffff);
  });

  it("TTL 이 1 줄 때마다 체크섬은 0x0100 늘어난다", () => {
    expect([64, 63, 62, 61, 2, 1].map((ttl) => headerChecksum({ ...HELLO, ttl }))).toEqual([
      0x3cab, 0x3dab, 0x3eab, 0x3fab, 0x7aab, 0x7bab,
    ]);
    expect(headerBytes(HELLO)).toHaveLength(20);
  });

  it("벽에서 빼낸 바이트가 값이 된다", () => {
    expect(walls.flatMap((s) => s.values.map((v) => v.value))).toEqual([
      "4",
      "5",
      "0",
      "45",
      "1",
      "DF",
      "0",
      "64",
      "6",
      "0x3CAB",
      "192.0.2.10",
      "203.0.113.20",
    ]);
    expect(say(walls[10])).toBe("wall of 20 bytes | C0 00 02 0A -> Source Address 192.0.2.10");
  });

  it("스무 바이트를 한 번씩, 하나도 남기지 않고 읽는다", () => {
    const out = walls.flatMap((s) => s.out);
    expect(out).toEqual([...BYTES.keys()]);
    expect(walls.at(-1)?.read).toHaveLength(20);
  });
});

describe("길이 칸 둘", () => {
  it("IHL 5 는 20바이트, 전체는 45. 옵션 4바이트가 끼면 6 과 49", () => {
    expect([lengths[0].ihl * 4, lengths[0].total]).toEqual([20, 45]);
    for (const s of lengths.slice(4)) expect([s.ihl * 4, s.total]).toEqual([24, 49]);
  });
});
