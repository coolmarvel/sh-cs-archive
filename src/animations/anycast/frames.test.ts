import { describe as group, expect, it } from "vitest";
import { scenarios, tables } from "./frames";

const [near, cut, dead] = scenarios("ko").map(({ frames }) => frames.map(({ state }) => state));
const numbers = (list: readonly { path: readonly number[] }[]) => list.map((w) => w.path.join(" "));

group("같은 주소가 여러 곳에", () => {
  it("실험에서 본 표와 같다", () => {
    const all = tables(["seoul", "london"]);
    expect(numbers(all[64502])).toEqual(["64504", "64505 64504"]);
    expect(numbers(all[64505])).toEqual(["64504", "64502 64504"]);
    expect(numbers(tables(["seoul", "london"], false)[64502])).toEqual(["64505 64504"]);
    expect(numbers(tables(["london"])[64505])).toEqual(["64504"]);
  });

  it("같은 주소로 물어도 답하는 곳은 저마다 가까운 쪽이다", () => {
    expect(near[4].asks.map((a) => a.to)).toEqual(["seoul", "london"]);
  });

  it("선이 끊기면 열어 둔 연결은 끊기고 새 물음은 런던이 답한다", () => {
    expect(cut.flatMap((s) => s.asks.map((a) => `${a.to} ${a.reply}`))).toEqual([
      "seoul answer",
      "london reset",
      "london answer",
    ]);
  });

  it("서버만 멈추면 알림을 거둘 때까지 서울로 간다", () => {
    expect(dead.flatMap((s) => s.asks.map((a) => `${a.to} ${a.reply}`))).toEqual([
      "seoul refused",
      "london answer",
    ]);
  });
});
