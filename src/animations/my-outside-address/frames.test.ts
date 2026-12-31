import { describe as group, expect, it } from "vitest";
import { toInt } from "@/lib/ipv4";
import { COOKIE, INSIDE, ONE, SERVER, TWO, hex, meddle, scenarios, veil } from "./frames";

const [one, two, third] = scenarios("ko").map(({ frames }) => frames.map(({ state }) => state));

group("바깥에서 보이는 내 주소 묻기", () => {
  it("가려 적기는 두 번 하면 돌아오고, 공유기는 가린 값을 고치지 못한다", () => {
    const mine = toInt("198.51.100.40");
    expect(hex(COOKIE)).toBe("21 12 a4 42");
    expect(hex(veil(mine))).toBe("e7 21 c0 6a");
    expect(veil(veil(mine))).toBe(mine);
    expect(meddle(mine)).toBe(toInt("192.168.0.10"));
    expect(meddle(veil(mine))).toBe(veil(mine));
  });

  it("본문에 적힌 주소는 서버가 본 출발지이고, 공유기를 지나도 그대로다", () => {
    const seen = one.find((s) => s.looks)?.packet;
    expect(seen).toEqual({ from: ONE[0], to: SERVER, body: null });
    const answers = one.filter((s) => s.kind === "answer").map((s) => s.packet);
    expect(new Set(answers.map((p) => p?.body))).toEqual(new Set([seen?.from]));
    expect(answers.at(-1)?.to).toBe(INSIDE);
    expect(one.at(-1)?.known).toBe(ONE[0]);
  });

  it("NAT 가 둘이면 맨 바깥 것만 안다", () => {
    expect(two.map((s) => s.packet?.from)).toEqual([INSIDE, TWO[0], TWO[1], SERVER, SERVER]);
    expect(two.at(-1)?.known).toBe(TWO[1]);
    expect(two.some((s) => s.packet?.body === TWO[0])).toBe(false);
  });

  it("그대로 적으면 안쪽 주소를, 가려 적으면 바깥 주소를 읽는다", () => {
    const last = third.at(-1)?.body;
    expect(last?.plain?.read).toBe("192.168.0.10");
    expect(last?.veiled?.read).toBe("198.51.100.40");
    expect(last?.veiled?.passed).toBe(last?.veiled?.wrote);
  });
});
