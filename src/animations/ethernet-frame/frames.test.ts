import { describe, expect, it } from "vitest";
import {
  BYTES,
  FCS,
  MIN_FRAME,
  ORDER,
  SIZE,
  buildFrame,
  crc32,
  helloPacket,
  hex8,
  scenarios,
  type BuildState,
  type CheckState,
} from "./frames";

const ascii = (t: string) => [...t].map((c) => c.charCodeAt(0));
const [build, check] = scenarios("ko").map((s) => s.frames.map((f) => f.state));

describe("이더넷 프레임 (NET-005)", () => {
  it("CRC-32 는 널리 쓰는 검사 값과 같다", () => {
    expect(hex8(crc32(ascii("123456789")))).toBe("cbf43926");
    expect(hex8(crc32(ascii("HELLO")))).toBe("c1446436");
    expect(hex8(crc32(ascii("HELLN")))).toBe("b64354a0");
  });

  it("헤더는 14바이트, 45바이트 패킷은 1바이트를 채워 딱 64바이트가 된다", () => {
    expect(helloPacket()).toHaveLength(45);
    expect(SIZE.dst + SIZE.src + SIZE.type).toBe(14);
    expect(SIZE.pad).toBe(1);
    expect(BYTES.length + SIZE.fcs).toBe(MIN_FRAME);
    expect(buildFrame(Array.from({ length: 46 }, () => 1)).pad).toEqual([]);
    expect(build.at(-1)).toMatchObject({ parts: ORDER, total: MIN_FRAME });
  });

  it("칸은 안쪽에서 바깥쪽으로 하나씩 붙는다", () => {
    expect((build as BuildState[]).map((s) => s.total)).toEqual([45, 46, 48, 54, 60, 64, 64]);
  });

  it("비트 하나를 뒤집으면 O 가 N 이 되고 검사 값이 어긋나 버린다", () => {
    const states = check as CheckState[];
    expect(states.map((s) => s.verdict)).toEqual([null, null, "ok", null, null, "drop"]);
    expect(states[2]).toMatchObject({ computed: hex8(FCS), bits: "01001111" });
    expect(states[5].letters.join("")).toBe("HELLN");
    expect(states[5].bits).toBe("01001110");
    expect(states[5].computed).not.toBe(states[5].written);
  });
});
