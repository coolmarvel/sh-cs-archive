import { describe as suite, expect, it } from "vitest";
import { FIVE, WITH_NEGATIVE, describe, scenarios, sumFrames } from "./frames";

suite("수를 차례로 더하기 (CASE-001, CASE-002)", () => {
  it("시작, 수마다 한 단계, 끝 단계를 만들고 합이 하나씩 쌓인다", () => {
    const frames = sumFrames(FIVE, "ko");
    expect(frames.map((f) => f.state.sum)).toEqual([0, 3, 4, 8, 9, 14, 14]);
    expect(frames.map((f) => f.state.at)).toEqual([null, 0, 1, 2, 3, 4, null]);
    expect(frames.map((f) => f.state.added)).toEqual([0, 1, 2, 3, 4, 5, 5]);
    expect(frames[3].caption).toBe("3번째 수 4를 더합니다. 합은 8입니다.");
  });

  it("수가 하나도 없으면 시작과 끝 두 단계이고 합은 0이다", () => {
    const frames = sumFrames([], "ko");
    expect(frames).toHaveLength(2);
    expect(frames.at(-1)!.state).toMatchObject({ added: 0, sum: 0 });
  });

  it("음수를 더하면 합이 줄어든다", () => {
    const frames = sumFrames(WITH_NEGATIVE, "ko");
    expect(frames.map((f) => f.state.sum)).toEqual([0, 10, 6, 12, 12]);
    expect(frames[2].caption).toContain("줄어듭니다");
  });

  it("두 언어의 값은 같고 설명만 다르다", () => {
    const [ko, en] = [scenarios("ko"), scenarios("en")];
    expect(en.map((s) => s.frames.map((f) => f.state))).toEqual(
      ko.map((s) => s.frames.map((f) => f.state)),
    );
    expect(describe(ko[0].frames[3].state)).toBe("수 3, 1, [4], 1, 5 가운데 3개를 더함, 합 8");
  });
});
