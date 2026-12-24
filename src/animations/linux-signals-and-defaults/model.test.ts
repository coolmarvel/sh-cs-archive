import { describe, expect, it } from "vitest";
import {
  applyExec,
  applyFork,
  canSendSignal,
  canSetDisposition,
  deliverSignal,
  formatSigMask,
  resolveKillTargets,
  shellExitCode,
  type SenderCred,
  type SigProc,
} from "./model";

const baseProc = (overrides: Partial<SigProc> = {}): SigProc => ({
  pid: 200,
  ppid: 100,
  pgid: 200,
  sid: 100,
  uid: 1000,
  state: "S",
  dispositions: {},
  blocked: [],
  pending: [],
  ...overrides,
});

describe("SignalKernel model (OS-007)", () => {
  it("SIGKILL 과 SIGSTOP 은 SIG_DFL 포함 어떤 설정도 sigaction 에서 EINVAL 을 낸다", () => {
    expect(canSetDisposition("SIGKILL", "catch")).toEqual({ ok: false, errno: "EINVAL" });
    expect(canSetDisposition("SIGKILL", "default")).toEqual({ ok: false, errno: "EINVAL" });
    expect(canSetDisposition("SIGSTOP", "ignore")).toEqual({ ok: false, errno: "EINVAL" });
    expect(canSetDisposition("SIGTERM", "catch")).toEqual({ ok: true, errno: null });
  });

  it("kill(2) 대상 지정과 권한 규칙을 정확히 판정한다", () => {
    const sender: SenderCred = { pid: 100, pgid: 100, sid: 100, uid: 1000 };
    const procs = [
      baseProc({ pid: 1, ppid: 0, pgid: 1, sid: 1, uid: 0, isPid1: true }),
      baseProc({ pid: 100, ppid: 1, pgid: 100, sid: 100, uid: 1000 }),
      baseProc({ pid: 200, ppid: 100, pgid: 200, sid: 100, uid: 1000 }),
      baseProc({ pid: 201, ppid: 200, pgid: 200, sid: 100, uid: 1000 }),
      baseProc({ pid: 300, ppid: 1, pgid: 300, sid: 100, uid: 2000 }),
    ];
    expect(resolveKillTargets(sender, procs, 200).map((p) => p.pid)).toEqual([200]);
    expect(resolveKillTargets(sender, procs, -200).map((p) => p.pid)).toEqual([200, 201]);
    expect(resolveKillTargets(sender, procs, 0).map((p) => p.pid)).toEqual([100]);
    expect(resolveKillTargets(sender, procs, -1).map((p) => p.pid)).toEqual([200, 201, 300]);

    expect(canSendSignal(sender, procs[2], "SIGTERM").ok).toBe(true);
    expect(canSendSignal(sender, procs[4], "SIGTERM")).toEqual({ ok: false, errno: "EPERM" });
    expect(canSendSignal(sender, procs[4], "SIGCONT").ok).toBe(true);
    expect(canSendSignal({ ...sender, privileged: true }, procs[4], "SIGTERM").ok).toBe(true);
  });

  it("D 상태, T 상태, 좀비, 컨테이너 PID 1, 무시 우선과 차단 합쳐짐을 처리한다", () => {
    expect(deliverSignal(baseProc({ state: "D" }), "SIGKILL").kind).toBe("delayed-in-D");
    expect(deliverSignal(baseProc({ state: "T" }), "SIGTERM").kind).toBe("pending-in-T");
    expect(deliverSignal(baseProc({ state: "T" }), "SIGKILL").kind).toBe("terminated");
    expect(deliverSignal(baseProc({ state: "Z" }), "SIGKILL").kind).toBe("no-effect-zombie");
    expect(
      deliverSignal(
        baseProc({ dispositions: { SIGUSR1: "ignore" }, blocked: ["SIGUSR1"] }),
        "SIGUSR1",
      ).kind,
    ).toBe("ignored");
    expect(deliverSignal(baseProc({ isPid1: true }), "SIGTERM")).toEqual({
      kind: "ignored",
      signal: "SIGTERM",
      reason: "pid1-unhandled",
    });
    expect(
      deliverSignal(baseProc({ isPid1: true }), "SIGKILL", { fromOuterNamespace: true }),
    ).toEqual({
      kind: "terminated",
      signal: "SIGKILL",
      shellCode: 137,
      core: false,
    });
    expect(deliverSignal(baseProc({ blocked: ["SIGUSR1"] }), "SIGUSR1")).toEqual({
      kind: "blocked-pending",
      signal: "SIGUSR1",
      pendingCount: 1,
    });
  });

  it("fork 는 잡기와 무시를 모두 상속하고 execve 는 잡기만 기본으로 되돌린다", () => {
    const parent = baseProc({
      dispositions: { SIGUSR1: "catch", SIGUSR2: "ignore" },
      blocked: ["SIGTERM"],
      pending: ["SIGTERM"],
    });
    const child = applyFork(parent, 205);
    expect(child.dispositions).toEqual({ SIGUSR1: "catch", SIGUSR2: "ignore" });
    expect(child.blocked).toEqual(["SIGTERM"]);
    expect(child.pending).toEqual([]);

    const execed = applyExec(child);
    expect(execed.dispositions).toEqual({ SIGUSR2: "ignore" });
    expect(execed.blocked).toEqual(["SIGTERM"]);
  });

  it("/proc/PID/status 비트마스크와 셸 $? 종료 상태를 계산한다", () => {
    expect(formatSigMask(["SIGINT", "SIGQUIT"])).toBe("0000000000000006");
    expect(formatSigMask(["SIGTERM", "SIGCHLD"])).toBe("0000000000014000");
    expect(formatSigMask(["SIGUSR2"])).toBe("0000000000000800");
    expect(shellExitCode({ kind: "exit", code: 300 })).toBe(44);
    expect(shellExitCode({ kind: "signal", signal: "SIGINT" })).toBe(130);
    expect(shellExitCode({ kind: "signal", signal: "SIGKILL" })).toBe(137);
    expect(shellExitCode({ kind: "signal", signal: "SIGPIPE" })).toBe(141);
    expect(shellExitCode({ kind: "signal", signal: "SIGTERM" })).toBe(143);
  });
});
