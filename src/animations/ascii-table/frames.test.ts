import { expect, it } from "vitest";
import { bits, hex } from "@/lib/bytes";
import {
  cellOf,
  changed,
  lettersIn,
  rowOf,
  scenarios,
  type PairState,
  type ScreenState,
} from "./frames";

it("줄과 칸을 이으면 번호가 된다", () => {
  for (const [letter, code] of [
    ["A", "41"],
    ["K", "4B"],
    ["z", "7A"],
    ["~", "7E"],
  ] as const) {
    const n = letter.charCodeAt(0);
    expect(hex(n)).toBe(code);
    expect(lettersIn(rowOf(n))[cellOf(n)]).toBe(letter);
  }
  expect(Array.from({ length: 8 }, (_, row) => lettersIn(row).length)).toEqual([
    0, 0, 16, 16, 16, 16, 16, 16,
  ]);
  expect(lettersIn(2)[0]).toBe("SP");
  expect(lettersIn(7)[15]).toBe("DEL");
  expect(bits(0x41)).toBe("01000001");
});

it("대문자와 소문자, Ctrl 은 비트 하나씩 다르고, 숫자 글자의 뒤 네 비트는 그 수다", () => {
  for (let c = 65; c <= 90; c++)
    expect(changed(c, String.fromCharCode(c).toLowerCase().charCodeAt(0))).toEqual([2]);
  for (let d = 0; d <= 9; d++) expect(String(d).charCodeAt(0) & 15).toBe(d);
  const states = scenarios("ko")[1].frames.map((f) => f.state as PairState);
  expect(states.slice(1).map((s) => changed(s.top.code, s.bottom!.code))).toEqual([
    [2],
    [2],
    [2, 3],
    [1],
  ]);
  expect(states[4].bottom!.code).toBe(3);
});

it("탭은 8의 배수 칸으로, 백스페이스는 한 칸 뒤로 커서만 옮긴다", () => {
  const states = scenarios("ko")[2].frames.map((f) => f.state as ScreenState);
  expect(states.map((s) => s.cursor)).toEqual([0, 1, 2, 8, 9, 8, 9]);
  expect(states.map((s) => s.drew)).toEqual([false, true, true, false, true, false, true]);
  // tmux 로 본 화면: 0번과 1번 칸에 ab, 8번 칸에 d
  expect(states[6].cells.map((c) => c || " ").join("")).toBe("ab      d   ");
});
