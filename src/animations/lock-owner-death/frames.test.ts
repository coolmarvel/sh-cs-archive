// 주인이 사라진 잠금 장면의 값 (레슨 lock-owner-death). 기대값은 ownerdeath 실험(glibc 2.41, 다섯 번 모두 같음)과
// OSTEP 29 장의 출구 하나 꼴을 따른다.
import { describe, expect, it } from "vitest";
import { EXIT_LINES, run, scenarios, type DeathState } from "./frames";

const calls = (ms: DeathState[]) =>
  ms
    .slice(1)
    .map((s) =>
      s.turn && s.last[s.turn]
        ? `${s.turn} ${s.last[s.turn]!.op} ${s.last[s.turn]!.result ?? "-"}`
        : "-",
    );

describe("주인이 사라진 잠금", () => {
  it("튼튼하지 않은 뮤텍스: 주인이 쥔 채 끝나도 잠긴 채, trylock EBUSY, clocklock 1 초 한도 뒤 ETIMEDOUT", () => {
    const ms = run("stalled");
    expect(calls(ms)).toEqual([
      "T1 lock 0",
      "T1 end -",
      "T2 trylock EBUSY",
      "T2 clocklock -",
      "T2 clocklock ETIMEDOUT",
    ]);
    // 끝난 뒤에도 주인 자리는 T1 그대로(잠김)
    for (const s of ms.slice(2)) expect(s.owner).toBe("T1");
    expect(ms.at(-1)!.waited).toBe(1000);
    expect(ms.at(-1)!.data).toBe("half");
  });
  it("출구 하나: 오류 길이 고치는 줄을 건너뛰고 unlock(m) 을 지나 T2 가 얻는다", () => {
    const ms = run("exit");
    expect(ms.map((s) => s.line)).toEqual([null, 0, 0, 1, 3, 4]);
    expect(ms[3].jumped).toBe(true);
    expect(ms[4].owner).toBe("T2");
    expect(ms[4].last.T1).toEqual({ op: "unlock", result: "0" });
    expect(ms.at(-1)!.data).toBe("ok");
    expect(ms.at(-1)!.t1).toBe("done");
    expect(EXIT_LINES.ko).toHaveLength(EXIT_LINES.en.length);
  });
  it("튼튼한 뮤텍스: EOWNERDEAD, 고치기, consistent 0, unlock 0, 다시 lock 0", () => {
    const ms = run("robust");
    expect(calls(ms)).toEqual([
      "T1 lock 0",
      "T1 end -",
      "T2 lock EOWNERDEAD",
      "T2 lock EOWNERDEAD",
      "T2 consistent 0",
      "T2 unlock 0",
      "T2 lock 0",
    ]);
    // 주인이 끝나면 주인 자리는 비고 죽음 표시만 남는다 (실험: 낱말 0x40000000)
    expect(ms[2].owner).toBeNull();
    expect(ms[2].ownerGone).toBe(true);
    // EOWNERDEAD 로 얻은 뒤 consistent 전까지는 고칠 차례
    expect(ms[3].owner).toBe("T2");
    expect(ms[3].inconsistent).toBe(true);
    expect(ms[4].data).toBe("fixed");
    expect(ms[5].inconsistent).toBe(false);
  });
  it("시나리오 셋, 단계 6, 6, 8, 끝 단계는 정리만 더한다", () => {
    const sc = scenarios("ko");
    expect(sc.map((s) => s.frames.length - 1)).toEqual([6, 6, 8]);
    for (const s of sc) {
      const [a, b] = s.frames.slice(-2);
      expect({ ...b.state, summary: false }).toEqual({ ...a.state, turn: null });
    }
  });
});
