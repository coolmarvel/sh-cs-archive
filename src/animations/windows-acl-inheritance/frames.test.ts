import { describe as group, expect, it } from "vitest";
import { aceText, type Ace } from "../windows-acl/ace";
import {
  TREE,
  counts,
  cutOff,
  describe,
  handDown,
  has,
  reachDown,
  rewrite,
  scenarios,
  treeAce,
} from "./frames";

const [copy, tree, door] = scenarios("ko").map(({ frames }) => frames.map(({ state }) => state));
const shown = (marks: string) =>
  reachDown(treeAce(marks)).map((ace) => (ace ? aceText(ace).replace("Everyone:", "") : "-"));

group("폴더에 준 권한이 내려가는 법", () => {
  it("표시마다 icacls 가 찍은 것과 같다", () => {
    expect(TREE.map(({ name }) => name)).toEqual(["top", "f.txt", "sub", "g.txt", "deep", "h.txt"]);
    expect(shown("")).toEqual(["(R)", "-", "-", "-", "-", "-"]);
    const all = ["(I)(R)", "(I)(OI)(CI)(R)", "(I)(R)", "(I)(OI)(CI)(R)", "(I)(R)"];
    expect(shown("(OI)(CI)")).toEqual(["(OI)(CI)(R)", ...all]);
    expect(shown("(CI)")).toEqual(["(CI)(R)", "-", "(I)(CI)(R)", "-", "(I)(CI)(R)", "-"]);
    const passed = ["(I)(R)", "(I)(OI)(IO)(R)", "(I)(R)", "(I)(OI)(IO)(R)", "(I)(R)"];
    expect(shown("(OI)")).toEqual(["(OI)(R)", ...passed]);
    expect(shown("(OI)(CI)(IO)")).toEqual(["(OI)(CI)(IO)(R)", ...all]);
    expect(shown("(OI)(CI)(NP)")).toEqual(["(OI)(CI)(NP)(R)", "(I)(R)", "(I)(R)", "-", "-", "-"]);
  });

  it("건네기만 하는 줄은 그 자리에서 걸리지 않는다", () => {
    expect(reachDown(treeAce("(OI)")).map((ace) => ace !== null && counts(ace))).toEqual([
      true,
      true,
      false,
      true,
      false,
      true,
    ]);
    expect(counts(treeAce("(OI)(CI)(IO)"))).toBe(false);
  });

  it("다시 적을 때 직접 준 줄은 남고, 끊으면 (I) 만 떨어진다", () => {
    const folder: Ace[] = [{ who: "kim", what: "F", marks: "(OI)(CI)" }];
    const list: Ace[] = [
      { who: "lee", what: "M" },
      { who: "Users", what: "RX", inherited: true },
    ];
    expect(rewrite(list, folder).map(aceText)).toEqual(["lee:(M)", "kim:(I)(F)"]);
    expect(cutOff(rewrite(list, folder)).map(aceText)).toEqual(["lee:(M)", "kim:(F)"]);
    expect(handDown({ who: "kim", what: "F" }, "file")).toBeNull();
  });

  it("첫 장면: 베껴 온 두 줄에서 제 명단만 남기까지", () => {
    expect(copy).toHaveLength(7);
    expect(describe(copy[1])).toContain("a.txt Users:(I)(RX) kim:(I)(F)");
    expect(describe(copy[4])).toContain("a.txt lee:(M) kim:(I)(F)");
    expect(describe(copy[5])).toContain("a.txt lee:(M) kim:(F) | cut off");
    expect(describe(copy[6])).toContain(
      "share Team:(OI)(CI)(M) kim:(OI)(CI)(F) | a.txt lee:(M) kim:(F)",
    );
  });

  it("셋째 장면: 폴더의 문과 파일의 문은 따로다", () => {
    expect(tree).toHaveLength(7);
    expect(door.map((s) => describe(s).split(" | ").at(-1))).toEqual([
      "memo.txt lee:(R) kim:(I)(F)",
      "list: no",
      "open: on the way",
      "open: yes",
      "open: no",
    ]);
    expect(has([{ who: "lee", what: "R", marks: "(OI)(IO)" }], "lee")).toBe(false);
  });
});
