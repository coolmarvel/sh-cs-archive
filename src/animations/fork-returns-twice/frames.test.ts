import { describe, expect, it } from "vitest";
import { Kernel, scenarios } from "./frames";

describe("fork 커널 모형", () => {
  it("fork 는 복사본을 새 PID 로 넣고, 반환값은 부모에 자식 PID, 자식에 0", () => {
    const k = new Kernel({ pid: 100, ppid: 50, x: 1, ret: null });
    const child = k.fork(100);
    expect(child).toBe(200);
    expect(k.get(child)).toEqual({ pid: 200, ppid: 100, x: 1, ret: null });
    k.returnTo(100, child);
    k.returnTo(child, 0);
    expect(k.get(100).ret).toBe(200);
    expect(k.get(200).ret).toBe(0);
  });

  it("한쪽의 x 를 바꿔도 다른 쪽은 그대로, 파일 위치는 함께 움직인다", () => {
    const k = new Kernel({ pid: 100, ppid: 50, x: 0, ret: null });
    k.file = { name: "f", text: "", offset: 0 };
    const child = k.fork(100);
    k.setX(child, 9);
    expect(k.get(100).x).toBe(0);
    k.write("child ");
    k.write("parent");
    expect(k.file).toEqual({ name: "f", text: "child parent", offset: 12 });
  });
});

describe("fork-returns-twice 장면", () => {
  const [twice, shared] = scenarios("ko");

  it("두 번 돌아온다: 부모 200, 자식 0, 자식의 x 만 11", () => {
    const last = twice.frames.at(-1)!.state;
    expect(last.procs).toEqual([
      { pid: 100, ppid: 50, x: 1, ret: 200 },
      { pid: 200, ppid: 100, x: 11, ret: 0 },
    ]);
    // 부모 쪽이 먼저 돌아오는 그림이지만 어느 쪽이 먼저인지는 정해져 있지 않다(본문)
    const firstRet = twice.frames.findIndex((f) => f.state.procs.some((p) => p.ret !== null));
    expect(twice.frames[firstRet].state.procs.filter((p) => p.ret !== null)).toHaveLength(1);
  });

  it("파일 위치: 자식 6바이트 뒤에 부모가 이어 써서 위치 12", () => {
    const last = shared.frames.at(-1)!.state;
    expect(last.file).toEqual({ name: "shared.txt", text: "child parent", offset: 12 });
    expect(last.procs.map((p) => p.x)).toEqual([0, 9]);
  });

  it("두 언어의 상태가 같다", () => {
    const en = scenarios("en");
    scenarios("ko").forEach((s, i) =>
      expect(s.frames.map((f) => f.state)).toEqual(en[i].frames.map((f) => f.state)),
    );
  });
});
