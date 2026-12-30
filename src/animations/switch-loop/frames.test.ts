import { describe, expect, it } from "vitest";
import { MEASURED, scenarios } from "./frames";
import { LINKS, newNet, receive, send, tick, type Copy, type HostId, type Link } from "./ring";

const [line, ring, table] = scenarios("ko").map(({ frames }) => frames.map((f) => f.state));

/** 말 하나를 꺼내고 선을 n 번 건너는 동안의 사본 수와 PC 마다 들은 횟수 */
function run(links: readonly Link[], n: number, shut: Parameters<typeof newNet>[1] = []) {
  const net = newNet(links, shut);
  const heard: Record<HostId, number> = { a: 0, b: 0, c: 0 };
  let copies: Copy[] = send(net, { src: "a", dst: "all" }, "q").copies;
  const alive: number[] = [];
  for (let i = 0; i < n; i += 1) {
    alive.push(copies.length);
    const turn = tick(net, copies);
    copies = turn.copies;
    for (const h of turn.heard) heard[h] += 1;
  }
  return { net, copies, heard, alive };
}

describe("CASE-710 스위치 고리", () => {
  it("선이 둘이면 한 번씩 듣고 끝난다", () => {
    expect(run(["12", "13"], 3)).toMatchObject({
      heard: { a: 0, b: 1, c: 1 },
      alive: [2, 0, 0],
    });
  });

  it("고리에서는 사본 둘이 줄지 않고, 선을 세 번 건널 때마다 모두 두 번 더 듣는다", () => {
    const { heard, alive } = run(LINKS, 99);
    expect(new Set(alive)).toEqual(new Set([2]));
    expect(heard).toEqual({ a: 66, b: 66, c: 66 });
    // 잰 값과 견준다: 0.01초에 한 번 건너면 1초에 100번, 사본이 둘이니 200개쯤
    expect(Math.abs(MEASURED.heard - 66)).toBeLessThanOrEqual(2);
    expect(Math.abs(MEASURED.sent - 200)).toBeLessThanOrEqual(2);
  });

  it("말이 하나 더 나오면 사본도 둘 더 돈다. 선을 하나 빼면 모두 사라진다", () => {
    const net = newNet(LINKS);
    let copies = send(net, { src: "a", dst: "all" }, "q").copies;
    copies = [...tick(net, copies).copies, ...send(net, { src: "c", dst: "all" }, "r").copies];
    for (let i = 0; i < 10; i += 1) copies = tick(net, copies).copies;
    expect(copies).toHaveLength(4);
    net.links = ["12", "13"];
    for (let i = 0; i < 3; i += 1) copies = tick(net, copies).copies;
    expect(copies).toEqual([]);
  });

  it("표가 한 번 뒤집힌 뒤에는 어느 순간에 보내도 B 의 말이 A 에게 닿지 않는다", () => {
    for (let wait = 2; wait <= 13; wait += 1) {
      const { net, copies } = run(LINKS, wait);
      let going = [...copies, ...send(net, { src: "b", dst: "a" }, "reply").copies];
      let got = 0;
      for (let i = 0; i < 12; i += 1) {
        const mine = going.filter((c) => c.id === "reply");
        for (const c of mine)
          if (
            receive({ ...net, tables: structuredClone(net.tables) }, c.to, c.from, c).includes("a")
          )
            got += 1;
        going = tick(net, going).copies;
      }
      expect(got, `${wait}번 건넌 뒤`).toBe(0);
    }
  });

  it("장면: 앞의 두 단계는 같고, 예비 선이 있으면 한 바퀴 돌아 같은 모습이 된다", () => {
    expect(line.map((s) => s.copies.length)).toEqual([0, 2, 0, 0]);
    expect(line.at(-1)).toMatchObject({ heard: 1, cut: "13", alone: "c" });
    expect(ring.map((s) => s.copies.length)).toEqual([0, 2, 2, 2, 2, 2, 4]);
    // 한 바퀴 뒤에는 처음과 같은 선을 같은 쪽으로 건넌다
    const hops = (i: number) => ring[i].copies.map(({ id, from, to }) => `${id} ${from}-${to}`);
    expect(hops(4)).toEqual(hops(1));
    expect(ring.map((s) => s.heard).slice(0, 5)).toEqual([0, 0, 1, 2, 2]);
  });

  it("장면: 표가 뒤집혀 B 의 말이 S3 에서 버려지고, 고리를 끊으면 낫는다", () => {
    expect(table[2].place).toEqual({ 1: "a", 2: 1, 3: 1 });
    expect(table[3].place).toEqual({ 1: "a", 2: 3, 3: 2 });
    expect(table[5]).toMatchObject({ dropped: { src: "b", dst: "a", from: 2, to: 3 } });
    expect(table[6].place).toEqual({ 1: 2, 2: 3, 3: 2 });
    expect(table[7]).toMatchObject({ copies: [], cut: "23" });
    expect(table.at(-1)).toMatchObject({ copies: [], place: { 1: "a", 2: 1, 3: 1 } });
  });
});
