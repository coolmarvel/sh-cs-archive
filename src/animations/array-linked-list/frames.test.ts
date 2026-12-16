// 배열과 연결 리스트 장면 단계 검사 (DSA-010): 단계 수, 칸의 값, 옮김과 걸음과 링크 수.
// 마지막 상태는 같은 호출을 세는 줄을 더한 JDK 21 클래스에 했을 때의 값과 같다.
import { describe, expect, it } from "vitest";
import {
  SCENARIOS,
  SCENARIO_LABELS,
  listFrames,
  stateLine,
  type LinkedView,
  type ListScenario,
} from "./frames";

const states = (sc: ListScenario) => listFrames(sc, "ko").map((f) => f.state);
const last = (sc: ListScenario) => states(sc).at(-1)!;
const text = (cells: (string | null)[]) => cells.map((c) => c ?? "_").join("");
/** first 부터 next 를 따라 읽은 원소 */
const chain = (l: LinkedView) => {
  const by = new Map(l.nodes.map((n) => [n.id, n]));
  let out = "";
  for (let id = l.first; id !== null; id = by.get(id)!.next) out += by.get(id)!.item;
  return out;
};

describe("가운데 넣기 (CASE-300)", () => {
  it("배열은 뒤에서부터 4개를 옮긴다", () => {
    expect(states("insert").map((s) => text(s.array!.cells))).toEqual([
      "ABCDEF____",
      "ABCDEFF___",
      "ABCDEEF___",
      "ABCDDEF___",
      "ABCCDEF___",
      ...Array<string>(7).fill("ABXCDEF___"),
    ]);
    expect(states("insert").map((s) => s.array!.moves)).toEqual([
      0, 1, 2, 3, 4, 4, 4, 4, 4, 4, 4, 4,
    ]);
  });
  it("연결 리스트는 first 에서 2번 걸어 링크 4개를 적고, 원래 노드는 제자리", () => {
    const s = states("insert");
    expect(s.map((x) => x.linked!.hops)).toEqual([0, 0, 0, 0, 0, 0, 0, 1, 2, 2, 2, 2]);
    expect(s.map((x) => x.linked!.links)).toEqual([0, 0, 0, 0, 0, 0, 0, 0, 0, 2, 4, 4]);
    expect([chain(s[9].linked!), chain(s[10].linked!)]).toEqual(["ABCDEF", "ABXCDEF"]);
    const cols = (l: LinkedView) => l.nodes.filter((n) => !n.low).map((n) => [n.item, n.col]);
    expect(cols(s[11].linked!)).toEqual(cols(s[0].linked!));
    expect(s[9].linked!.nodes.find((n) => n.low)).toMatchObject({ item: "X", col: 1.5 });
  });
});

describe("가운데 빼기 (CASE-301)", () => {
  it("옮김 3, 걸음 3, 링크 2 로 같은 결과", () => {
    const s = last("remove");
    expect(text(s.array!.cells)).toBe("ABCDFGH___");
    expect(chain(s.linked!)).toBe("ABCDFGH");
    expect([s.array!.moves, s.linked!.hops, s.linked!.links]).toEqual([3, 3, 2]);
  });
  it("last 에서 출발하고, 값을 돌려주기 전에 이미 건너뛴다", () => {
    const s = states("remove");
    const item = (i: number) => s[i].linked!.nodes.find((n) => n.id === s[i].linked!.at)?.item;
    expect([5, 6, 7, 8].map(item)).toEqual(["H", "G", "F", "E"]);
    expect(chain(s[9].linked!)).toBe("ABCDFGH");
    expect(s[9].linked!.nodes.filter((n) => n.out).map((n) => n.item)).toEqual(["E"]);
    expect(s.flatMap((x, i) => (x.result ? [[i, x.result]] : []))).toEqual([
      [4, "E"],
      [10, "E"],
    ]);
  });
});

describe("가까운 끝부터, 그리고 반복자 (CASE-302)", () => {
  it("get(1) 과 get(6) 은 한 걸음씩, 반복자는 모두 4걸음에 두 개를 넣는다", () => {
    const s = states("walk");
    expect(s.map((x) => x.linked!.totalHops)).toEqual([0, 0, 1, 1, 2, 2, 3, 4, 5, 5, 6, 6, 6]);
    expect([s[2].result, s[4].result, s[10].result]).toEqual(["B", "G", "E"]);
    expect([chain(s[12].linked!), s[12].linked!.links]).toEqual(["ABCDXEYFGH", 8]);
  });
  it("반복자의 add 는 걷지 않는다", () => {
    const s = states("walk");
    expect([s[9].linked!.hops, s[11].linked!.hops]).toEqual([0, 0]);
    expect(s[9].linked!.fresh).toHaveLength(4);
  });
});

