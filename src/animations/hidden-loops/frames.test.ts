import { describe as suite, expect, it } from "vitest";
import { typed } from "@/lib/player/typed";
import { PIECES, WORD, input, movedBy, scenarios, total } from "./frames";

const totals = (k: number) => scenarios("ko")[k].frames.map((f) => total(f.state));

suite("한 줄 속에 숨은 반복 (CASE-854)", () => {
  it("붙일 때마다 새로 옮기면 30글자, 모아서 옮기면 10글자다", () => {
    expect(totals(0)).toEqual([2, 6, 12, 30, 30]);
    expect(totals(1)).toEqual([0, 0, 6, 10]);
  });

  it("실제로 새 글을 만들며 옮긴 글자를 세어도 같다", () => {
    for (let count = 1; count <= PIECES.length; count++) {
      let [text, moved] = ["", 0];
      for (const piece of PIECES.slice(0, count)) {
        text += piece;
        moved += text.length;
      }
      expect(movedBy(count)).toBe(moved);
    }
  });

  it("다섯 글자를 보며 길이를 매번 물으면 36칸, 한 번만 물으면 6칸이다", () => {
    expect(totals(2)).toEqual([6, 12, 36, 6]);
    // 끝 표시가 나올 때까지 세는 일을 글자마다, 그리고 끝에서 한 번 더 한다
    let cells = 0;
    const length = () => {
      let n = 0;
      while (WORD[n] !== "0") n++;
      cells += n + 1;
      return n;
    };
    for (let i = 0; i < length(); i++);
    expect(cells).toBe(36);
  });
});

suite("직접 입력 (CASE-854)", () => {
  it("조각이 k 개면 k(k + 1) 글자를 옮긴다", () => {
    for (const { label, values, frames } of typed(input)) {
      const [count] = values as [number];
      expect(total(frames.at(-1)!.state), label).toBe(count * (count + 1));
      expect(frames.at(-1)!.caption, label).toContain(`${count * 2}글자를 만드는 데`);
    }
  });
});
