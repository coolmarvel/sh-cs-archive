// futex 장면의 값 (레슨 futex). glibc 2.41 의 규칙을 따로 적어 장면의 명령 차례가 그 규칙에서 나오는지 본다.
// 다툼 시나리오의 기대값은 strace 실험(states 모드, 세 번 모두 같음): FUTEX_WAIT(2) 하나, FUTEX_WAKE(1) = 1, FUTEX_WAKE(1) = 0,
// 낱말 1, 2, 2, 0.
import { describe, expect, it } from "vitest";
import { PLANS, run, scenarios, type FutexState } from "./frames";

const words = (ms: FutexState[]) => ms.map((s) => s.word);

/** glibc 2.41: 앞 명령의 결과가 정하는 같은 스레드의 다음 명령 */
function nextOf(s: FutexState, who: "T1" | "T2"): string | null {
  const a = s.last[who];
  if (!a) return null;
  if (a.kind === "cas") return a.ok ? null : "xchg2";
  if (a.kind === "xchg") {
    if (a.put === 2) return a.old === 0 ? null : "wait"; // 옛 값이 0 이면 얻었다
    return a.old > 1 ? "wake" : null; // 풀 때 옛 값이 1 보다 크면 깨운다
  }
  if (a.kind === "wait") return a.slept ? "xchg2 after wake" : "xchg2"; // EAGAIN 이면 바로 다시
  return null;
}

describe("futex", () => {
  it("다툼 없음: 낱말 0, 1, 0, 1, 0 이고 시스템 호출은 0 번", () => {
    const ms = run("free");
    expect(words(ms)).toEqual([0, 1, 0, 1, 0]);
    expect(ms.at(-1)!.waits + ms.at(-1)!.wakes).toBe(0);
  });
  it("다툼: WAIT 하나, WAKE 둘(1 과 0), 낱말은 실험과 같은 1, 2, 2, 0 을 지난다", () => {
    const ms = run("contended");
    expect(words(ms)).toEqual([0, 1, 1, 2, 2, 0, 0, 2, 0, 0]);
    const end = ms.at(-1)!;
    expect([end.waits, end.wakes]).toEqual([1, 2]);
    const wakes = ms.flatMap((s) => {
      const a = s.turn ? s.last[s.turn] : null;
      return a?.kind === "wake" ? [a.woke] : [];
    });
    expect(wakes).toEqual([1, 0]);
    // T2 는 잠든 동안만 커널 줄에 있다
    expect(ms.map((s) => s.queue.join(""))).toEqual(["", "", "", "", "T2", "T2", "", "", "", ""]);
  });
  it("먼저 온 깨우기: WAKE 가 0 을 돌려준 뒤 WAIT 는 EAGAIN, 그래도 T2 가 얻는다", () => {
    const ms = run("race");
    expect(ms[0].word).toBe(1);
    expect(ms[0].owner).toBe("T1");
    const wait = ms.find((s) => s.turn && s.last[s.turn]?.kind === "wait")!;
    expect(wait.last.T2).toEqual({ kind: "wait", who: "T2", slept: false });
    expect(wait.queue).toEqual([]);
    expect(ms.find((s) => s.owner === "T2")).toBeDefined();
    expect([ms.at(-1)!.waits, ms.at(-1)!.wakes]).toEqual([1, 2]);
  });
  it("모든 시나리오의 명령 차례가 glibc 규칙에서 나온다", () => {
    for (const plan of Object.keys(PLANS) as (keyof typeof PLANS)[]) {
      const ms = run(plan);
      PLANS[plan].forEach(([who, op], k) => {
        const want = nextOf(ms[k], who);
        // 앞 명령이 다음을 정하면 그대로여야 한다 (잠들었다 깬 뒤에는 xchg2)
        if (want === "xchg2 after wake") expect(op).toBe("xchg2");
        else if (want) expect(op).toBe(want);
      });
      // 끝나면 낱말 0, 주인 없음, 줄 빔
      const end = ms.at(-1)!;
      expect([end.word, end.owner, end.queue.length]).toEqual([0, null, 0]);
    }
  });
  it("시나리오 셋, 단계 5, 10, 9, 끝 단계는 정리만 더한다", () => {
    const sc = scenarios("ko");
    expect(sc.map((s) => s.frames.length - 1)).toEqual([5, 10, 9]);
    for (const s of sc) {
      const [a, b] = s.frames.slice(-2);
      expect({ ...b.state, summary: false }).toEqual({ ...a.state, turn: null });
    }
  });
});
