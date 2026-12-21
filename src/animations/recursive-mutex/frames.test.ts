// 뮤텍스 종류 장면의 값 (레슨 recursive-mutex). 기대값은 relock 실험(glibc 2.41)에서 다섯 번 모두 같게 나온 결과다.
import { describe, expect, it } from "vitest";
import { apply, run, scenarios, type RelockState } from "./frames";

const results = (ms: RelockState[]) =>
  ms.slice(1).map((s) => {
    const who = s.turn;
    return who ? `${who} ${s.last[who]!.op} ${s.last[who]!.result ?? "blocked"}` : "still";
  });

describe("뮤텍스 종류", () => {
  it("재귀: 횟수 1, 2, 1, 0 을 지나고, 그동안 남의 trylock 은 EBUSY, 0 이 되면 남이 얻는다", () => {
    const ms = run("RECURSIVE");
    expect(ms.map((s) => s.count)).toEqual([0, 1, 2, 2, 1, 1, 0, 1]);
    expect(results(ms)).toEqual([
      "T1 lock 0",
      "T1 lock 0",
      "T2 trylock EBUSY",
      "T1 unlock 0",
      "T2 trylock EBUSY",
      "T1 unlock 0",
      "T2 trylock 0",
    ]);
    expect(ms.at(-1)!.owner).toBe("T2");
  });
  it("오류 검사: lock=0 relock=EDEADLK other-unlock=EPERM unlock=0 unlock-again=EPERM", () => {
    const ms = run("ERRORCHECK");
    expect(results(ms)).toEqual([
      "T1 lock 0",
      "T1 lock EDEADLK",
      "T2 unlock EPERM",
      "T1 unlock 0",
      "T1 unlock EPERM",
    ]);
    // 오류는 뮤텍스를 바꾸지 않는다
    expect(ms[2].owner).toBe("T1");
    expect(ms[3].owner).toBe("T1");
    expect(ms.at(-1)!.owner).toBeNull();
  });
  it("보통: 주인이 다시 잠그면 돌아오지 않고, 남의 trylock 은 EBUSY", () => {
    const ms = run("NORMAL");
    expect(ms[2].stuck).toBe(true);
    expect(ms[2].last.T1).toEqual({ op: "lock", result: null });
    expect(ms[3].stuckFor).toBe(1);
    expect(results(ms).at(-1)).toBe("T2 trylock EBUSY");
    expect(ms.at(-1)!.owner).toBe("T1");
  });
  it("재귀가 아닌 종류는 잠근 횟수를 세지 않는다", () => {
    for (const kind of ["ERRORCHECK", "NORMAL"] as const) {
      for (const s of run(kind)) expect(s.count).toBe(0);
    }
  });
  it("재귀 뮤텍스의 trylock 은 주인이면 횟수를 올린다", () => {
    const s = apply(apply(run("RECURSIVE")[0], "T1", "lock"), "T1", "trylock");
    expect(s.count).toBe(2);
    expect(s.last.T1!.result).toBe("0");
  });
  it("시나리오 셋, 단계 8, 6, 5, 끝 단계는 정리만 더한다", () => {
    const sc = scenarios("en");
    expect(sc.map((s) => s.frames.length - 1)).toEqual([8, 6, 5]);
    for (const s of sc) {
      const [a, b] = s.frames.slice(-2);
      expect({ ...b.state, summary: false }).toEqual({ ...a.state, turn: null, changed: [] });
    }
  });
});
