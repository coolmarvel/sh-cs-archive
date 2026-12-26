import { describe as group, expect, it } from "vitest";
import { change, describe, exit, scenarios, spawn, type Process } from "./frames";

group("환경 블록 (CASE-517)", () => {
  const parent: Process[] = [{ key: "a", parent: null, color: "blue" }];

  it("자식은 태어날 때 부모의 지금 값을 받는다", () => {
    expect(spawn(parent, "a", "b")[1]).toEqual({ key: "b", parent: "a", color: "blue" });
    expect(spawn(change(parent, "a", "green"), "a", "b")[1].color).toBe("green");
  });

  it("그 뒤에는 어느 쪽을 바꿔도 다른 쪽이 그대로다", () => {
    const both = spawn(parent, "a", "b");
    expect(change(both, "b", "red").map((p) => p.color)).toEqual(["blue", "red"]);
    expect(change(both, "a", "red").map((p) => p.color)).toEqual(["red", "blue"]);
  });

  it("자식이 끝나면 그 목록도 사라진다", () => {
    const both = change(spawn(parent, "a", "b"), "b", "red");
    expect(exit(both, "b")).toEqual(parent);
  });

  it("첫 시나리오: blue 를 받은 자식, 새로 받은 자식은 green", () => {
    const last = scenarios("ko")[0].frames.at(-1)!.state;
    expect(last.processes.map((p) => p.color)).toEqual(["green", "red", "green"]);
  });

  it("둘째 시나리오: 명령 프롬프트에는 남고 PowerShell 에는 남지 않는다", () => {
    const last = scenarios("ko")[1].frames.at(-1)!.state;
    expect(last.processes).toEqual([
      { key: "cmd", parent: null, color: "red" },
      { key: "powershell", parent: null, color: "blue" },
    ]);
  });

  it("그림 설명", () => {
    expect(describe(scenarios("ko")[0].frames[1].state)).toBe(
      "app1.exe; window COLOR=blue, first (child of window) COLOR=blue; first just started",
    );
  });
});
