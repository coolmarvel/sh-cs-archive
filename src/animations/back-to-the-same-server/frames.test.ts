import { describe as group, expect, it } from "vitest";
import { choose, known, nextTurn, scenarios } from "./frames";

const [turns, cookie, store] = scenarios("ko").map(({ frames }) =>
  frames.map(({ state }) => state),
);

group("지난번 그 서버로", () => {
  it("차례대로 가면 기억이 있는 서버에 왔을 때만 알아본다", () => {
    expect(turns.map((s) => s.to)).toEqual(["s1", "s2", "s3", "s1"]);
    expect(turns.map(known)).toEqual([true, false, false, true]);
  });

  it("쿠키는 켜져 있는 동안 같은 서버를 가리키고, 꺼지면 새로 적는다", () => {
    expect(cookie.map((s) => s.to)).toEqual(["s1", "s1", "s1", "s2"]);
    expect(cookie.map(known)).toEqual([true, true, true, false]);
    expect(cookie.at(-1)!.cookie).toBe("s2");
    expect(choose("cookie", "s1", "s1", "s1")).toBe("s2");
  });

  it("기억이 밖에 있으면 어느 서버로 가도 알아본다", () => {
    expect(store.map((s) => s.to)).toEqual(["s1", "s2", "s3", "s2"]);
    expect(store.every(known)).toBe(true);
  });

  it("꺼진 서버의 차례는 건너뛴다", () => {
    expect(nextTurn("s3", "s1")).toBe("s2");
    expect(nextTurn("s3", null)).toBe("s1");
    expect(nextTurn(null, null)).toBe("s1");
  });
});
