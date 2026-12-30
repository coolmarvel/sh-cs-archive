import { describe as group, expect, it } from "vitest";
import { cellFor, create, scenarios, type Row } from "./frames";

const plain: Row = { name: "d", owner: "root", group: "dev", mode: ["rwx", "rwx", "---"] };
const shared: Row = { ...plain, mode: ["rwx", "rws", "---"] };
const line = ({ owner, group: g, mode }: Row) => `${mode.join("")} ${owner} ${g}`;

group("shared-folder", () => {
  it("ls -l 로 본 것과 같다", () => {
    expect(line(create("lee", plain, "a"))).toBe("rw-rw-r-- lee lee");
    expect(line(create("lee", shared, "b"))).toBe("rw-rw-r-- lee dev");
    expect(line(create("lee", shared, "sub", { dir: true }))).toBe("rwxrwsr-x lee dev");
    expect(line(create("lee", shared, "d", { umask: 0o022 }))).toBe("rw-r--r-- lee dev");
    expect(line(create("lee", shared, "e", { umask: 0o022, acl: true }))).toBe("rw-rw---- lee dev");
  });
  it("임자, 그룹, 나머지의 차례로 한 칸만 따른다", () => {
    const own = create("lee", plain, "a");
    expect(cellFor("lee", own)).toBe(0);
    expect(cellFor("park", own)).toBe(2);
    expect(cellFor("park", create("lee", shared, "b"))).toBe(1);
  });
  it("park 이 고쳐 쓴 결과", () => {
    const writes = scenarios("ko").map(({ frames }) =>
      frames.filter(({ state }) => state.act?.does === "write").map(({ state }) => state.act?.ok),
    );
    expect(writes).toEqual([[false, true], [true], [false, false, true]]);
  });
  it("표의 줄 수가 자리를 넘지 않는다", () => {
    for (const { frames } of scenarios("en"))
      expect(Math.max(...frames.map(({ state }) => state.files.length))).toBe(
        frames[0].state.slots,
      );
  });
});
