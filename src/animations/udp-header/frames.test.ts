import { describe, expect, it } from "vitest";
import { checksum, describe as say, scenarios, udpHeader } from "./frames";

const steps = scenarios("ko")[0].frames.map((f) => f.state);

describe("UDP 헤더 (NET-003)", () => {
  it("실제로 보낸 데이터그램을 잡은 값 c350 2328 000d 4977 과 같다", () => {
    const h = udpHeader(50000, 9000, "HELLO");
    expect(
      [h.src, h.dst, h.length, h.checksum].map((n) => n.toString(16).padStart(4, "0")),
    ).toEqual(["c350", "2328", "000d", "4977"]);
  });

  it("프로토콜 번호 17 과 길이 13 까지 더해야 4977 이 나온다", () => {
    const words = [0xc000, 0x020a, 0xc633, 0x6414, 50000, 9000, 13, 0x4845, 0x4c4c, 0x4f00];
    const bytes = words.flatMap((w) => [w >> 8, w & 0xff]);
    expect(checksum(bytes).toString(16)).toBe("4995");
    expect(checksum([...bytes, 0, 17, 0, 13]).toString(16)).toBe("4977");
    expect(say(steps[4])).toContain("protocol 17, length 13");
  });

  it("데이터가 없으면 길이는 헤더만 세어 8 이다", () => {
    expect(udpHeader(50000, 9000, "").length).toBe(8);
  });

  it("셈한 값이 0 이면 모두 1 로 적는다. 0 은 계산하지 않았다는 뜻이라서다", () => {
    expect(checksum([0xff, 0xff])).toBe(0xffff);
  });

  it("칸은 넷이고, 순서 번호와 확인 번호는 없다", () => {
    expect(steps.map((s) => s.fields.length)).toEqual([0, 1, 2, 3, 3, 4, 4, 4, 4]);
    expect(say(steps[6])).toContain(
      "header 8 bytes: src 50000, dst 9000, length 13, checksum 4977",
    );
    expect(say(steps[7])).toContain("no sequence number");
    expect(say(steps[8])).toContain("complete: 13 bytes");
  });
});
