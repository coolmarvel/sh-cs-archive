import { describe, expect, it } from "vitest";
import { scenarios } from "./frames";
import { PageFile, count } from "./page-file";

const sizes = (n: number) => scenarios("ko")[n].frames.map((f) => f.state.pages.length);
const at = (n: number, step: number) => scenarios("ko")[n].frames[step].state;

describe("CASE-668 죽은 버전 치우기", () => {
  it("치우지 않으면 고칠 때마다 페이지가 는다. 줄은 그대로 넷이다", () => {
    expect(sizes(0)).toEqual([1, 2, 3, 3]);
    expect(count(at(0, 3).pages, false)).toBe(4);
    expect(count(at(0, 3).pages, true)).toBe(8);
  });

  it("사이에 치우면 새 버전이 비워 둔 첫 페이지에 들어간다", () => {
    expect(sizes(1)).toEqual([1, 2, 2, 2]);
    expect(at(1, 2).pages[0]).toEqual([null, null, null, null]);
    expect(at(1, 3).pages[0].map((x) => x && `${x.row}${x.value}`)).toEqual([
      "A3",
      "B3",
      "C3",
      "D3",
    ]);
    expect(count(at(1, 3).pages, true)).toBe(4);
  });

  it("청소는 맨 끝의 빈 페이지만 잘라 내고, 새로 쓰면 빈틈이 없어진다", () => {
    expect(sizes(2)).toEqual([3, 3, 3, 3, 2, 1]);
    expect(at(2, 2).cut).toBe(0);
    expect(at(2, 4).cut).toBe(1);
    expect(at(2, 5).pages[0].map((x) => x?.row)).toEqual(["E", "F", "G", "H"]);
  });

  it("모두 지우고 치우면 파일이 빈다", () => {
    const f = new PageFile(["A", "B", "C", "D", "E"]);
    f.remove(["A", "B", "C", "D", "E"]);
    expect(f.vacuum()).toBe(2);
    expect(f.pages()).toEqual([]);
  });

  it("단계 수", () => {
    expect(scenarios("en").map((s) => s.frames.length)).toEqual([4, 4, 6]);
  });
});
