import { describe, expect, it } from "vitest";
import { scenarios } from "./frames";

const [ride, apart] = scenarios("ko").map((s) => s.frames.map((f) => f.state));
const letters = (list: typeof ride) =>
  // 같은 봉투를 두 단계에 걸쳐 읽기도 한다
  list.flatMap(({ letter: l, count }, i) =>
    l && count !== list[i - 1].count ? [[l.from, l.kind, l.seq, l.ack, l.len]] : [],
  );

describe("seq 와 ack 따라가기 (NET-001)", () => {
  it("요청 100, 응답 300: ack 는 1100 이 아니라 1101, ACK 만은 번호를 쓰지 않는다", () => {
    expect(letters(ride)).toEqual([
      ["client", "request", 1001, 5001, 100],
      ["server", "response", 5001, 1101, 300],
      ["client", "ack", 1101, 5301, 0],
      ["client", "fin", 1101, 5301, 0],
      ["server", "fin", 5301, 1102, 0],
      ["client", "ack", 1102, 5302, 0],
    ]);
  });

  it("띠는 보낸 번호를 빈틈없이 잇고, 상대의 ack 가 온 뒤에 확인된다", () => {
    for (const list of [ride, apart])
      for (const s of list)
        for (const tape of [s.client, s.server])
          tape.forEach((p, i) => i > 0 && expect(p.from).toBe(tape[i - 1].to + 1));
    expect(ride[1].client.at(-1)!.acked).toBe(false);
    expect(ride[3].client.at(-1)!.acked).toBe(true);
    expect(ride[5].server.at(-1)!.acked).toBe(true);
    expect([...ride.at(-1)!.client, ...ride.at(-1)!.server].every((p) => p.acked)).toBe(true);
  });

  it("확인을 따로 보내면 응답을 확인받을 때까지 봉투가 하나 더 든다", () => {
    expect(ride[5].count).toBe(3);
    expect(apart.at(-1)!.count).toBe(4);
  });
});
