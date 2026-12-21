import { describe, expect, it } from "vitest";
import {
  ChildTable,
  WCOREDUMP,
  WEXITSTATUS,
  WIFCONTINUED,
  WIFEXITED,
  WIFSIGNALED,
  WIFSTOPPED,
  WSTOPSIG,
  WTERMSIG,
  exitStatus,
  hex,
  scenarios,
  signalStatus,
} from "./frames";

describe("상태 값 매크로 (실험값: gcc:14 컨테이너, glibc 2.41)", () => {
  it("exit(3) = 0x0300, exit(300) = 0x2c00 (44)", () => {
    expect(hex(exitStatus(3))).toBe("0x0300");
    expect(hex(exitStatus(300))).toBe("0x2c00");
    expect([WIFEXITED(0x0300), WEXITSTATUS(0x0300), WEXITSTATUS(0x2c00)]).toEqual([true, 3, 44]);
  });

  it("SIGTERM = 0x000f, 코어를 남긴 SIGSEGV = 0x008b, SIGKILL = 0x0009", () => {
    expect([hex(signalStatus(15)), hex(signalStatus(11, true)), hex(signalStatus(9))]).toEqual([
      "0x000f",
      "0x008b",
      "0x0009",
    ]);
    expect([WIFEXITED(0x000f), WIFSIGNALED(0x000f), WTERMSIG(0x000f), WCOREDUMP(0x000f)]).toEqual([
      false,
      true,
      15,
      false,
    ]);
    expect([WTERMSIG(0x008b), WCOREDUMP(0x008b)]).toEqual([11, true]);
  });

  it("멈춤 0x137f 와 다시 돎 0xffff 는 시그널 죽음이 아니다", () => {
    expect([WIFSTOPPED(0x137f), WSTOPSIG(0x137f), WIFSIGNALED(0x137f), WIFEXITED(0x137f)]).toEqual([
      true,
      19,
      false,
      false,
    ]);
    expect([WIFCONTINUED(0xffff), WIFSIGNALED(0xffff), WIFSTOPPED(0xffff)]).toEqual([
      true,
      false,
      false,
    ]);
  });

  it("시그널로 죽었을 때 확인 없이 읽은 WEXITSTATUS 는 0", () => {
    expect(WEXITSTATUS(0x000f)).toBe(0);
  });
});

describe("ChildTable", () => {
  it("실행 중인 자식만 있으면 WNOHANG 는 0, 끝나면 좀비, 거두면 사라지고, 없으면 ECHILD", () => {
    const t = new ChildTable();
    t.spawn(301);
    expect(t.waitpid(-1, true)).toEqual({ ret: 0, status: null, errno: null });
    t.exit(301, 3);
    expect(t.list()).toEqual([{ pid: 301, state: "zombie", status: 0x0300 }]);
    expect(t.waitpid(-1, false)).toEqual({ ret: 301, status: 0x0300, errno: null });
    expect(t.waitpid(-1, false)).toEqual({ ret: -1, status: null, errno: "ECHILD" });
  });

  it("pid 를 지정하면 그 자식만 본다", () => {
    const t = new ChildTable();
    t.spawn(301);
    t.spawn(302);
    t.kill(302, 15);
    expect(t.waitpid(301, true).ret).toBe(0);
    expect(t.waitpid(999, true)).toEqual({ ret: -1, status: null, errno: "ECHILD" });
    expect(t.waitpid(302, false)).toEqual({ ret: 302, status: 0x000f, errno: null });
  });
});

describe("wait-and-exit-status 장면", () => {
  it("거두기 시나리오는 ECHILD 로 끝나고 자식 표가 빈다", () => {
    const last = scenarios("ko")[0].frames.at(-1)!.state;
    expect(last.mode === "reap" && last.children.length === 0 && last.errno === "ECHILD").toBe(
      true,
    );
  });

  it("두 언어의 상태가 같다", () => {
    const en = scenarios("en");
    scenarios("ko").forEach((s, i) =>
      expect(s.frames.map((f) => f.state)).toEqual(en[i].frames.map((f) => f.state)),
    );
  });
});
