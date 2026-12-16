// inode 와 링크 장면 단계 검사 (OS-020): 시나리오마다 링크 수, 번호, 블록, 출력이 실험에서 본 대로인지
import { describe, expect, it } from "vitest";
import { FIRST_INO, MiniFs } from "./fs";
import {
  SCENARIOS,
  SCENARIO_LABELS,
  SLOTS,
  diff,
  linkFrames,
  stateLine,
  type LinkScenario,
} from "./frames";

const states = (sc: LinkScenario) => linkFrames(sc, "ko").map((f) => f.state);
const links = (sc: LinkScenario, ino: number) =>
  states(sc).map((s) => s.inodes[ino - FIRST_INO]?.links ?? null);
const nameList = (sc: LinkScenario, i: number) =>
  states(sc)[i].names.flatMap((n) => (n ? [`${n.name}>${n.ino}`] : []));

describe("하드 링크 (CASE-280, CASE-281)", () => {
  it("링크 수 1, 2, 2, 2, 1, 1, 풀림, 1", () => {
    expect(links("hard", 13)).toEqual([null, 1, 2, 2, 2, 1, 1, null, 1]);
  });
  it("ln 은 inode 와 블록을 늘리지 않는다", () => {
    const [, a, b] = states("hard");
    expect(b.blocks).toEqual(a.blocks);
    expect(b.inodes.filter(Boolean)).toHaveLength(1);
    expect(b.changed).toEqual(["name:b.txt", "links:13"]);
  });
  it("한 이름으로 쓴 글을 다른 이름으로 읽고, 처음 이름이 사라져도 읽는다", () => {
    const s = states("hard");
    expect(s[4].out).toBe("draft final");
    expect(s[6].out).toBe("draft final");
    expect(s[3].inodes[0]!.size).toBe(12);
  });
  it("새 파일이 풀려난 번호를 다시 받는다", () => {
    expect(nameList("hard", 8)).toEqual(["c.txt>13"]);
  });
});

describe("심볼릭 링크 (CASE-282, CASE-283)", () => {
  it("원본의 링크 수는 늘지 않고 링크는 9바이트짜리 다른 inode", () => {
    const s = states("sym")[1];
    expect(s.inodes[0]!.links).toBe(1);
    expect(s.inodes[1]).toMatchObject({
      kind: "symlink",
      size: 9,
      blocks: [],
      target: "notes.txt",
    });
  });
  it("읽은 값은 v1, 오류, v2 이고 오류에는 링크의 이름이 찍힌다", () => {
    const s = states("sym");
    expect([s[3].out, s[5].out, s[8].out]).toEqual([
      "v1",
      "cat: link: No such file or directory",
      "v2",
    ]);
    expect(s.map((x) => x.failed).indexOf(true)).toBe(5);
  });
  it("원본과 같은 번호를 받은 다른 파일로는 이어지지 않는다", () => {
    expect(nameList("sym", 6)).toEqual(["memo.txt>13", "link>14"]);
    const s = states("sym")[8];
    expect(s.trail).toEqual(["name:link", "ino:14", "target", "name:notes.txt", "ino:15"]);
  });
  it("rm link 뒤에도 notes.txt 는 남는다", () => {
    expect(nameList("sym", 9)).toEqual(["memo.txt>13", "notes.txt>15"]);
  });
});

describe("열린 채 지우기 (CASE-284)", () => {
  it("df 와 du 가 2/2, 2/0, 2/0, 3/0, 6/3, 3/3 으로 갈렸다 만난다", () => {
    expect(states("open").map((s) => `${s.df}/${s.du}`)).toEqual([
      "0/0",
      "0/0",
      "2/2",
      "2/0",
      "2/0",
      "3/0",
      "6/3",
      "3/3",
    ]);
  });
  it("이름이 없는 동안 링크 수 0, 열림 1. 닫히면 사라진다", () => {
    expect(links("open", 13)).toEqual([null, 1, 1, 0, 0, 0, 0, null]);
    expect(states("open")[6].inodes[0]!.opens).toBe(1);
  });
  it("살려 낸 파일은 크기가 같고 inode 가 다르다", () => {
    const s = states("open")[6];
    expect(s.inodes[1]!.size).toBe(s.inodes[0]!.size);
    expect(s.inodes[1]!.ino).toBe(14);
  });
});

describe("로그 교체 (CASE-285)", () => {
  it("mv 는 번호를 바꾸지 않고, 다시 열기 전 줄은 모두 app.log.1 로 간다", () => {
    const s = states("rotate");
    expect(nameList("rotate", 1)).toEqual(["app.log.1>13"]);
    expect(s[4].blocks.map((b) => b?.text)).toEqual(["req1 req2 req3"]);
    expect(s[4].inodes[1]!.size).toBe(0);
  });
  it("다시 열면 fd 3 이 새 inode 로 가고 req4 는 app.log 에 쌓인다", () => {
    expect(states("rotate").map((s) => s.fd)).toEqual([13, 13, 13, 13, 13, 14, 14]);
    expect(states("rotate")[6].blocks[1]!.text).toBe("req4");
  });
});

describe("모든 단계 (CASE-286, CASE-289)", () => {
  it("단계 수", () => {
    expect(SCENARIOS.map((sc) => linkFrames(sc, "ko").length)).toEqual([9, 10, 8, 7]);
  });
  it("링크 수 = 이름 수, df >= du, 자리 수를 넘지 않는다", () => {
    for (const sc of SCENARIOS)
      for (const s of states(sc)) {
        expect(s.names).toHaveLength(SLOTS[sc].names);
        expect(s.inodes).toHaveLength(SLOTS[sc].inodes);
        for (const n of s.inodes)
          if (n) expect(n.links).toBe(s.names.filter((e) => e?.ino === n.ino).length);
        expect(s.df).toBeGreaterThanOrEqual(s.du);
      }
  });
  it("바뀐 칸은 앞 단계와 견준 것과 같고, 값이 그대로면 비어 있다", () => {
    for (const sc of SCENARIOS) {
      const list = states(sc);
      list.forEach((s, i) => expect(s.changed).toEqual(diff(i ? list[i - 1] : null, s)));
      expect(diff(list[1], list[1])).toEqual([]);
    }
  });
  it("두 언어의 상태는 같고 설명은 다르며, 마침표로 끝나고 쓰지 않기로 한 글자가 없다", () => {
    for (const sc of SCENARIOS) {
      const ko = linkFrames(sc, "ko");
      const en = linkFrames(sc, "en");
      expect(en.map((f) => f.state)).toEqual(ko.map((f) => f.state));
      ko.forEach((f, i) => {
        expect(f.caption).toMatch(/니다\.$/);
        expect(en[i].caption).toMatch(/\.$/);
        expect(en[i].caption).not.toMatch(/[ㄱ-힝]/);
        expect(f.caption + en[i].caption).not.toMatch(/[\u2013\u2014\u2190-\u21ff\u2460-\u24ff]/);
        expect(f.caption).not.toMatch(/[)\]](은|는|이|가|을|를|와|과|로|의|에)/);
      });
    }
    expect(SCENARIO_LABELS.en.open).toBe("delete while open");
  });
  it("상태 줄은 단계마다 다르다", () => {
    const all = SCENARIOS.flatMap((sc) => states(sc).map(stateLine));
    expect(new Set(all).size).toBe(all.length);
  });
  it("작은 파일 시스템은 서로 나뉘어 있다", () => {
    const a = new MiniFs();
    a.echo("x", "a");
    expect(new MiniFs().snapshot().names).toEqual([]);
  });
});
