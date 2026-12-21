import { describe, expect, it } from "vitest";
import { LockProc, scenarios } from "./frames";

describe("LockProc (실험: parent: got the lock, child : timed out)", () => {
  it("fork 는 부른 스레드 하나와 잠금 상태를 복사한다", () => {
    const p = new LockProc();
    p.lock("T2");
    const c = p.fork("T1");
    expect([c.threads, c.owner]).toEqual([["T1"], "T2"]);
  });

  it("부모는 T2 가 풀면 얻고, 자식은 풀어 줄 스레드가 없어 시간 초과", () => {
    const p = new LockProc();
    p.lock("T2");
    const c = p.fork("T1");
    p.unlock("T2");
    expect(p.timedlock("T1")).toBe("got");
    expect(c.timedlock("T1")).toBe("timeout");
  });
});

describe("fork-in-threaded-programs 장면", () => {
  it("경합 시나리오: exec 뒤 helper 가 3번을 쥐고, O_CLOEXEC 시나리오에서는 닫힌다", () => {
    const [, race, fixed] = scenarios("ko");
    const raceEnd = race.frames.at(-1)!.state;
    const fixedEnd = fixed.frames.at(-1)!.state;
    expect(raceEnd.mode === "cloexec" && raceEnd.child).toEqual({
      fd3: { open: true, cloexec: false },
      program: "helper",
    });
    expect(fixedEnd.mode === "cloexec" && fixedEnd.child).toEqual({
      fd3: { open: false, cloexec: true },
      program: "helper",
    });
  });

  it("잠금 시나리오: 자식 T1 은 시간 초과로 끝난다", () => {
    const end = scenarios("ko")[0].frames.at(-1)!.state;
    expect(end.mode === "lock" && end.child?.t1).toBe("timeout");
  });

  it("두 언어의 상태가 같다", () => {
    const en = scenarios("en");
    scenarios("ko").forEach((s, i) =>
      expect(s.frames.map((f) => f.state)).toEqual(en[i].frames.map((f) => f.state)),
    );
  });
});
