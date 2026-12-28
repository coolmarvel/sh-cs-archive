import { describe, expect, it } from "vitest";
import { describe as say, scenarios, type LogState } from "./frames";
import { LogStore } from "./log-store";

const [pages, log, wrong] = scenarios("ko").map((s) => s.frames.map((f) => f.state));
const memory = (s: LogState) => s.pages.map((p) => p.memory).join(" ");
const disk = (s: LogState) => s.pages.map((p) => p.disk).join(" ");

describe("먼저 쓰는 로그 장면", () => {
  it("페이지를 내리면 확정마다 바뀐 페이지 수만큼 쓴다", () => {
    expect(pages.map((s) => s.writes)).toEqual([0, 0, 2, 4]);
    expect(disk(pages[1])).toBe("100 100 100");
    expect(disk(pages[3])).toBe("50 130 120");
    expect(pages.every((s) => s.log.length === 0)).toBe(true);
  });

  it("로그를 내리면 확정마다 한 번 쓰고, 디스크의 페이지는 그대로다", () => {
    expect(log.map((s) => s.writes)).toEqual([0, 0, 1, 2, 2]);
    expect(disk(log[4])).toBe("100 100 100");
    expect(memory(log[4])).toBe("50 130 120");
    // 확정했다는 답은 그 확정 기록이 디스크에 있을 때만 나간다
    for (const s of log)
      for (const t of s.committed)
        expect(s.log.find((r) => r.tx === t && r.kind === "commit")?.onDisk).toBe(true);
    // 디스크의 로그만으로 메모리의 값을 다시 만들 수 있다
    const redo: Record<string, string> = { A: "100", B: "100", C: "100" };
    for (const r of log[4].log) if (r.onDisk && r.page) redo[r.page] = r.value!;
    expect(Object.values(redo).join(" ")).toBe(memory(log[4]));
  });

  it("돈의 합은 늘 300이다", () => {
    for (const s of [...pages, ...log])
      expect(s.pages.reduce((a, p) => a + Number(p.memory), 0)).toBe(300);
  });

  it("페이지를 로그보다 먼저 내리고 꺼지면, 색인과 표가 어긋나고 로그도 없다", () => {
    expect(wrong[1].wrote).toEqual(["색인"]);
    expect(wrong[1].log.every((r) => !r.onDisk)).toBe(true);
    expect(wrong[3].log).toEqual([]);
    expect(disk(wrong[3])).toBe("비었음 책 7");
    expect(wrong[3].alive).toBe(false);
  });

  it("규칙은 그 페이지를 바꾼 기록이 내려간 뒤에야 페이지를 내리게 한다", () => {
    const db = new LogStore({ A: "1", B: "1" });
    db.change("T1", "A", "2");
    expect(db.mayWrite("A")).toBe(false);
    expect(db.mayWrite("B")).toBe(true);
    db.flushLog();
    expect(db.mayWrite("A")).toBe(true);
  });

  it("말로 옮긴 상태", () => {
    expect(say(log[2])).toContain("로그 A=70 B=130 T1 확정 / T1 확정 / 디스크에 1번 씀");
    expect(say(wrong[2])).toContain("표 메모리 없음 디스크 비었음");
  });
});
