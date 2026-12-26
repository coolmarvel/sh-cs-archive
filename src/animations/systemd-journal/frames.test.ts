import { describe, expect, it } from "vitest";
import { LINES, command, fromOutput, match, scenarios, type JournalState } from "./frames";

const ids = (s: JournalState) => s.lines.filter((l) => match(l, s.filter!)).map((l) => l.id);

describe("저널 (OS-010)", () => {
  it("조건을 더할 때마다 줄이 준다", () => {
    const states = scenarios("ko")[1].frames.map((f) => f.state);
    expect(states.map(ids)).toEqual([[1, 2, 3, 4, 5], [1, 2, 3, 5], [2, 3, 5], [5], [3, 5]]);
    expect(states.map((s) => command(s.filter!))).toEqual([
      "journalctl",
      "journalctl -u app",
      "journalctl -u app -b",
      "journalctl -u app -b -p warning",
      "journalctl -u app -b -p warning",
    ]);
  });

  it("-u 는 systemd 가 그 유닛에 대해 쓴 줄도 고른다", () => {
    const from = LINES.filter((l) => match(l, { unit: "app" })).map((l) => l.from);
    expect(new Set(from)).toEqual(new Set(["server", "systemd"]));
  });

  it("화면에 쓴 줄은 info 이고, 줄머리 <N> 은 중요도로 읽고 뗀다", () => {
    expect(fromOutput("hello")).toEqual({ priority: "info", text: "hello" });
    expect(fromOutput("<4>low disk")).toEqual({ priority: "warning", text: "low disk" });
    expect(fromOutput("<9>x")).toEqual({ priority: "info", text: "<9>x" });
  });
});
