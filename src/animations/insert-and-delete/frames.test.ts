import { describe as suite, expect, it } from "vitest";
import {
  LETTERS,
  NEW,
  PLACE,
  chain,
  reachable,
  scenarios,
  shiftSteps,
  type LinkState,
  type ShiftState,
} from "./frames";

suite("넣기와 빼기 (CASE-541)", () => {
  const [array, list, wrong] = scenarios("ko");
  const links = (s: typeof list) => s.frames.map((f) => f.state as LinkState);

  it("배열은 넣을 자리부터 뒤의 것을 모두 한 칸씩 민다", () => {
    const rows = array.frames.map((f) => f.state as ShiftState);
    expect(rows.at(-1)!.cells).toEqual(["A", "B", "X", "C", "D", "E"]);
    expect(rows.map((s) => s.moves)).toEqual([0, 1, 2, 3, 3]);
    expect(rows.map((s) => s.now)).toEqual([null, "E", "D", "C", "X"]);
    // n 개의 i 번에 넣으면 n - i 개를 옮긴다
    for (const at of [0, 1, 4, 5])
      expect(shiftSteps(LETTERS, at, NEW).at(-1)!.moves).toBe(LETTERS.length - at);
  });

  it("본문의 표: 여덟 개일 때 배열이 옮기는 값과 목록의 걸음", () => {
    const eight = [..."ABCDEFGH"];
    const rows = [0, 2, 4, 7, 8].map((at) => [
      at,
      shiftSteps(eight, at, NEW).at(-1)!.moves,
      Math.max(0, at - 1),
    ]);
    expect(rows).toEqual([
      [0, 8, 0],
      [2, 6, 1],
      [4, 4, 3],
      [7, 1, 6],
      [8, 0, 7],
    ]);
  });

  it("목록은 앞 노드까지 걷고 주소 둘을 적는다. 뺄 때는 하나다", () => {
    const rows = links(list);
    expect(rows.map((s) => s.writes)).toEqual([0, 0, 1, 2, 1]);
    expect(rows[1]).toMatchObject({ at: "B", hops: PLACE - 1 });
    expect(rows.map((s) => reachable(s.next).join(""))).toEqual([
      "ABCDE",
      "ABCDE",
      "ABCDE",
      "ABXCDE",
      "ABCDE",
    ]);
  });

  it("앞 노드를 먼저 고치면 뒤를 모두 잃는다", () => {
    const rows = links(wrong);
    expect(rows.map((s) => reachable(s.next).join(""))).toEqual(["ABCDE", "ABX", "ABX", "ABXCDE"]);
    expect(reachable(chain())).toEqual([...LETTERS]);
  });
});
