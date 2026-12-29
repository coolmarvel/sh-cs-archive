import { describe, expect, it } from "vitest";
import { describe as say, scenarios } from "./frames";
import { Pair } from "./replay";

const [long, early, altered] = scenarios("ko").map((s) => s.frames.map((f) => f.state));
const turns = (states: typeof long) => states.map((s) => s.turns.join(" "));

describe("대기 서버의 질의 충돌 장면", () => {
  it("청소 기록에서 멈추고, 뒤의 변경까지 밀리고, 취소하면 풀린다", () => {
    expect(turns(long)).toEqual([
      "",
      "replayed",
      "replayed",
      "replayed held",
      "replayed held behind",
      "replayed replayed replayed",
      "replayed replayed replayed",
    ]);
    expect(long.map((s) => s.query.look)).toEqual([
      "running",
      "running",
      "running",
      "running",
      "running",
      "canceled",
      "running",
    ]);
    expect([long[4].query.text, long[6].query.text]).toEqual(["A=100", "A=70"]);
    expect(long[2].primary[0].look).toBe("cleaned");
    expect(long[2].standby[0].look).toBe("old");
  });

  it("미리 알리면 멈추는 기록이 없고, 옛 버전은 질의가 끝난 뒤에 치운다", () => {
    expect(early.some((s) => s.turns.includes("held"))).toBe(false);
    expect(early.map((s) => s.primary[0].look)).toEqual([
      "current",
      "old",
      "old",
      "old",
      "cleaned",
    ]);
    expect(early.map((s) => s.known)).toEqual([true, true, true, false, false]);
  });

  it("잠금은 미리 알려도 막는다", () => {
    expect(turns(altered)).toEqual(["", "", "held", "replayed"]);
    expect(altered[2].known).toBe(true);
    expect(altered[3].query.look).toBe("canceled");
  });

  it("보는 버전을 치우는 기록에만 걸린다", () => {
    const p = new Pair([{ text: "A=1", look: "current" }])
      .write({ kind: "update", text: "A=2" })
      .follow()
      .query();
    p.write({ kind: "cleanup" }).follow();
    expect([p.replayed, p.conflict()]).toEqual([2, false]);
  });

  it("말로 옮긴 상태", () => {
    expect(say(long[4])).toContain("청소 질의 때문에 멈춤 | B=90 뒤에서 기다림");
    expect(say(early[0])).toContain("대기 서버의 질의를 들음");
  });
});
