import { describe, expect, it } from "vitest";
import { Cluster } from "./cluster";
import type { CommitState } from "./commit-state";
import { LEVELS, TOOK, describe as say, scenarios } from "./frames";

const [alone, together, levels] = scenarios("ko").map((s) => s.frames.map((f) => f.state));
const commits = (states: typeof alone) =>
  states.filter((s): s is CommitState => s.kind === "commit");

describe("동기 복제 장면", () => {
  it("기다리지 않으면 답한 값이 주 서버와 함께 사라진다", () => {
    const s = commits(alone);
    expect(s.map((x) => x.commits.at(-1)?.answer)).toEqual(["told", "told", "told", "told"]);
    expect(s[1].primary.reads).toBe("A=70");
    expect(s[1].standbys[0].reads).toBe("A=100");
    expect(s[3]).toMatchObject({
      primary: { on: false },
      standbys: [{ reads: "A=100", lost: true }],
    });
  });

  it("기다리면 대기 서버의 디스크에 내려간 뒤에야 답하고 보인다", () => {
    const s = commits(together);
    expect(s.map((x) => x.commits[1]?.answer ?? null)).toEqual([
      null,
      "wait",
      "wait",
      "told",
      "told",
    ]);
    expect(s.map((x) => x.primary.reads)).toEqual(["A=100", "A=100", "A=100", "A=70", "A=70"]);
    expect(s[3].standbys[0].reads).toBe("A=100");
    expect(s[4].standbys[0].reads).toBe("A=70");
  });

  it("뒤의 설정일수록 더 먼 자리까지 기다린다", () => {
    expect(LEVELS).toEqual(["off", "local", "remote_write", "on", "remote_apply"]);
    expect(TOOK).toHaveLength(LEVELS.length);
    expect(levels.map((s) => (s.kind === "levels" ? s.reached : -1))).toEqual([0, 1, 2, 3, 4, 4]);
  });

  it("취소하면 답 대신 경고이고, 확정은 남는다", () => {
    const c = new Cluster({ A: 1 }, 1).commit("T", "A", 2);
    expect([c.answer(0), c.primaryReads().A]).toEqual(["wait", 1]);
    c.cancel("T");
    expect([c.answer(0), c.primaryReads().A, c.kept(0)]).toEqual(["warned", 2, "here"]);
    expect(() => c.power(0, false).receive(0)).toThrow();
  });

  it("말로 옮긴 상태", () => {
    expect(say(alone[3])).toContain("답한 값을 잃음");
    expect(say(levels[3])).toContain("off, local, remote_write, on");
  });
});