describe("배열 늘리기 (CASE-303)", () => {
  it("용량 4, 6, 9, 13 과 복사 4 + 6 + 9 = 19", () => {
    const s = states("grow");
    expect([...new Set(s.map((x) => x.array!.cells.length))]).toEqual([4, 6, 9, 13]);
    expect([...new Set(s.map((x) => x.array!.copies))]).toEqual([0, 4, 10, 19]);
    expect(last("grow").array!.adds.map((a) => a.copied)).toEqual([0, 0, 0, 0, 4, 0, 6, 0, 0, 9]);
    expect(text(last("grow").array!.cells)).toBe("ABCDEFGHIJ___");
  });
  it("새 배열이 있는 동안에만 옛 배열이 보인다", () => {
    expect(states("grow").flatMap((x, i) => (x.array!.old ? [i] : []))).toEqual([
      3, 4, 7, 8, 11, 12,
    ]);
  });
});

describe("원형 배열 (CASE-304)", () => {
  it("head 와 tail 이 끝을 지나 0 으로 돌아온다", () => {
    const s = states("ring").map((x) => x.deque!);
    expect(s.map((d) => d.head)).toEqual([0, 0, 1, 2, 2, 2, 2, 3, 3, 3, 3, 11, 12, 13, 0, 0]);
    expect(s.map((d) => d.tail)).toEqual([0, 4, 4, 4, 5, 0, 1, 1, 2, 3, 3, 3, 3, 3, 3, 3]);
    expect(text(s[6].cells)).toBe("G_CDEF");
  });
  it("가득 차면 6칸에서 14칸으로 늘리고 앞 토막 3개를 끝으로 민다", () => {
    const s = states("ring").map((x) => x.deque!);
    expect([text(s[9].cells), text(s[10].cells), text(s[11].cells)]).toEqual([
      "GHIDEF",
      "GHIDEF________",
      "GHI________DEF",
    ]);
    expect([s[9].size, s[11].size, s[11].copies]).toEqual([6, 6, 9]);
  });
  it("A 부터 차례로 나오고, ArrayList 의 remove(0) 이라면 21개를 당긴다", () => {
    const s = states("ring");
    expect(s.map((x) => x.result ?? "").join("")).toBe("ABCDEF");
    // 손 계산: 꺼낼 때마다 남은 원소 수 3 + 2 + 4 + 5 + 4 + 3
    expect(last("ring").deque!.shifted).toBe(21);
  });
});

describe("모든 시나리오", () => {
  it("단계 수 12, 12, 13, 15, 16 이고 두 언어가 같은 상태", () => {
    expect(SCENARIOS.map((sc) => listFrames(sc, "ko").length)).toEqual([12, 12, 13, 15, 16]);
    for (const sc of SCENARIOS) {
      const ko = listFrames(sc, "ko");
      const en = listFrames(sc, "en");
      expect(en.map((f) => f.state)).toEqual(ko.map((f) => f.state));
      ko.forEach((f) => expect(f.caption).toMatch(/니다\.$/));
      en.forEach((f) => expect(f.caption).not.toMatch(/[ㄱ-힝]/));
    }
  });
  it("앞 단계의 상태가 뒤 단계 때문에 바뀌지 않는다", () => {
    const s = states("grow");
    expect([s[0].array!.adds.length, s[2].array!.adds.length]).toEqual([0, 4]);
    expect(text(s[2].array!.cells)).toBe("ABCD");
  });
  it("aria-label 은 언어와 상관없다", () => {
    const lines = SCENARIOS.flatMap((sc) => listFrames(sc, "ko").map((f) => stateLine(f.state)));
    for (const l of lines) expect(l).not.toMatch(/[ㄱ-힝]/);
    expect(stateLine(last("insert"))).toBe(
      "done add(2, X) | array [A B X C D E F _ _ _] size=7/10 | moves=4 | linked A-B-X-C-D-E-F hops=2 links=4",
    );
  });
  it("단추 글자", () => {
    for (const sc of SCENARIOS) {
      expect(SCENARIO_LABELS.ko[sc].length).toBeLessThanOrEqual(7);
      expect(SCENARIO_LABELS.en[sc].length).toBeLessThanOrEqual(18);
    }
  });
});
