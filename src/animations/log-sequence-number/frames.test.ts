import { describe, expect, it } from "vitest";
import { describe as say, scenarios, type LsnState } from "./frames";

const [append, pages] = scenarios("ko").map((s) => s.frames.map((f) => f.state));
const lsn = (s: LsnState) => [s.insert, s.flush];

describe("LSN 장면", () => {
  it("기록이 붙으면 넣은 위치만 가고, 확정은 내린 위치가 닿을 때 답한다", () => {
    expect(append.map(lsn)).toEqual([
      [1000, 1000],
      [1072, 1000],
      [1144, 1000],
      [1184, 1000],
      [1184, 1184],
    ]);
    expect(append.map((s) => s.tx)).toEqual(["none", "works", "works", "waits", "committed"]);
    for (const s of append) if (s.tx === "committed") expect(s.flush).toBe(s.insert);
  });

  it("기록은 빈틈없이 이어지고, 길이는 끝에서 시작을 뺀 값이다", () => {
    for (const s of [...append, ...pages]) {
      s.pieces.forEach((p, i) => {
        expect(p.from).toBe(i ? s.pieces[i - 1].to : 1000);
        expect(p.to - p.from).toBe(p.kind === "change" ? 72 : 40);
        expect(p.onDisk).toBe(p.to <= s.flush);
      });
    }
  });

  it("페이지는 제 LSN 까지 로그가 내려간 뒤에만 쓴다", () => {
    expect(pages[0].pages.map((p) => p.lsn)).toEqual([1072, 1144]);
    expect(pages[1].trying).toEqual({ page: "A", ok: true });
    expect(pages[3].trying).toEqual({ page: "B", ok: false });
    expect(pages.map((s) => s.flush)).toEqual([1072, 1072, 1072, 1072, 1144, 1144]);
    for (const s of pages)
      for (const p of s.pages) if (p.written) expect(p.lsn).toBeLessThanOrEqual(s.flush);
    expect(pages[5].pages.every((p) => p.written)).toBe(true);
  });

  it("말로 옮긴 상태", () => {
    expect(say(append[3])).toContain("넣은 1184 내린 1000 / T1 기다림");
    expect(say(pages[3])).toContain("B 아직 안 됨");
  });
});
