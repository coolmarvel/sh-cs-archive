import { describe, expect, it } from "vitest";
import { ARRAY_SUM_CODE, arraySumFrames } from "./frames";

describe("arraySumFrames", () => {
  it("시작, 칸마다 한 단계, 끝 단계를 만든다", () => {
    const frames = arraySumFrames([3, 1, 4]);
    expect(frames).toHaveLength(5);
    expect(frames.map((f) => f.state.sum)).toEqual([0, 3, 4, 8, 8]);
    expect(frames.map((f) => f.state.index)).toEqual([null, 0, 1, 2, null]);
    expect(frames.at(-1)?.state.done).toBe(true);
  });

  it("빈 배열이면 시작과 끝 두 단계, 합계 0", () => {
    const frames = arraySumFrames([]);
    expect(frames).toHaveLength(2);
    expect(frames.at(-1)?.state).toMatchObject({ sum: 0, done: true });
  });

  it("음수도 그대로 더한다", () => {
    expect(arraySumFrames([10, -4, 6]).at(-1)?.state.sum).toBe(12);
  });

  it("강조 줄 번호는 코드 범위 안에 있다", () => {
    for (const frame of arraySumFrames([1, 2])) {
      expect(frame.line).toBeGreaterThanOrEqual(1);
      expect(frame.line).toBeLessThanOrEqual(ARRAY_SUM_CODE.length);
    }
  });
});

describe("arraySumFrames 영어 설명", () => {
  it("값은 같고 설명만 영어로 바뀐다", () => {
    const ko = arraySumFrames([3, 1], "ko");
    const en = arraySumFrames([3, 1], "en");
    expect(en.map((f) => f.state)).toEqual(ko.map((f) => f.state));
    expect(en[1].caption).toBe("Add a[0] = 3, so sum is 3");
  });
});
