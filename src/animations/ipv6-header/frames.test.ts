import { describe, expect, it } from "vitest";
import { V4, V6, bitsOf, describe as say, place, scenarios } from "./frames";

const [{ frames }] = scenarios("ko");
const states = frames.map((f) => f.state);

describe("IPv4 와 IPv6 헤더 (NET-004)", () => {
  it("칸의 비트를 더하면 IPv4 는 20바이트, IPv6 는 여덟 칸 40바이트다", () => {
    expect(bitsOf(V4) / 8).toBe(20);
    expect(V6).toHaveLength(8);
    expect(bitsOf(V6) / 8).toBe(40);
  });

  it("어느 칸도 32비트 줄을 넘어가지 않고, 주소는 줄 처음에서 시작한다", () => {
    for (const f of [...place(V4), ...place(V6)])
      expect(f.x + Math.min(f.bits, 32), f.name).toBeLessThanOrEqual(32);
    expect(place(V6).filter((f) => f.rows === 4)).toMatchObject([
      { id: "src", x: 0, row: 2 },
      { id: "dst", x: 0, row: 6 },
    ]);
  });

  it("이름은 한 단계에 하나씩 바뀐다", () => {
    const names = (i: number) => states[i].fields.map((f) => f.name);
    const renamed = [5, 6, 7, 8].map((i) => names(i).filter((n) => !names(i - 1).includes(n)));
    expect(renamed).toEqual([
      ["Traffic Class"],
      ["Payload Length"],
      ["Next Header"],
      ["Hop Limit"],
    ]);
    expect(names(4)).toEqual(
      ["version", "class", "length", "next", "hops", "src", "dst"].map(
        (id) => V4.find((f) => f.id === id)?.name,
      ),
    );
  });

  it("IHL, 조각 칸, 체크섬이 빠지고 Flow Label 하나가 새로 온다", () => {
    expect(states.flatMap((s) => s.falling.map((f) => f.id))).toEqual([
      "ihl",
      "id",
      "frag",
      "checksum",
    ]);
    const old = V4.map((f) => f.id);
    expect(V6.filter((f) => !old.includes(f.id)).map((f) => f.id)).toEqual(["flow"]);
    expect(say(states.at(-1)!)).toContain("Hop Limit, Source Address, Destination Address | 40");
  });
});
