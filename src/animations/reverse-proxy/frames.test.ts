import { describe as group, expect, it } from "vitest";
import { SLOW, describe, scenarios } from "./frames";

group("앞에 선 서버", () => {
  const [work, down, slow] = scenarios("ko");

  it("바깥 길의 말은 모두 암호로 싸여 있고, 안쪽 길의 말은 아니다", () => {
    for (const { word } of [...work.frames, ...down.frames].map(({ state }) => state))
      if (word) expect(word.locked).toBe([word.from, word.to].includes("browser"));
  });

  it("디스크의 파일에는 앱이 필요 없다", () => {
    const step = down.frames.find(({ state }) => state.word?.from === "disk")!;
    expect(step.state.app).toBe("down");
    expect(describe(step.state)).toBe("disk to front: site.css | app down | page 502 | file 200");
  });

  it("앱이 꺼져 있으면 502, 답이 늦으면 504", () => {
    const answers = down.frames
      .filter(({ state }) => state.word?.to === "browser")
      .map(({ state }) => [state.app, state.word!.text]);
    expect(answers).toEqual([
      ["down", "502"],
      ["busy", "504"],
    ]);
  });

  it("먼저 받아 두면 앱이 붙들린 시간만 줄고 손님의 시간은 같다", () => {
    expect(SLOW.keeping).toBeLessThan(SLOW.passing);
    expect(SLOW.passing).toBeLessThan(SLOW.guest);
    expect(slow.frames.map(({ state }) => describe(state)).at(-1)).toBe("guest 3.9 s | app 0.01 s");
  });
});
