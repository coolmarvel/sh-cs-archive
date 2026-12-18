import { describe, expect, it } from "vitest";
import {
  arrivals,
  describe as say,
  readText,
  scenarios,
  type LettersState,
  type RetryState,
} from "./frames";

const [letters, retry] = scenarios("ko").map((s) => s.frames.map((f) => f.state));

describe("UDP 로 보내기 (NET-003)", () => {
  it("하나는 사라지고 하나는 앞질러져 H, E, O, L 로 읽힌다", () => {
    expect(arrivals(5)).toEqual([0, 1, 4, 3]);
    const last = letters.at(-1) as LettersState;
    expect(readText(last)).toBe("HEOL");
    expect(last.spots.filter((s) => s === "lost")).toHaveLength(1);
    expect(say(last)).toBe("app read HEOL | L lost | one place empty | sender does not know");
  });

  it("늦은 글자는 앞지른 글자가 읽힐 때 아직 길에 있다", () => {
    expect((letters[3] as LettersState).spots[3]).toBe("cloud");
    expect(readText(letters[3] as LettersState)).toBe("HEO");
  });

  it("앱이 시간을 다 기다린 뒤에야 다시 보내고 답을 받는다", () => {
    const states = retry as RetryState[];
    expect(states[2]).toMatchObject({ packet: null, waited: 1 });
    expect(states[3].packet).toEqual({ what: "query", n: 2, at: "server" });
    expect(states.at(-1)).toMatchObject({ answered: true });
  });
});
