import { describe, expect, it } from "vitest";
import { describe as say, scenarios, type FlushState } from "./frames";

const [only, flushed, died] = scenarios("ko").map((s) => s.frames.map((f) => f.state));
const where = (s: FlushState) =>
  (["program", "system", "disk"] as const).filter((l) => s.has[l]).join("+");

describe("쓰기와 내리기 장면", () => {
  it("쓰기만 하면 저장 장치에는 없고, 전원이 나가면 사라진다", () => {
    expect(only.map(where)).toEqual(["program", "program+system", "", ""]);
    expect(only.map((s) => s.answer)).toEqual(["none", "written", "none", "missing"]);
  });

  it("내렸다는 답은 저장 장치에 있은 뒤에만 오고, 전원이 나가도 남는다", () => {
    expect(flushed.map((s) => s.has.disk)).toEqual([false, false, true, true, true]);
    for (const s of flushed) if (s.answer === "flushed") expect(s.has.disk).toBe(true);
    expect(where(flushed[3])).toBe("disk");
    expect(flushed[4].answer).toBe("found");
  });

  it("프로그램만 죽으면 운영체제에 넘긴 글은 남고, 나중에 스스로 내려간다", () => {
    expect(died.map(where)).toEqual([
      "program+system",
      "system",
      "system+disk",
      "program+system+disk",
    ]);
    expect(died[1].on).toEqual({ program: false, system: true });
    expect(died[3].answer).toBe("found");
  });

  it("말로 옮긴 상태", () => {
    expect(say(only[2])).toBe("주문 7: 아무 데도 없음 / 답 없음, 프로그램 꺼짐, 운영체제 꺼짐");
    expect(say(flushed[1])).toBe("주문 7: 프로그램, 운영체제 / 기다리는 중");
  });
});
