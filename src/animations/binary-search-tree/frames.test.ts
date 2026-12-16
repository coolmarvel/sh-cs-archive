import { describe, expect, it } from "vitest";
import {
  ADD_CODE,
  CODE,
  FIX_CODE,
  REMOVE_CODE,
  SCENARIOS,
  SLOTS,
  bstFrames,
  josa,
  stateLine,
  type BstScenario,
} from "./frames";

const lines = (sc: BstScenario) => bstFrames(sc, "ko").map((f) => stateLine(f.state));
const BANNED =
  /[\u2013\u2014\u2190-\u21ff\u27f5-\u27ff\u2460-\u24ff\u2776-\u2793\u2026\u2600-\u27bf]|[\u{1f300}-\u{1faff}]|\*\*/u;

describe("찾기와 넣기 (CASE-250, CASE-251)", () => {
  const s = lines("search");
  it("60 을 세 번 만에 찾는다", () => {
    expect(s).toHaveLength(12);
    expect(s[3]).toBe("hit find(60) | 50(30(20 40) 70(60 80)) | p=60 | h=3 cmp=3 | found");
  });
  it("65 는 60 의 오른쪽 빈자리에서 멈추고 거기에 이어진다", () => {
    const stop = bstFrames("search", "ko")[6].state;
    expect(stop.ghost).toEqual({ key: 65, depth: 3, parent: 60 });
    expect(s[7]).toBe("attach add(65) | 50(30(20 40) 70(60(- 65) 80)) | p=65 | h=4 cmp=3 | added");
  });
  it("없는 키 45 의 길에서 floor 40, ceiling 50", () => {
    expect(s[11]).toBe(
      "miss find(45) | 50(30(20 40) 70(60(- 65) 80)) | floor=40 ceiling=50 | h=4 cmp=3 | missing",
    );
  });
});

describe("지우기 (CASE-252)", () => {
  const s = lines("remove");
  it("자식 0, 1, 2 개를 차례로 지운다", () => {
    expect(s).toHaveLength(12);
    expect(s[2]).toBe("unlink remove(20) | 50(30(- 40) 70(60(- 65) 80)) | - | h=4 cmp=3 | cut");
    expect(s[4]).toBe("unlink remove(30) | 50(40 70(60(- 65) 80)) | - | h=4 cmp=2 | linked");
    expect(s[7]).toBe("succ remove(50) | 50(40 70(60(- 65) 80)) | p=50 s=60 | h=4 cmp=1 | -");
    expect(s[8]).toBe("copy remove(50) | 60(40 70(60(- 65) 80)) | p=60 s=60 | h=4 cmp=1 | copied");
    expect(s[11]).toBe("end - | 60(40 70(65 80)) | - | h=3 | -");
  });
  it("키를 베껴도 노드의 id 는 그대로다", () => {
    const root = bstFrames("remove", "ko")[8].state.nodes.find((n) => n.parent === null);
    expect(root).toMatchObject({ id: 50, key: 60 });
  });
});

describe("정렬된 입력 (CASE-253)", () => {
  const s = lines("sorted");
  it("차례로 넣으면 높이 6, 견준 횟수 합 15", () => {
    expect(s).toHaveLength(9);
    expect(s[5]).toBe(
      "attach add(60) | 10(- 20(- 30(- 40(- 50(- 60))))) | p=60 | h=6 cmp=5 total=15 | chain",
    );
    expect(s[6]).toContain("h=6 cmp=6");
  });
  it("같은 키를 다른 차례로 넣으면 높이 3, 합 8", () => {
    expect(s[7]).toContain("40(20(10 30) 60(50 -)) | - | h=3 cmp=2 total=8");
    expect(s[8]).toContain("find(60) | 40(20(10 30) 60(50 -)) | p=60 | h=3 cmp=2");
  });
});

describe("레드블랙 (CASE-254)", () => {
  const s = lines("redblack");
  it("넣기가 끝날 때마다 자바 TreeMap 과 같은 모양과 색이다", () => {
    expect(s).toHaveLength(15);
    const after = (i: number) => s[i].split(" | ")[1];
    expect([0, 1, 4, 7, 11, 14].map(after)).toEqual([
      "10B",
      "10B(- 20R)",
      "20B(10R 30R)",
      "20B(10B 30B(- 40R))",
      "20B(10B 35B(30R 40R))",
      "20B(10B 35R(30B 40B(- 50R)))",
    ]);
  });
  it("30 은 바깥쪽, 40 과 50 은 색만, 35 는 안쪽", () => {
    const chip = (i: number) => s[i].split(" | ").at(-1);
    expect([2, 5, 8, 12].map(chip)).toEqual(["outer", "recolor", "inner", "recolor"]);
    expect(s[8]).toBe("clash put(35) | 20B(10B 30B(- 40R(35R -))) | x=35 p=40 g=30 | h=4 | inner");
    expect(s[9]).toBe("inner put(35) | 20B(10B 30B(- 35R(- 40R))) | x=40 p=35 g=30 | h=4 | outer");
  });
});

describe("모든 시나리오", () => {
  it("두 언어의 단계 수, 상태, 줄이 같고 글이 규칙에 맞는다", () => {
    for (const sc of SCENARIOS) {
      const ko = bstFrames(sc, "ko");
      const en = bstFrames(sc, "en");
      expect(en.map((f) => [f.line, f.state])).toEqual(ko.map((f) => [f.line, f.state]));
      for (const f of ko) {
        expect(f.caption).toMatch(/니다\.$/);
        expect(f.caption).not.toMatch(BANNED);
        expect(f.caption).not.toMatch(/[)\]][은는이가을를에의와과도로][ ,.]/);
        if (f.line !== undefined) expect(f.line).toBeLessThanOrEqual(CODE[sc].length);
      }
      for (const f of en) {
        expect(f.caption).not.toMatch(BANNED);
        expect(f.caption).not.toMatch(/[\uac00-\ud7a3]/);
      }
      // 화면의 모든 키에 가로 자리가 있다
      for (const f of ko)
        for (const n of f.state.nodes) expect(SLOTS[sc].includes(n.key)).toBe(true);
    }
  });
  it("강조하는 코드 줄", () => {
    expect(ADD_CODE[11]).toBe("else parent.right = node;");
    expect(REMOVE_CODE[5]).toBe("  p.key = s.key;");
    expect(REMOVE_CODE[14]).toBe("  p.parent.left = child;");
    expect(FIX_CODE[5]).toContain("colorOf(y) == RED");
    expect(FIX_CODE[13]).toContain("rotateRight(x)");
    expect(FIX_CODE[18]).toContain("rotateLeft(g)");
    expect(FIX_CODE[21]).toBe("root.color = BLACK;");
    for (const code of Object.values(CODE))
      for (const line of code) expect(line.length).toBeLessThanOrEqual(38);
  });
  it("숫자 뒤 조사", () => {
    expect([josa(10, "은", "는"), josa(35, "은", "는"), josa(4, "이", "가")]).toEqual([
      "10 은",
      "35 는",
      "4 가",
    ]);
  });
});
