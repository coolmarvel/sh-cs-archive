// 작은 프로세스 표 검사 (OS-019). 기댓값은 lab/out 의 실제 출력에서 가져왔다
import { describe, expect, it } from "vitest";
import { Kernel, decode, exitStatus, shellStatus, signalStatus } from "./kernel";

const boot = () => {
  const k = new Kernel(10);
  k.boot({ pid: 1, ppid: 0, prog: "init" });
  k.boot({ pid: 2, ppid: 1, prog: "app" });
  return k;
};

describe("상태 값", () => {
  it("CASE-232: status.c 가 찍은 원래 값과 같은 배치", () => {
    expect(exitStatus(3)).toBe(0x0300);
    expect(exitStatus(300)).toBe(0x2c00);
    expect(signalStatus(15)).toBe(0x000f);
    expect(decode(0x0300)).toEqual({ kind: "exited", value: 3 });
    expect(decode(0x2c00)).toEqual({ kind: "exited", value: 44 });
    expect(decode(0x000b)).toEqual({ kind: "signaled", value: 11 });
    expect(decode(0x008b)).toEqual({ kind: "signaled", value: 11 }); // 코어 덤프 비트
    expect(decode(0x137f)).toEqual({ kind: "stopped", value: 19 });
    expect(decode(0xffff)).toEqual({ kind: "continued" });
  });
  it("셸의 $?", () => {
    expect(shellStatus(exitStatus(127))).toBe(127);
    expect(shellStatus(signalStatus(15))).toBe(143);
  });
});

describe("fork 와 exec", () => {
  it("CASE-230: 복사되는 것과 새로 정해지는 것", () => {
    const k = boot();
    k.redirect(2, 1, "out");
    k.printf(2, "x");
    const c = k.fork(2);
    expect(c).toBe(10);
    expect(k.get(c)).toMatchObject({
      pid: 10,
      ppid: 2,
      pgid: 2,
      sid: 2,
      prog: "app",
      fds: ["tty", "out", "tty"],
      buf: ["x"],
    });
    // 복사본이라 한쪽을 바꿔도 다른 쪽은 그대로
    k.redirect(c, 2, "err");
    k.printf(c, "y");
    expect(k.get(2).fds[2]).toBe("tty");
    expect(k.get(2).buf).toEqual(["x"]);
  });
  it("CASE-231: exec 는 PID, PPID, 그룹, 서술자를 남기고 버퍼를 버린다", () => {
    const k = boot();
    k.redirect(2, 1, "out");
    k.printf(2, "x");
    const before = { ...k.get(2) };
    k.exec(2, "uname");
    expect(k.get(2)).toEqual({ ...before, prog: "uname", buf: [] });
    k.exit(2, 0);
    expect(k.files.get("out")).toEqual([]);
  });
  it("터미널이면 printf 가 바로 나간다", () => {
    const k = boot();
    k.printf(2, "x");
    expect(k.get(2).buf).toEqual([]);
    expect(k.files.get("tty")).toEqual(["x"]);
  });
  it("_exit 는 버퍼를 비우지 않는다", () => {
    const k = boot();
    k.redirect(2, 1, "out");
    k.printf(2, "x");
    k.exit(k.fork(2), 0, false);
    k.exit(2, 0);
    expect(k.files.get("out")).toEqual(["x"]);
  });
});

describe("waitpid", () => {
  it("CASE-233: WNOHANG 은 0, 자식이 없으면 ECHILD, 끝난 자식은 한 번만", () => {
    const k = boot();
    expect(k.waitpid(2)).toEqual({ kind: "ECHILD" });
    const c = k.fork(2);
    expect(k.waitpid(2, -1, true)).toEqual({ kind: "none" });
    expect(k.get(2).state).toBe("R");
    expect(k.waitpid(2)).toEqual({ kind: "sleep" });
    expect(k.get(2).state).toBe("S");
    k.exit(c, 300);
    expect(k.get(2).state).toBe("R");
    expect(k.waitpid(2)).toEqual({ kind: "reaped", pid: c, status: 0x2c00 });
    expect(k.procs.has(c)).toBe(false);
    expect(k.waitpid(2)).toEqual({ kind: "ECHILD" });
  });
  it("끝난 프로세스는 아무것도 부를 수 없다", () => {
    const k = boot();
    const c = k.fork(2);
    k.exit(c, 0);
    expect(() => k.fork(c)).toThrow();
    expect(() => k.exec(c, "x")).toThrow();
  });
});

describe("입양", () => {
  it("CASE-234: subreaper 가 없으면 PID 1, 있으면 가장 가까운 조상 (adopt.c)", () => {
    for (const sub of [false, true]) {
      const k = boot();
      k.get(2).subreaper = sub;
      const p = k.fork(2);
      expect(k.get(p).subreaper).toBe(false);
      const c = k.fork(p);
      k.exit(p, 0);
      expect(k.get(c).ppid).toBe(sub ? 2 : 1);
      k.waitpid(2, p);
      k.exit(c, 5);
      expect(k.waitpid(2)).toEqual(
        sub ? { kind: "reaped", pid: c, status: 0x0500 } : { kind: "ECHILD" },
      );
    }
  });
  it("좀비인 자식도 함께 입양된다", () => {
    const k = boot();
    const p = k.fork(2);
    const c = k.fork(p);
    k.exit(c, 0);
    k.exit(p, 0);
    expect(k.get(c)).toMatchObject({ ppid: 1, state: "Z" });
    expect(k.waitpid(1)).toMatchObject({ kind: "reaped", pid: c });
  });
  it("CASE-235: setsid 는 그룹 리더면 실패하고, 손자는 세션을 물려받되 리더가 아니다", () => {
    const k = boot();
    expect(() => k.setsid(2)).toThrow("EPERM");
    const m = k.fork(2);
    expect(k.setsid(m)).toBe(m);
    const g = k.fork(m);
    expect(k.get(g).sid).toBe(m);
    expect(k.get(g).sid).not.toBe(g);
  });
});
