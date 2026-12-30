import { describe as group, expect, it } from "vitest";
import {
  append,
  create,
  describe,
  link,
  moveOver,
  read,
  remove,
  scenarios,
  sum,
  used,
  type Volume,
} from "./frames";

const [add, swap, size] = scenarios("ko").map(({ frames }) => frames.map(({ state }) => state));
const start: Volume = create({ names: {}, files: [] }, "a", { id: 1, text: "x", list: ["kim"] });

group("하드 링크", () => {
  it("이름을 더해도 파일은 하나이고, 고친 것이 두 이름에 보인다", () => {
    const two = append(link(start, "b", "a"), "b", "y");
    expect(two.files).toHaveLength(1);
    expect(read(two, "a")).toBe(read(two, "b"));
    expect(read(two, "a")?.text).toBe("x y");
  });

  it("마지막 이름이 지워질 때 파일이 사라진다. 어느 이름이 먼저였는지는 상관없다", () => {
    const two = link(start, "b", "a");
    expect(remove(two, "a").files).toHaveLength(1);
    expect(remove(two, "b").files).toHaveLength(1);
    expect(remove(remove(two, "a"), "b").files).toHaveLength(0);
  });

  it("바꿔치기하면 이름 하나만 새 파일로 옮겨 간다", () => {
    const next = create(link(start, "b", "a"), "tmp", { id: 2, text: "new", list: ["kim"] });
    const done = moveOver(next, "tmp", "a");
    expect(done.names).toEqual({ a: 2, b: 1 });
    expect(read(done, "b")?.text).toBe("x");
    // 이름이 하나뿐이었다면 옛 파일은 남지 않는다
    expect(moveOver(remove(next, "b"), "tmp", "a").files.map(({ id }) => id)).toEqual([2]);
  });

  it("장면의 상태가 위의 규칙을 따른다", () => {
    expect(add.map(describe)).toEqual([
      "a.txt 40 | 40: one (kim)",
      "a.txt 40, sub\\b.txt 40 | 40: one (kim)",
      "a.txt 40, sub\\b.txt 40 | 40: one two (kim)",
      "a.txt 40, sub\\b.txt 40 | 40: one two (kim lee)",
      "sub\\b.txt 40 | 40: one two (kim lee)",
      "no name | no file",
    ]);
    expect(describe(swap[3])).toBe("a.txt 41, sub\\b.txt 40 | 40: one (kim), 41: three (kim)");
  });

  it("더한 크기는 이름마다, 쓰는 자리는 파일마다", () => {
    const rows = size.map((s) => (s.view === "size" ? [sum(s), used(s), s.freed] : []));
    expect(rows).toEqual([
      [10, 10, null],
      [40, 10, null],
      [10, 10, 0],
      [0, 0, 10],
    ]);
  });
});
