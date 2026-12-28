import { describe, expect, it } from "vitest";
import { FROM, TO, differentPlaces, distanceTable, edits, type Step } from "./edit";
import { TABLE, scenarios } from "./frames";

/** 한 글자씩 고친 글을 모두 늘어놓으며 가장 적은 횟수를 찾는다 */
function tryAllEdits(a: string, b: string, letters: string): number {
  let now = new Set([a]);
  const seen = new Set(now);
  for (let n = 0; ; n++) {
    if (now.has(b)) return n;
    const next = new Set<string>();
    for (const s of now)
      for (let i = 0; i <= s.length; i++) {
        if (i < s.length) next.add(s.slice(0, i) + s.slice(i + 1));
        for (const x of letters) {
          next.add(s.slice(0, i) + x + s.slice(i));
          if (i < s.length) next.add(s.slice(0, i) + x + s.slice(i + 1));
        }
      }
    now = new Set([...next].filter((s) => !seen.has(s) && s.length <= a.length + b.length));
    for (const s of now) seen.add(s);
  }
}

/** 찾은 일을 그대로 해 본다 */
const replay = (steps: readonly Step[]) =>
  steps.map((s) => (s.op === "delete" ? "" : s.letter)).join("");

describe("CASE-617 편집 거리", () => {
  it("FLAW 와 LAWN 은 자리마다 견주면 넷, 편집 거리는 둘", () => {
    expect(differentPlaces(FROM, TO)).toBe(4);
    expect(TABLE).toEqual([
      [0, 1, 2, 3, 4],
      [1, 1, 2, 3, 4],
      [2, 1, 2, 3, 4],
      [3, 2, 1, 2, 3],
      [4, 3, 2, 1, 2],
    ]);
    expect(edits(FROM, TO).map((s) => `${s.op} ${s.letter}`)).toEqual([
      "delete F",
      "keep L",
      "keep A",
      "keep W",
      "insert N",
    ]);
  });

  it("장면이 보는 칸은 모두 먼저 채운 칸이다", () => {
    const done = new Set<string>();
    for (const { state } of scenarios("ko")[1].frames) {
      if (state.view !== "table") continue;
      for (const at of state.read) expect(done).toContain(at.join());
      TABLE.forEach((row, r) =>
        row.forEach((_, c) => {
          const end = r === FROM.length && c === TO.length;
          const listed =
            typeof state.filled !== "string" && state.filled.some((p) => p[0] === r && p[1] === c);
          if (!r || !c || listed || state.filled === "all" || (state.filled === "rest" && !end))
            done.add([r, c].join());
        }),
      );
    }
    expect(done.size).toBe(25);
  });

  it("알려진 보기", () => {
    const d = (a: string, b: string) => distanceTable(a, b)[a.length][b.length];
    expect(d("kitten", "sitting")).toBe(3);
    expect(d("", "abc")).toBe(3);
    expect(d("abc", "abc")).toBe(0);
  });

  it("표는 고친 글을 모두 늘어놓아 찾은 답과 같고, 찾은 일을 하면 정말 그 글이 된다", () => {
    const words = ["", "a", "b", "ab", "ba", "aab", "bab", "abab", "baab", "bbaa"];
    for (const a of words)
      for (const b of words) {
        const d = distanceTable(a, b)[a.length][b.length];
        expect(d).toBe(tryAllEdits(a, b, "ab"));
        const steps = edits(a, b);
        expect(replay(steps)).toBe(b);
        expect(steps.filter((s) => s.op !== "keep")).toHaveLength(d);
      }
  });
});
