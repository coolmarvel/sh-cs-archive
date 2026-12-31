import { expect, it } from "vitest";
import { AMOUNTS, LINES, indent, parentOf, scenarios, written, type TreeState } from "./frames";

const last = (i: number): TreeState => scenarios("ko")[i].frames.at(-1)!.state;

it("들여 쓴 깊이로 찾은 부모가 계획의 짜임과 같다", () => {
  expect(LINES.map((_, i) => parentOf(i))).toEqual([undefined, 0, 1, 2, 2, 4]);
  expect(LINES.map((line, i) => " ".repeat(indent(line.depth)) + written(i))).toEqual([
    "Limit",
    "  ->  Sort",
    "        ->  Hash Join",
    "              ->  Seq Scan on orders",
    "              ->  Hash",
    "                    ->  Seq Scan on customers",
  ]);
});

it("두 줄을 올릴 때까지 여섯 줄을 읽고 넷을 버린다", () => {
  expect(last(1)).toEqual({ kind: "pull", read: 6, sent: [3, 5], asking: false, stopped: true });
  expect(AMOUNTS.slice(0, 6).filter((n) => n <= 50_000)).toHaveLength(4);
});

it("정렬은 다 받기 전에는 하나도 올리지 않는다", () => {
  for (const { state } of scenarios("ko")[2].frames)
    if (state.kind === "sort" && state.held.length < 6) expect(state.out).toBe(0);
  expect(last(2)).toMatchObject({ held: [75298, 62163, 48201, 37052, 33527, 28489], out: 3 });
});
