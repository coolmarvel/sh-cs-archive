import { describe, expect, it } from "vitest";
import { FdTable, scenarios } from "./frames";

const states = scenarios("ko")[0].frames.map((f) => f.state);

describe("소켓과 파일 디스크립터 (NET-013)", () => {
  it("새 번호는 비어 있는 가장 작은 수다", () => {
    const t = new FdTable();
    expect(t.open("sock1")).toBe(3);
    expect(t.open("file")).toBe(4);
    t.close(3);
    expect(t.open("sock2")).toBe(3);
    t.close(0);
    expect(t.open("sockB")).toBe(0);
  });

  it("프로그램의 번호는 소켓, 파일, 다시 소켓의 차례로 3, 4, 3 이다", () => {
    expect(states[3].a[3]).toBe("sock1");
    expect(states[5].a[4]).toBe("file");
    expect(states[6].a[3]).toBeNull();
    expect(states[7].a[3]).toBe("sock2");
  });

  it("다른 프로그램의 3번은 다른 물건을 가리킨다", () => {
    const last = states.at(-1)!;
    expect(last.a[3]).not.toBe(last.b![3]);
    expect(last.b![0]).toBe("tty");
  });

  it("커널에 없는 물건을 가리키는 번호는 없다", () => {
    for (const s of states)
      for (const x of [...s.a, ...(s.b ?? [])]) if (x) expect(s.things).toContain(x);
  });
});
