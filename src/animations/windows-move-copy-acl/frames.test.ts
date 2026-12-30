import { describe as group, expect, it } from "vitest";
import { aceText } from "../windows-acl/ace";
import { METHODS, describe, leeReads, outcome, scenarios, type PairState } from "./frames";

const [first, , third] = scenarios("ko").map(({ frames }) => frames.map(({ state }) => state));
const there = (s: (typeof first)[number]) =>
  (s as PairState).to.files.map(({ name, list }) => `${name} ${list.map(aceText).join(" ")}`);

group("옮긴 파일과 복사한 파일의 명단", () => {
  it("복사는 새 폴더의 줄, 같은 볼륨에서 옮기기는 옛 명단 그대로", () => {
    expect(first).toHaveLength(5);
    expect(there(first[1])).toEqual(["a.txt kim:(I)(F)"]);
    expect(there(first[2])).toEqual(["a.txt kim:(I)(F)", "b.txt Everyone:(I)(R) kim:(I)(F)"]);
    expect(describe(first[3])).toContain("lee reads a.txt: no | lee reads b.txt: yes");
    expect(there(first[4])).toEqual(["a.txt kim:(I)(F)", "b.txt kim:(I)(F)"]);
  });

  it("방법마다 남는 줄이 재어 본 것과 같다", () => {
    expect(METHODS.map((method) => outcome(method).map(aceText).join(" "))).toEqual([
      "lee:(M) Everyone:(I)(R) kim:(I)(F)",
      "lee:(M) Everyone:(I)(R) kim:(I)(F)",
      "lee:(M) kim:(I)(F)",
      "kim:(I)(F)",
    ]);
  });

  it("드라이브를 건너면 새 폴더의 줄, 덮어쓰면 있던 명단", () => {
    expect(there(third[1])).toEqual(["d.txt lee:(R) kim:(I)(F)", "c.txt kim:(I)(F)"]);
    const last = (third[4] as PairState).to.files;
    expect(last.map(({ name, text }) => `${name} ${text ?? "-"}`)).toEqual([
      "d.txt new",
      "c.txt -",
    ]);
    expect(leeReads(last[0])).toBe(true);
    expect(leeReads(last[1])).toBe(false);
  });
});
