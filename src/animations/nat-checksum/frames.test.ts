import { describe, expect, it } from "vitest";
import { OLD_SUM, adjust, hex, scenarios, words, type FieldsState, type MathState } from "./frames";

const [fields, math] = scenarios("ko");
const f = fields.frames.map((x) => x.state as FieldsState);
const m = math.frames.map((x) => x.state as MathState);

describe("NAT 가 고치는 체크섬 (NET-008)", () => {
  it("식으로 셈한 값이 실험에서 잡은 값과 같다", () => {
    expect(f.at(-1)?.sums).toEqual({
      ip: { value: "5631", state: "fixed" },
      tcp: { value: "adca", state: "fixed" },
    });
    // B 의 TCP 체크섬: 주소와 포트(50000 -> 3732)가 함께 바뀐 경우
    const b = adjust(0x9c75, [...words("192.168.0.20"), 50000], [...words("198.51.100.40"), 3732]);
    expect(hex(b)).toBe("e792");
  });

  it("주소만 바뀌어도 두 체크섬이 모두 틀어진다. 포트는 끝까지 그대로다", () => {
    const wrong = f.find((s) => s.sums.ip.state === "wrong" && s.sums.tcp.state === "wrong");
    expect(wrong?.values).toMatchObject({ src: "198.51.100.40", ttl: "64", port: "50000" });
    expect(new Set(f.map((s) => s.values.port))).toEqual(new Set(["50000"]));
  });

  it("차이만 고치는 길의 중간 값과 끝 값", () => {
    expect(m.map((s) => s.value)).toEqual(["1774", "e88b", "27d9", "5235", "adca", "adca"]);
    expect(hex(OLD_SUM.tcp)).toBe("1774");
  });
});
