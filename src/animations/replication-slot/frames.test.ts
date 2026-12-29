import { describe, expect, it } from "vitest";
import { describe as say, scenarios } from "./frames";

const [without, held, left] = scenarios("ko").map((s) => s.frames.map((f) => f.state));

describe("복제 슬롯 장면", () => {
  it("슬롯이 없으면 체크포인트가 대기 서버의 파일까지 지운다", () => {
    expect(without.map((s) => s.first)).toEqual([1, 1, 1, 5, 5]);
    expect(without[3].removed).toEqual([1, 2, 3, 4]);
    expect(without.at(-1)).toMatchObject({ standby: "refused", next: 3 });
  });

  it("슬롯이 있으면 그 자리부터는 남고, 따라잡은 뒤에 지운다", () => {
    expect(held.map((s) => [s.first, s.slot])).toEqual([
      [1, 3],
      [1, 3],
      [3, 3],
      [3, 3],
      [3, 5],
      [5, 5],
    ]);
    for (const s of held) expect(s.standby).not.toBe("refused");
  });

  it("한도를 넘은 슬롯은 체크포인트가 버린다", () => {
    expect(left.map((s) => s.slot)).toEqual([3, 3, 3, "lost", "lost"]);
    expect(left.map((s) => s.last - s.first + 1)).toEqual([1, 3, 6, 1, 1]);
    expect(left.at(-1)?.standby).toBe("refused");
  });

  it("지운 파일은 언제나 두 표지보다 앞에 있다", () => {
    for (const s of [...without, ...held, ...left])
      for (const n of s.removed) {
        expect(n).toBeLessThan(s.redo);
        if (typeof s.slot === "number") expect(n).toBeLessThan(s.slot);
      }
  });

  it("말로 옮긴 상태", () => {
    expect(say(held[2])).toContain("파일 3 4 5 (48MB) / 되살리기는 5번부터 / 슬롯 3");
    expect(say(left[3])).toContain("못 쓰는 슬롯");
  });
});
