import { describe as group, expect, it } from "vitest";
import { SAME, SHIFTED, rowOf, scenarios, toOutside } from "./frames";

group("container-root", () => {
  it("처음 상태의 표는 번호를 그대로 둔다", () => {
    expect(toOutside(SAME, 0)).toBe(0);
    expect(toOutside(SAME, 1001)).toBe(1001);
  });
  it("이름공간의 표는 0 을 띄운 사람으로, 나머지를 받은 구간으로 옮긴다", () => {
    expect(toOutside(SHIFTED, 0)).toBe(1002);
    expect(toOutside(SHIFTED, 1)).toBe(231072);
    expect(toOutside(SHIFTED, 1000)).toBe(232071);
    expect(rowOf(SHIFTED, 1000)).toBe(1);
  });
  it("디스크에 적히는 번호와 밖의 이름", () => {
    const files = scenarios("ko").map(({ frames }) =>
      frames
        .filter(({ state }) => state.outside)
        .map(({ state }) => `${state.file!.owner} ${state.outside!.name}`),
    );
    expect(files).toEqual([["0 root", "0 root"], ["1001 kim"], ["1002 lee", "232071 null"]]);
  });
  it("0 의 파일은 1001 과 1002 를 막는다", () => {
    const blocked = scenarios("en").map(({ frames }) =>
      frames.map(({ state }) => state.blocked).lastIndexOf(true),
    );
    expect(blocked).toEqual([-1, 3, 4]);
  });
});
