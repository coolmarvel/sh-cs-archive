import { describe as group, expect, it } from "vitest";
import { byOption, LIMIT, loopNames, scenarios, type CopyState, type LoopState } from "./frames";

const [ways, explorer, round] = scenarios("ko").map(({ frames }) =>
  frames.map(({ state }) => state),
);

group("링크가 든 폴더 베끼기", () => {
  it("robocopy 는 옵션에 따라 속까지, 정션째, 건너뛰기로 갈린다", () => {
    expect([byOption(""), byOption("/sj"), byOption("/xj")]).toEqual([
      "folder",
      "junction",
      "skipped",
    ]);
    expect((ways as CopyState[]).map(({ copy }) => copy)).toEqual([
      null,
      null,
      "folder",
      "junction",
      "skipped",
    ]);
  });

  it("탐색기로 베끼면 빈 폴더가 되고, 옮기면 정션 그대로다", () => {
    const states = explorer as CopyState[];
    expect(states[2]).toMatchObject({ copy: "empty", stays: true });
    expect(states[3]).toMatchObject({ copy: "junction", stays: false });
  });

  it("고리를 따라가면 한도까지 한 겹씩 깊어지며 파일이 32개가 된다", () => {
    expect(loopNames(2)).toEqual(["a.txt", String.raw`self\a.txt`, String.raw`self\self\a.txt`]);
    expect(loopNames(1000)).toHaveLength(LIMIT + 1);
    const states = round as LoopState[];
    expect(states.map(({ names }) => names.length)).toEqual([0, 1, 2, 3, 3, 1]);
    expect(states[4].all).toBe(32);
  });
});
