import { describe, expect, it } from "vitest";
import { describe as say, scenarios } from "./frames";

const [direct, carry, swing] = scenarios("ko").map((s) => s.frames.map((f) => f.state));

describe("방금 쓴 값 읽기 장면", () => {
  it("다시 하기 전에 읽으면 옛 값, 뒤에 읽으면 새 값이다", () => {
    expect(direct.map((s) => s.saw?.value ?? null)).toEqual([null, null, 100, 100, 70]);
    expect(direct.map((s) => s.servers.map((b) => b.at))).toEqual([
      [1000, 1000],
      [1112, 1000],
      [1112, 1000],
      [1112, 1112],
      [1112, 1112],
    ]);
  });

  it("들고 간 위치까지 다시 한 뒤에만 읽는다", () => {
    for (const s of carry) if (s.saw) expect(s.servers[1].at).toBeGreaterThanOrEqual(s.holds ?? 0);
    expect(carry.map((s) => s.holds)).toEqual([null, 1112, 1112, 1112, 1112]);
    expect(carry.at(-1)?.saw).toEqual({ value: 70, ok: true });
  });

  it("두 대기 서버를 오가면 새 값 뒤에 옛 값이 나온다", () => {
    expect(swing.map((s) => s.saw?.value ?? null)).toEqual([null, 70, 100, 70, 70]);
    expect(swing[0].servers.map((b) => b.value)).toEqual([70, 100]);
    expect(swing.at(-1)?.servers.map((b) => b.value)).toEqual([70, 70]);
  });

  it("읽은 값은 언제나 답한 서버의 그때 값이다", () => {
    for (const s of [...direct, ...carry, ...swing])
      s.lines.forEach((l, i) => {
        if (l?.back && l.text === String(s.saw?.value))
          expect(s.servers[i].value).toBe(s.saw?.value);
      });
  });

  it("말로 옮긴 상태", () => {
    expect(say(direct[2])).toContain("읽은 값 100 (옛 값)");
    expect(say(carry[2])).toContain("다시 한 곳 1000 (기다리는 중)");
  });
});
