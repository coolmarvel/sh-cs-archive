import { describe as group, expect, it } from "vitest";
import { NEW, OLD, describe, outcome, scenarios, type MoveState } from "./frames";
import { rename, rewrite, split, walk, type Tree } from "./walk";

const p = String.raw;
const tree: Tree = {
  [p`C:\a`]: { kind: "folder" },
  [p`C:\a\j`]: { kind: "junction", to: p`C:\b` },
  [p`C:\b`]: { kind: "folder" },
  [p`C:\b\k`]: { kind: "junction", to: p`C:\c` },
  [p`C:\c`]: { kind: "folder" },
  [p`C:\c\f.txt`]: { kind: "file", owner: "mine" },
};
const [first, second, third] = scenarios("ko").map(({ frames }) =>
  frames.map(({ state }) => state),
);

group("정션", () => {
  it("만날 때마다 앞부분을 적힌 경로로 바꾸고 남은 것을 붙인다", () => {
    expect(walk(tree, p`C:\a\j\k\f.txt`)).toEqual({
      paths: [p`C:\a\j\k\f.txt`, p`C:\b\k\f.txt`, p`C:\c\f.txt`],
      end: { kind: "file", owner: "mine" },
      missing: null,
    });
  });

  it("상대 경로가 적혔으면 링크 한 칸만 바뀌고, 점 둘은 한 칸 위다", () => {
    expect(rewrite(p`C:\a\b\link\f.txt`, 3, "data")).toBe(p`C:\a\b\data\f.txt`);
    expect(rewrite(p`C:\a\b\link\f.txt`, 3, p`..\data`)).toBe(p`C:\a\data\f.txt`);
    // 마이크로소프트 문서의 본보기
    expect(rewrite(p`C:\alpha\beta\link\gamma\file`, 3, p`..\..\theta`)).toBe(
      p`C:\theta\gamma\file`,
    );
  });

  it("적힌 자리가 없으면 어디서 끊겼는지 남는다", () => {
    const cut = rename(tree, p`C:\b`, p`C:\bb`);
    expect(walk(cut, p`C:\a\j\k\f.txt`)).toMatchObject({ end: null, missing: p`C:\b` });
    // 옮긴 폴더 안의 정션은 제 목표가 그대로라 살아 있다
    expect(walk(cut, p`C:\bb\k\f.txt`).end).not.toBeNull();
  });

  it("폴더째 옮기면 적힌 경로는 그대로라 옛 자리를 본다", () => {
    const moves = second.filter((s): s is MoveState => s.view === "move");
    expect(moves.map(outcome)).toEqual([null, null, "none", "other", "mine"]);
    expect(moves[2].tree[`${NEW}\\link`]).toEqual({ kind: "junction", to: `${OLD}\\data` });
    expect(moves[4].tree[`${NEW}\\link`]).toEqual({ kind: "junction", to: `${NEW}\\data` });
  });

  it("장면의 바꾼 경로가 셈한 것과 같다", () => {
    expect(describe(first[4])).toBe(
      p`open | C:\lab\short\in.txt | 2: C:\data\docs | C:\data\docs\in.txt`,
    );
    const files = third.map((s) => (s.view === "path" ? [s.phase, s.changed] : []));
    expect(files).toEqual([
      ["made", null],
      ["read", null],
      ["open", p`C:\Users\Public\a.txt`],
      ["refused", null],
      ["open", p`C:\Users\Public`],
    ]);
    // 막히는 것은 정션이 경로의 마지막 칸일 때다
    for (const s of third)
      if (s.view === "path" && s.phase !== "made")
        expect(s.phase === "refused").toBe(split(s.asked).length - 1 === s.at);
  });
});
