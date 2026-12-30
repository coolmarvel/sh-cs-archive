import { describe as group, expect, it } from "vitest";
import { START, describe, read, scenarios, type FileState, type PipeState } from "./frames";

group("실행과 source", () => {
  const [run, source, pipe] = scenarios("ko").map(({ frames }) => frames.map(({ state }) => state));

  it("줄을 읽은 셸에만 값이 생긴다", () => {
    expect(read(START, 0)).toEqual({ color: "red", cwd: "/home/kim" });
    expect(read(START, 1)).toEqual({ color: "blue", cwd: "/srv" });
  });

  it("실행하면 내 셸은 처음부터 끝까지 그대로다", () => {
    for (const state of run as FileState[]) expect(state.mine).toEqual(START);
    expect((run.at(-2) as FileState).child).toEqual({ color: "red", cwd: "/srv" });
    expect((run.at(-1) as FileState).child).toBeNull();
  });

  it("source 로 읽으면 새 셸이 없고 값이 남는다", () => {
    for (const state of source as FileState[]) expect(state.child).toBeNull();
    expect((source.at(-1) as FileState).mine).toEqual({ color: "red", cwd: "/srv" });
  });

  it("파이프 뒤에서 센 수는 자식과 함께 사라지고, 직접 읽으면 남는다", () => {
    expect((pipe as PipeState[]).map(({ mine, child }) => [mine, child])).toEqual([
      [0, null],
      [0, 0],
      [0, 3],
      [0, null],
      [3, null],
    ]);
    expect(describe(pipe[4])).toContain("my shell n=3 | no child");
  });
});
