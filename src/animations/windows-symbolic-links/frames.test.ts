import { describe as group, expect, it } from "vitest";
import {
  ELEVATED,
  PRIVILEGE,
  STANDARD,
  allowed,
  describe,
  follow,
  scenarios,
  type PairState,
} from "./frames";

const p = String.raw;
const [first, second, third] = scenarios("ko").map(({ frames }) =>
  frames.map(({ state }) => state),
);

group("윈도우의 심볼릭 링크", () => {
  it("상대 경로는 명령을 친 자리가 아니라 링크가 놓인 폴더에서 센다", () => {
    const paths = first.map((s) => (s.view === "path" ? [s.phase, s.changed, s.lost] : []));
    expect(paths).toEqual([
      ["made", null, undefined],
      ["read", null, undefined],
      ["change", p`C:\lab\work\data\in.txt`, undefined],
      ["lost", p`C:\lab\work\data\in.txt`, 3],
      ["made", null, undefined],
      ["change", p`C:\lab\data\in.txt`, undefined],
      ["open", p`C:\lab\data\in.txt`, undefined],
    ]);
  });

  it("폴더째 옮기면 상대 경로만, 링크만 옮기면 전체 경로만 통한다", () => {
    const trees = second.filter((s): s is PairState => s.view === "pair");
    const opens = [0, 1, 4].map((i) =>
      (["j", "s"] as const).map((name) => follow(trees[i].tree, name).opens),
    );
    expect(opens).toEqual([
      [true, true],
      [false, true],
      [true, false],
    ]);
    // 해 본 단계의 알림이 셈한 결과와 맞는다
    for (const s of trees)
      if (s.tried) expect(s.note === "열린다").toBe(follow(s.tree, s.tried).opens);
  });

  it("심볼릭 링크는 특권이 있거나 개발자 모드일 때만 만들어진다", () => {
    expect(allowed({ admin: false, developer: false })).toBe(false);
    expect(allowed({ admin: true, developer: false })).toBe(true);
    expect(allowed({ admin: false, developer: true })).toBe(true);
    expect(STANDARD.some((name) => (name as string) === PRIVILEGE)).toBe(false);
    expect(ELEVATED).toHaveLength(STANDARD.length);
    for (const s of third)
      if (s.view === "right" && s.asks !== "none" && s.asks !== "asking")
        expect(s.asks !== "no").toBe(allowed(s));
    expect(describe(third[2])).toBe("> mklink /d s data | standard | j | no");
  });
});
