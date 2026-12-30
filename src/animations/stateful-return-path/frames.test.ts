import { describe as group, expect, it } from "vitest";
import { judge, scenarios } from "./frames";

const [same, other, moved] = scenarios("ko").map(({ frames }) => frames.map(({ state }) => state));
const dropped = (list: typeof same) => list.map((s) => s.packet?.stopped ?? null);

group("답이 다른 문으로 돌아오면", () => {
  it("적힌 연결은 지나가고, 적히지 않은 것은 시작일 때만 적는다", () => {
    expect(judge(["F1"], "F1", "answer")).toBe("pass");
    expect(judge(["F1"], "F2", "answer")).toBe("drop");
    expect(judge(["F1"], "F2", "syn")).toBe("write");
    expect(judge([], "F1", "more")).toBe("drop");
  });

  it("같은 방화벽을 지나면 답이 들어온다", () => {
    expect(dropped(same)).toEqual([null, false, false, null]);
    expect(same[3].knows).toEqual(["F1"]);
  });

  it("다른 방화벽으로 온 답은 되풀이해도 버려진다", () => {
    expect(dropped(other)).toEqual([null, false, true, false, true]);
    expect(other.map((s) => s.wrote)).toEqual([null, "F1", null, null, null]);
    expect(other[4].knows).toEqual(["F1"]);
  });

  it("길이 옮겨 가면 끊기고, 표를 베껴 두었으면 이어진다", () => {
    expect(dropped(moved)).toEqual([false, null, true, null, false]);
    expect(moved[4].knows).toContain("F2");
  });
});
